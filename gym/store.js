
(function(){
  var MK='gy.members', CK='gy.checkins', HK='gy.history', PK='gy.pay';
  var MO=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function pad(n){ return ('0'+n).slice(-2); }
  function d2(s){ var p=s.split('-'); return new Date(+p[0], +p[1]-1, +p[2]); }
  function isoOf(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
  function todayISO(){ var d=new Date(); return isoOf(d); }
  function todayLabel(){ var d=new Date(); return d.getDate()+' '+MO[d.getMonth()]+' '+d.getFullYear(); }
  function shiftDays(iso,n){ var d=d2(iso); d.setDate(d.getDate()+n); return isoOf(d); }
  function offsetFrom(anchor){ return Math.round((d2(todayISO())-d2(anchor))/86400000); }
  window.TODAY=todayISO(); window.TODAY_LABEL=todayLabel();
  document.addEventListener('DOMContentLoaded', function(){
    [].forEach.call(document.querySelectorAll('.js-today'), function(e){ e.textContent=window.TODAY_LABEL; });
  });

  function read(k,d){ try { var v=JSON.parse(localStorage.getItem(k)); return v===null?d:v; } catch(e){ return d; } }
  function write(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function seed(){
    if(!localStorage.getItem(MK)){
      var o=offsetFrom('2026-12-07');
      write(MK, (window.SEED_MEMBERS||[]).map(function(m){
        var c={}; for(var k in m) c[k]=m[k];
        c.start=shiftDays(m.start,o); c.end=shiftDays(m.end,o); c.last=shiftDays(m.last,o);
        return c;
      }));
    }
    if(!localStorage.getItem(CK)) write(CK, window.SEED_CHECKINS||[]);
    if(!localStorage.getItem(HK)) write(HK, []);
    if(!localStorage.getItem(PK)) write(PK, []);
  }
  function members(){ seed(); return read(MK,[]); }
  function save(a){ write(MK,a); }
  function one(code){ var a=members(); for(var i=0;i<a.length;i++) if(a[i].code===code) return a[i]; return null; }
  function plans(){ return window.PLANS||[]; }
  function plan(id){ var p=plans(); for(var i=0;i<p.length;i++) if(p[i].id===id) return p[i]; return null; }
  function today(){ return window.TODAY; }
  function d2(t){ var p=t.split('-'); return new Date(+p[0], +p[1]-1, +p[2]); }
  function daysLeft(code){
    var m=one(code); if(!m) return 0;
    return Math.round((d2(m.end)-d2(today()))/86400000);
  }
  function fmt(d){ var p=d.split('-'); return p[2]+'/'+p[1]+'/'+p[0]; }
  function addDays(iso, n){ var dt=d2(iso); dt.setDate(dt.getDate()+n);
    var m=('0'+(dt.getMonth()+1)).slice(-2), dd=('0'+dt.getDate()).slice(-2);
    return dt.getFullYear()+'-'+m+'-'+dd; }
  function freeze(code, n, reason){
    var a=members();
    for(var i=0;i<a.length;i++) if(a[i].code===code){
      a[i].end=addDays(a[i].end, Math.abs(n));
      a[i].frozen=(a[i].frozen||0)+Math.abs(n);
    }
    save(a);
    var h=read(HK,[]); h.unshift({code:code, type:'تجميد', days:Math.abs(n), reason:reason||'', at:today()}); write(HK,h);
    return one(code);
  }
  function renew(code, planId){
    var p=plan(planId), a=members();
    for(var i=0;i<a.length;i++) if(a[i].code===code){
      var base = daysLeft(code)>0 ? a[i].end : today();
      var months=p.months, dt=d2(base);
      var day=dt.getDate();
      dt.setMonth(dt.getMonth()+months);
      if(dt.getDate()<day) dt.setDate(0);
      var mm=('0'+(dt.getMonth()+1)).slice(-2), dd=('0'+dt.getDate()).slice(-2);
      a[i].end=dt.getFullYear()+'-'+mm+'-'+dd;
      a[i].plan=planId; a[i].start=today();
    }
    save(a);
    var h=read(HK,[]); h.unshift({code:code, type:'تجديد', plan:p.name, amount:p.price, at:today()}); write(HK,h);
    var pay=read(PK,[]); pay.unshift({code:code, amount:p.price, at:today()}); write(PK,pay);
    return one(code);
  }
  function checkin(code){
    var c=read(CK,[]); c.unshift({code:code, time:window.NOW||'10:00', kind:'دخول'}); write(CK,c);
    var a=members();
    for(var i=0;i<a.length;i++) if(a[i].code===code){ a[i].visits=(a[i].visits||0)+1; a[i].last=today(); }
    save(a);
    return c.length;
  }
  function checkedToday(code){ return read(CK,[]).some(function(c){ return c.code===code; }); }
  function checkins(){ seed(); return read(CK,[]); }
  function history(code){ var h=read(HK,[]); return code? h.filter(function(x){ return x.code===code; }) : h; }
  function money(n){ return (n||0).toLocaleString('en-US') + ' ج.م'; }
  function dw(n){ n=Math.abs(n); if(n===1) return 'يوم'; if(n===2) return 'يومين'; if(n<=10) return n+' أيام'; return n+' يوم'; }
  function expiring(){ return members().filter(function(m){ var d=daysLeft(m.code); return d>=0 && d<=7; }); }
  function active(){ return members().filter(function(m){ return daysLeft(m.code)>=0; }); }
  window.W = { members:members, one:one, plans:plans, plan:plan, daysLeft:daysLeft, fmt:fmt, freeze:freeze,
    renew:renew, checkin:checkin, checkedToday:checkedToday, checkins:checkins, history:history, money:money,
    expiring:expiring, active:active, dw:dw, seed:seed };
  document.addEventListener('DOMContentLoaded', function(){ seed(); });
})();
