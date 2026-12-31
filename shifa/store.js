/* ============================================================
   شفاء (Shifa) clinic queue — local-first store + state machine
   No dependencies. Exposes window.Shifa.
   ============================================================ */
(function (global) {
  'use strict';

  var STATE_KEY = 'shifa.state.v1';
  var OUTBOX_KEY = 'shifa.outbox.v1';
  var CHANNEL = 'shifa-bus-v1';

  var STATES = {
    BOOKED: 'booked',
    ARRIVED: 'arrived',
    CALLED: 'called',
    IN_ROOM: 'in_room',
    DONE: 'done',
    NO_SHOW: 'no_show'
  };

  var LABELS = {
    booked: 'محجوز',
    arrived: 'وصل',
    called: 'اتنادى',
    in_room: 'داخل الغرفة',
    done: 'خلص',
    no_show: 'مش حاضر'
  };

  /* The guard table. Every move the app can make is listed here;
     anything else throws. This is what stops "done before called". */
  var TRANSITIONS = {
    booked: ['arrived', 'no_show'],
    arrived: ['called', 'no_show'],
    called: ['in_room', 'no_show', 'arrived'],
    in_room: ['done'],
    done: [],
    no_show: ['arrived']
  };

  /* Who may fire which move (reception staff vs the kiosk itself). */
  var ACTOR_RULES = {
    arrived: ['kiosk', 'reception'],
    called: ['reception'],
    in_room: ['reception'],
    done: ['reception'],
    no_show: ['reception'],
    booked: ['reception']
  };

  var DEFAULTS = {
    avgMinutes: 12,
    branch: 'فرع سموحة — الإسكندرية',
    doctor: 'د. هالة منصور',
    specialty: 'باطنة وسكر',
    numerals: 'ar',
    apiUrl: '',
    openFrom: '09:00',
    openTo: '21:00'
  };

  function uid(prefix) {
    var r = Math.random().toString(36).slice(2, 8);
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + r;
  }

  function todayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function isLegal(from, to) {
    return (TRANSITIONS[from] || []).indexOf(to) !== -1;
  }

  function canMove(visit, to, actor) {
    if (!visit) return { ok: false, reason: 'الحالة مش موجودة' };
    if (!isLegal(visit.state, to)) {
      return { ok: false, reason: 'مش مسموح: ' + LABELS[visit.state] + ' ← ' + LABELS[to] };
    }
    var who = ACTOR_RULES[to] || [];
    if (actor && who.length && who.indexOf(actor) === -1) {
      return { ok: false, reason: 'الإجراء ده من الاستقبال بس' };
    }
    return { ok: true };
  }

  /* ---------- seed (fake patients, per the brief: all data is fake) ---------- */
  function seed() {
    var now = new Date();
    function at(h, m) {
      var d = new Date(now);
      d.setHours(h, m, 0, 0);
      return d.toISOString();
    }
    var people = [
      { n: 'منى عبد الرحمن', p: '01012345671', c: 'SHF-1041', s: 'done', a: [9, 5], room: 'غرفة ١' },
      { n: 'سيد إبراهيم', p: '01112345672', c: 'SHF-1042', s: 'done', a: [9, 12], room: 'غرفة ١' },
      { n: 'نجاة محمد', p: '01212345673', c: 'SHF-1043', s: 'in_room', a: [9, 40], room: 'غرفة ٢' },
      { n: 'حسن عبد الله', p: '01512345674', c: 'SHF-1044', s: 'called', a: [9, 55], room: 'غرفة ١' },
      { n: 'فاطمة السيد', p: '01012345675', c: 'SHF-1045', s: 'arrived', a: [10, 2] },
      { n: 'عمرو سامي', p: '01112345676', c: 'SHF-1046', s: 'arrived', a: [10, 8] },
      { n: 'هدى مصطفى', p: '01212345677', c: 'SHF-1047', s: 'arrived', a: [10, 15] },
      { n: 'رمضان عبد الفتاح', p: '01012345678', c: 'SHF-1048', s: 'arrived', a: [10, 19] },
      { n: 'شيماء فتحي', p: '01112345679', c: 'SHF-1049', s: 'arrived', a: [10, 26] },
      { n: 'آمال صابر', p: '01212345680', c: 'SHF-1050', s: 'arrived', a: [10, 31] },
      { n: 'كريم منصور', p: '01512345681', c: 'SHF-1051', s: 'booked', a: [11, 0] },
      { n: 'سعاد حسن', p: '01012345682', c: 'SHF-1052', s: 'booked', a: [11, 30] },
      { n: 'طارق عبد العال', p: '01112345683', c: 'SHF-1053', s: 'booked', a: [12, 0] },
      { n: 'إيمان رشاد', p: '01212345684', c: 'SHF-1054', s: 'booked', a: [12, 30] }
    ];
    return people.map(function (x, i) {
      return {
        id: uid('v'),
        ticket: 40 + i,
        name: x.n,
        phone: x.p,
        code: x.c,
        kind: 'booking',
        state: x.s,
        room: x.room || '',
        priority: false,
        bookedAt: at(x.a[0], x.a[1]),
        arrivedAt: x.s === 'booked' ? null : at(x.a[0], x.a[1] + 3),
        calledAt: x.s === 'called' || x.s === 'in_room' || x.s === 'done' ? at(x.a[0], x.a[1] + 8) : null,
        inRoomAt: x.s === 'in_room' || x.s === 'done' ? at(x.a[0], x.a[1] + 12) : null,
        doneAt: x.s === 'done' ? at(x.a[0], x.a[1] + 25) : null,
        source: i < 3 ? 'booking' : 'booking',
        day: todayKey()
      };
    });
  }

  function emptyState() {
    var visits = seed();
    return {
      version: 1,
      day: todayKey(),
      seq: Math.max.apply(null, visits.map(function (v) { return v.ticket; })) + 1,
      settings: Object.assign({}, DEFAULTS),
      visits: visits,
      log: [{ at: new Date().toISOString(), text: 'افتتاح يوم جديد — 14 حالة محجوزة' }]
    };
  }

  /* ---------- persistence ---------- */
  function read(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { global.localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  function createStore(opts) {
    opts = opts || {};
    var listeners = [];
    var bus = null;
    var state = read(STATE_KEY, null);
    if (!state || state.day !== todayKey()) state = emptyState();
    var outbox = read(OUTBOX_KEY, []);
    var lastSync = { at: null, ok: null, message: 'لسه مفيش إرسال' };

    try {
      if (global.BroadcastChannel) {
        bus = new global.BroadcastChannel(CHANNEL);
        if (typeof bus.unref === 'function') bus.unref(); /* keeps node-based tests from hanging */
        bus.onmessage = function (ev) {
          if (!ev.data || ev.data.from === clientId) return;
          state = ev.data.state;
          emit(false);
        };
      }
    } catch (e) { bus = null; }
    var clientId = uid('tab');

    if (global.addEventListener) {
      global.addEventListener('storage', function (ev) {
        if (ev.key === STATE_KEY && ev.newValue) {
          try { state = JSON.parse(ev.newValue); emit(false); } catch (e) {}
        }
      });
    }

    function emit(broadcast) {
      listeners.forEach(function (fn) { fn(state); });
      if (broadcast && bus) { try { bus.postMessage({ from: clientId, state: state }); } catch (e) {} }
    }

    function commit(broadcast) {
      write(STATE_KEY, state);
      emit(broadcast !== false);
    }

    function log(text) {
      state.log.unshift({ at: new Date().toISOString(), text: text });
      if (state.log.length > 60) state.log.length = 60;
    }

    function enqueue(type, visit, extra) {
      var ev = {
        uuid: uid('ev'),
        at: new Date().toISOString(),
        type: type,
        visitId: visit ? visit.id : null,
        ticket: visit ? visit.ticket : null,
        state: visit ? visit.state : null,
        extra: extra || null
      };
      outbox.push(ev);
      write(OUTBOX_KEY, outbox);
      return ev;
    }

    function findVisit(id) {
      return state.visits.filter(function (v) { return v.id === id; })[0] || null;
    }

    function move(id, to, actor) {
      var v = findVisit(id);
      var check = canMove(v, to, actor);
      if (!check.ok) return check;
      var nowIso = new Date().toISOString();
      v.state = to;
      if (to === 'arrived') v.arrivedAt = v.arrivedAt || nowIso;
      if (to === 'called') v.calledAt = nowIso;
      if (to === 'in_room') v.inRoomAt = nowIso;
      if (to === 'done') v.doneAt = nowIso;
      if (to === 'done' && !v.room) v.room = 'غرفة ١';
      log('حالة رقم ' + v.ticket + ' (' + v.name + '): ' + LABELS[to]);
      enqueue('visit.state', v, { actor: actor || 'reception' });
      commit();
      return { ok: true, visit: v };
    }

    /* ---------- queue maths ---------- */
    function activeQueue() {
      return state.visits
        .filter(function (v) { return v.state === 'arrived' || v.state === 'called'; })
        .sort(function (a, b) {
          if (a.state === 'called' && b.state !== 'called') return -1;
          if (b.state === 'called' && a.state !== 'called') return 1;
          if (!!a.priority !== !!b.priority) return a.priority ? -1 : 1;
          return new Date(a.arrivedAt || a.bookedAt) - new Date(b.arrivedAt || b.bookedAt);
        });
    }

    function avgConsultMinutes() {
      var done = state.visits.filter(function (v) { return v.state === 'done' && v.inRoomAt && v.doneAt; });
      if (done.length < 3) return state.settings.avgMinutes;
      var total = done.reduce(function (s, v) {
        return s + (new Date(v.doneAt) - new Date(v.inRoomAt)) / 60000;
      }, 0);
      return Math.round(total / done.length);
    }

    function estimateFor(visit) {
      var q = activeQueue();
      var ahead = 0;
      var inRoom = state.visits.filter(function (v) { return v.state === 'in_room'; }).length;
      for (var i = 0; i < q.length; i++) {
        if (q[i].id === visit.id) break;
        ahead++;
      }
      var avg = avgConsultMinutes();
      var minutes = Math.max(0, Math.round((ahead + inRoom) * avg / 5) * 5);
      return { minutes: minutes, avg: avg, ahead: ahead, inRoom: inRoom };
    }

    /* Honest wording: a range, never a single flattering number. */
    function waitText(visit) {
      var e = estimateFor(visit);
      if (e.minutes === 0) return 'دورك قريب';
      var low = Math.max(5, e.minutes - 5);
      var high = e.minutes + 5;
      if (e.minutes >= 60) return 'أكتر من ساعة';
      return low + '–' + high + ' دقيقة';
    }

    function stats() {
      var v = state.visits.filter(function (x) { return x.day === todayKey(); });
      return {
        waiting: v.filter(function (x) { return x.state === 'arrived'; }).length,
        called: v.filter(function (x) { return x.state === 'called'; }).length,
        inRoom: v.filter(function (x) { return x.state === 'in_room'; }).length,
        done: v.filter(function (x) { return x.state === 'done'; }).length,
        noShow: v.filter(function (x) { return x.state === 'no_show'; }).length,
        booked: v.filter(function (x) { return x.state === 'booked'; }).length,
        avg: avgConsultMinutes()
      };
    }

    /* ---------- actions ---------- */
    var actions = {
      /* Read-only lookup used by the kiosk's confirmation step. */
      find: function (payload) {
        var phone = (payload.phone || '').replace(/\D/g, '');
        var code = (payload.code || '').trim().toUpperCase();
        var found = state.visits.filter(function (v) {
          return (phone && v.phone === phone) || (code && v.code === code);
        })[0];
        if (!found) return { ok: false, reason: 'مفيش حجز بالرقم ده' };
        if (found.state === 'arrived' || found.state === 'called' || found.state === 'in_room') {
          return { ok: false, reason: 'أنت مسجل عندنا بالفعل', visit: found };
        }
        if (found.state === 'done') return { ok: false, reason: 'الحجز ده خلص خلاص', visit: found };
        if (found.state === 'no_show') return { ok: false, reason: 'الحجز ده اتسجل مش حاضر', visit: found };
        return { ok: true, visit: found };
      },
      checkIn: function (payload, actor) {
        var phone = (payload.phone || '').replace(/\D/g, '');
        var code = (payload.code || '').trim().toUpperCase();
        var found = state.visits.filter(function (v) {
          return (phone && v.phone === phone) || (code && v.code === code);
        })[0];
        if (!found) return { ok: false, reason: 'مفيش حجز بالرقم ده' };
        if (found.state === 'arrived' || found.state === 'called' || found.state === 'in_room') {
          return { ok: false, reason: 'أنت مسجل عندنا بالفعل', visit: found };
        }
        if (found.state === 'done') return { ok: false, reason: 'الحجز ده خلص خلاص', visit: found };
        var res = move(found.id, 'arrived', actor || 'kiosk');
        if (res.ok) {
          res.visit.checkedInBy = actor || 'kiosk';
          commit();
        }
        return res;
      },
      walkIn: function (payload, actor) {
        var name = (payload.name || '').trim();
        var phone = (payload.phone || '').replace(/\D/g, '');
        if (name.length < 3) return { ok: false, reason: 'اكتب الاسم' };
        if (!/^01[0125][0-9]{8}$/.test(phone)) return { ok: false, reason: 'رقم الموبايل لازم 11 رقم ويبدأ بـ 01' };
        var dup = state.visits.filter(function (v) {
          return v.phone === phone && ['arrived', 'called', 'in_room'].indexOf(v.state) !== -1;
        })[0];
        if (dup) return { ok: false, reason: 'الرقم ده مسجل في الدور بالفعل', visit: dup };
        var nowIso = new Date().toISOString();
        var v = {
          id: uid('v'), ticket: state.seq++, name: name, phone: phone, code: '',
          kind: 'walkin', state: 'arrived', room: '', priority: false,
          bookedAt: nowIso, arrivedAt: nowIso, calledAt: null, inRoomAt: null, doneAt: null,
          source: actor || 'kiosk', day: todayKey()
        };
        state.visits.push(v);
        log('تسجيل بدون حجز: ' + name + ' — رقم ' + v.ticket);
        enqueue('visit.created', v, { actor: actor || 'kiosk' });
        commit();
        return { ok: true, visit: v };
      },
      call: function (id) { return move(id, 'called', 'reception'); },
      toRoom: function (id) { return move(id, 'in_room', 'reception'); },
      finish: function (id) { return move(id, 'done', 'reception'); },
      noShow: function (id) { return move(id, 'no_show', 'reception'); },
      arrive: function (id) { return move(id, 'arrived', 'reception'); },
      bump: function (id) {
        var v = findVisit(id);
        if (!v || (v.state !== 'arrived' && v.state !== 'called')) return { ok: false, reason: 'الاستعجال للحالات اللي في الطابور بس' };
        v.priority = true;
        log('استعجال لحالة رقم ' + v.ticket);
        enqueue('visit.bumped', v, {});
        commit();
        return { ok: true, visit: v };
      },
      unbump: function (id) {
        var v = findVisit(id);
        if (!v) return { ok: false };
        v.priority = false;
        enqueue('visit.unbumped', v, {});
        commit();
        return { ok: true, visit: v };
      },
      setSetting: function (key, value) {
        state.settings[key] = value;
        log('إعداد اتغير: ' + key);
        enqueue('settings.changed', null, { key: key, value: value });
        commit();
        return { ok: true };
      },
      resetDemo: function () {
        state = emptyState();
        outbox = [];
        write(OUTBOX_KEY, outbox);
        commit();
        return { ok: true };
      },
      flush: function () {
        var url = state.settings.apiUrl;
        if (!url) {
          lastSync = { at: new Date().toISOString(), ok: false, message: 'مفيش سيرفر متوصل — الأحداث محفوظة على الجهاز (' + outbox.length + ')' };
          emit(false);
          return Promise.resolve(lastSync);
        }
        var batch = outbox.slice(0, 50);
        if (!batch.length) {
          lastSync = { at: new Date().toISOString(), ok: true, message: 'كل حاجة متزامنة' };
          emit(false);
          return Promise.resolve(lastSync);
        }
        return global.fetch(url.replace(/\/$/, '') + '/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ events: batch })
        }).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          var sent = batch.map(function (e) { return e.uuid; });
          outbox = outbox.filter(function (e) { return sent.indexOf(e.uuid) === -1; });
          write(OUTBOX_KEY, outbox);
          lastSync = { at: new Date().toISOString(), ok: true, message: 'اتبعت ' + sent.length + ' حدث' };
          emit(false);
          return lastSync;
        }).catch(function (err) {
          lastSync = { at: new Date().toISOString(), ok: false, message: 'الإرسال فشل: ' + err.message + ' — هيتبعت لوحده لما الشبكة ترجع' };
          emit(false);
          return lastSync;
        });
      }
    };

    return {
      get state() { return state; },
      get outbox() { return outbox.slice(); },
      get sync() { return lastSync; },
      subscribe: function (fn) { listeners.push(fn); fn(state); return function () { listeners = listeners.filter(function (x) { return x !== fn; }); }; },
      actions: actions,
      queue: activeQueue,
      estimate: estimateFor,
      waitText: waitText,
      stats: stats,
      avgConsultMinutes: avgConsultMinutes,
      labels: LABELS,
      states: STATES,
      canMove: canMove,
      todayKey: todayKey
    };
  }

  /* ---------- helpers shared by the three screens ---------- */
  var AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function toArabicDigits(value) {
    return String(value).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }
  function fmt(value, numerals) {
    return numerals === 'ar' ? toArabicDigits(value) : String(value);
  }
  function clock(d) {
    d = d || new Date();
    var h = d.getHours();
    var m = d.getMinutes();
    var suffix = h < 12 ? 'ص' : 'م';
    var hh = h % 12 === 0 ? 12 : h % 12;
    return hh + ':' + String(m).padStart(2, '0') + ' ' + suffix;
  }

  global.Shifa = {
    createStore: createStore,
    STATES: STATES,
    LABELS: LABELS,
    TRANSITIONS: TRANSITIONS,
    canMove: canMove,
    isLegal: isLegal,
    toArabicDigits: toArabicDigits,
    fmt: fmt,
    clock: clock,
    todayKey: todayKey,
    uid: uid
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = global.Shifa;
})(typeof window !== 'undefined' ? window : globalThis);
