/* محركات بصمة العائلات — نفس الكود اللي جوه التطبيق، مستخرج وقت البناء عشان صفحة الإرسال تستخدمه.
   المصدر الوحيد هو index.html: لو المحرك اتغيّر هناك، الملف ده بيتولّد تاني. */

(function (root) {
  'use strict';
  var FULL = 0x80000, CAL = 0x10000, CAL_BASE = 0x70000;
  var CAL_ADD32_REGIONS = {
    '430066': [[0x712CC, 0x7131C], [0x7EB94, 0x7EE16]],
    '430069': [[0x712C6, 0x71316], [0x7EB94, 0x7EE16]]
  };
  var CAL_ADD32_INIT = 0xA5A5A5A5;
  var TABLE = new Uint16Array(256);
  for (var i = 0; i < 256; i++) { var c = i; for (var k = 0; k < 8; k++) c = (c & 1) ? (c >> 1) ^ 0xA001 : c >> 1; TABLE[i] = c; }

  function crc16(b, s, e, crc) { for (var p = s; p <= e; p++) crc = (crc >> 8) ^ TABLE[(crc ^ b[p]) & 0xFF]; return crc & 0xFFFF; }
  function add32(b, s, e, acc) { for (var p = s; p < e - 1; p += 2) acc = (acc + (b[p] | b[p + 1] << 8)) >>> 0; return acc >>> 0; }
  function u16(b, o) { return b[o] | b[o + 1] << 8; }
  function u32(b, o) { return (u16(b, o) | u16(b, o + 2) << 16) >>> 0; }
  function ecuToFile(lo, hi) { if (hi >= 0x9 && hi <= 0xE) hi -= 0x8; return ((hi << 16) | lo) >>> 0; }
  function addrAt(b, o) { return ecuToFile(u16(b, o), u16(b, o + 2)); }
  function tableRanges(b, o) { return [[addrAt(b, o), addrAt(b, o + 4)], [addrAt(b, o + 8), addrAt(b, o + 12)]]; }

  function boot(b) {
    var s = addrAt(b, 0x3C28), e = addrAt(b, 0x3C2C), seed = u16(b, 0x3FE6);
    return { name: 'Boot', kind: 'crc16', at: 0x3C24, stored: u16(b, 0x3C24), computed: crc16(b, s, e, seed), seed: seed, ranges: [[s, e]] };
  }
  function inlineCrc(b, name, at, seedPtr, fallback) {
    var lo = u16(b, seedPtr), hi = u16(b, seedPtr + 2), seedAddr;
    if (lo === 0xFFFF && hi === 0xFFFF) { if (fallback == null) throw new Error(name + ': seed pointer empty'); seedAddr = fallback; }
    else seedAddr = ecuToFile(lo, hi);
    var seed = u16(b, seedAddr), count = u16(b, at + 2);
    if (!(count > 0 && count < 16)) throw new Error(name + ': implausible region count ' + count);
    var crc = seed, ranges = [];
    for (var i = 0; i < count; i++) { var e = at + 4 + 8 * i, s = addrAt(b, e), t = addrAt(b, e + 4); ranges.push([s, t]); crc = crc16(b, s, t, crc); }
    return { name: name, kind: 'crc16', at: at, stored: u16(b, at), computed: crc, seed: seed, ranges: ranges };
  }
  function addSum(b, name, at, init, ranges) {
    var acc = init >>> 0;
    for (var i = 0; i < ranges.length; i++) acc = add32(b, ranges[i][0], ranges[i][1], acc);
    return { name: name, kind: 'add32', at: at, stored: u32(b, at), computed: acc >>> 0, init: init >>> 0, ranges: ranges };
  }
  function calSw(b) { var s = ''; for (var o = 0x70008; o < 0x7000E; o++) s += String.fromCharCode(b[o]); return s; }

  function expand(bytes) {
    if (bytes.length === FULL) return { buf: bytes, calOnly: false };
    if (bytes.length === CAL) { var f = new Uint8Array(FULL); f.fill(0xFF); f.set(bytes, CAL_BASE); return { buf: f, calOnly: true }; }
    return null;
  }

  // Identify an MS43 image: 512 KB full or 64 KB calibration, with the SW ident readable.
  function identify(bytes) {
    var ex = expand(bytes); if (!ex) return null;
    var sw = calSw(ex.buf);
    if (!/^4300\d\d$/.test(sw)) return null;
    return { family: 'Siemens MS43', sw: sw, calOnly: ex.calOnly, size: bytes.length };
  }

  function verify(bytes) {
    var ex = expand(bytes);
    if (!ex) return { ok: false, error: 'size', checks: [] };
    var b = ex.buf, checks = [], id = identify(bytes);
    try {
      if (!ex.calOnly) {
        checks.push(boot(b));
        checks.push(addSum(b, 'Boot block (add)', 0xBFF8, 0, [[0x8000, 0xBFF8]]));
        checks.push(inlineCrc(b, 'Program', 0x6FDE0, 0x6ED42, null));
        checks.push(inlineCrc(b, 'Calibration', 0x73FE0, 0x6ED9A, 0x7000C));
        checks.push(addSum(b, 'Program (add)', 0x6FDAE, u32(b, 0x6FDB2), tableRanges(b, 0x6FDBE)));
        checks.push(addSum(b, 'Calibration (add)', 0x72FFC, u32(b, 0x6FDB8), tableRanges(b, 0x6FDCE)));
      } else {
        var sw = calSw(b);
        checks.push(inlineCrc(b, 'Calibration', 0x73FE0, 0x6ED9A, 0x7000C));
        if (CAL_ADD32_REGIONS[sw]) {
          var r = addSum(b, 'Calibration (add)', 0x72FFC, CAL_ADD32_INIT, CAL_ADD32_REGIONS[sw]);
          r.note = 'regions from built-in ' + sw + ' table';
          checks.push(r);
        } else {
          checks.push({ name: 'Calibration (add)', kind: 'add32', at: 0x72FFC, stored: u32(b, 0x72FFC), computed: null, ranges: [],
            note: 'SW ' + sw + ' unknown; regions live in program @0x6FDCE' });
        }
      }
    } catch (err) {
      return { ok: false, error: String(err.message || err), checks: checks, id: id };
    }
    var bad = checks.filter(function (c) { return c.computed != null && c.stored !== c.computed; });
    return { ok: bad.length === 0, checks: checks, bad: bad, id: id, calOnly: ex.calOnly };
  }

  // Rewrite the checksums in place (same order as the reference: add-32 first).
  function fix(bytes) {
    var ex = expand(bytes); if (!ex) return null;
    var b = ex.buf, calOnly = ex.calOnly, sw = calSw(b);
    function put16(o, v) { b[o] = v & 0xFF; b[o + 1] = (v >>> 8) & 0xFF; }
    function put32(o, v) { put16(o, v & 0xFFFF); put16(o + 2, (v >>> 16) & 0xFFFF); }
    if (!calOnly) {
      put32(0xBFF8, addSum(b, 'x', 0xBFF8, 0, [[0x8000, 0xBFF8]]).computed);
      put32(0x6FDAE, addSum(b, 'x', 0x6FDAE, u32(b, 0x6FDB2), tableRanges(b, 0x6FDBE)).computed);
      put32(0x72FFC, addSum(b, 'x', 0x72FFC, u32(b, 0x6FDB8), tableRanges(b, 0x6FDCE)).computed);
      put16(0x3C24, boot(b).computed);
      put16(0x6FDE0, inlineCrc(b, 'Program', 0x6FDE0, 0x6ED42, null).computed);
      put16(0x73FE0, inlineCrc(b, 'Calibration', 0x73FE0, 0x6ED9A, 0x7000C).computed);
      return b;
    }
    if (CAL_ADD32_REGIONS[sw]) put32(0x72FFC, addSum(b, 'x', 0x72FFC, CAL_ADD32_INIT, CAL_ADD32_REGIONS[sw]).computed);
    put16(0x73FE0, inlineCrc(b, 'Calibration', 0x73FE0, 0x6ED9A, 0x7000C).computed);
    return b.subarray(CAL_BASE, CAL_BASE + CAL);
  }

  root.MS43 = { identify: identify, verify: verify, fix: fix, CREDIT: 'MS43 checksum engine ported from emdzej/ms43-wiki (MIT License, Copyright (c) 2024 emdzej / ms4x community documentation contributors)' };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.MS43;
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  var SIZE = 0x40000, CAL_S = 0x8040, CAL_E = 0xFFF9, CK_AT = 0xFFFA, ID_AT = 0x8010;
  var TABLE = new Uint16Array(256);
  for (var i = 0; i < 256; i++) { var c = i; for (var k = 0; k < 8; k++) c = (c & 1) ? (c >> 1) ^ 0xA001 : c >> 1; TABLE[i] = c; }
  function crc16(b, s, e) { var crc = 0; for (var p = s; p <= e; p++) crc = (crc >> 8) ^ TABLE[(crc ^ b[p]) & 0xFF]; return crc & 0xFFFF; }
  function u16be(b, o) { return (b[o] << 8) | b[o + 1]; }
  function put16be(b, o, v) { b[o] = (v >> 8) & 0xFF; b[o + 1] = v & 0xFF; }

  /* التعريف: 16 بايت عند 0x8010 على شكل 01119700F000 + كود الڤارينت (P2AG/Q28G...) */
  function identify(bytes) {
    if (!bytes || bytes.length !== SIZE) return null;
    var s = '';
    for (var o = ID_AT; o < ID_AT + 16; o++) {
      var ch = bytes[o];
      if (!((ch >= 0x30 && ch <= 0x39) || (ch >= 0x41 && ch <= 0x5A))) return null;
      s += String.fromCharCode(ch);
    }
    var m = /^(01119700[A-F0-9]{4})([A-Z0-9]{4})$/.exec(s);
    if (!m) return null;
    return { family: 'Bosch BMS46', sw: m[1], variant: m[2], size: bytes.length };
  }

  function verify(bytes) {
    var id = identify(bytes);
    if (!id) return { ok: false, error: 'size', checks: [] };
    var stored = u16be(bytes, CK_AT), computed = crc16(bytes, CAL_S, CAL_E);
    return { ok: stored === computed, checks: [{ name: 'معايرة (CRC-16/ARC على 0x8040–0xFFF9)', kind: 'crc16be', at: CK_AT, stored: stored, computed: computed, ranges: [[CAL_S, CAL_E]] }] };
  }

  function fix(bytes) {
    if (!identify(bytes)) return null;
    var out = Uint8Array.from(bytes);
    put16be(out, CK_AT, crc16(out, CAL_S, CAL_E));
    return out;
  }

  root.BMS46 = { identify: identify, verify: verify, fix: fix, SIZE: SIZE, CK_AT: CK_AT,
    CREDIT: 'BMS46 checksum + map definition from emdzej/bms46-wiki (MIT License, Copyright (c) 2026 emdzej)' };
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  var SIZE = 0x80000, CAL_ONLY = 0x8000;
  var BOOT_RES = 0x3C24, BOOT_SEED = 0x3FE6;
  var P_RES = 0x502CE, P_SEED = 0x502D2;
  var C_RES = 0x502F2, C_SEED = 0x502F6;
  var CALFILE_RES = 0x7EE0, CALFILE_SEED = 0x000C;
  var TABLE = new Uint16Array(256);
  for (var i = 0; i < 256; i++) { var c = i; for (var k = 0; k < 8; k++) c = (c & 1) ? (c >> 1) ^ 0xA001 : c >> 1; TABLE[i] = c; }
  function u16(b, o) { return b[o] | (b[o + 1] << 8); }
  function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }
  function put16(b, o, v) { b[o] = v & 0xFF; b[o + 1] = (v >> 8) & 0xFF; }
  function crcChain(b, ranges, seed) {
    var crc = seed & 0xFFFF;
    for (var r = 0; r < ranges.length; r++) {
      for (var p = ranges[r][0]; p <= ranges[r][1]; p++) crc = (crc >> 8) ^ TABLE[(crc ^ b[p]) & 0xFF];
    }
    return crc & 0xFFFF;
  }
  function regions(b, res) {
    if (res + 4 > b.length) return null;
    var n = u16(b, res + 2);
    if (!n || n > 32 || res + 4 + n * 8 > b.length) return null;
    var out = [];
    for (var i = 0; i < n; i++) {
      var e = res + 4 + i * 8;
      var s = u16(b, e) | (u16(b, e + 2) << 16), t = u16(b, e + 4) | (u16(b, e + 6) << 16);
      if (s > t || t >= b.length) return null;
      out.push([s, t]);
    }
    return out;
  }
  function plan(bytes) {
    if (!bytes) return null;
    var n = bytes.length, list = [];
    if (n === CAL_ONLY) {
      var cr = regions(bytes, CALFILE_RES);
      if (!cr) return null;
      list.push({ name: 'Calibration', at: CALFILE_RES, seed: u16(bytes, CALFILE_SEED), ranges: cr });
      return list;
    }
    if (n !== SIZE) return null;
    var br = regions(bytes, BOOT_RES); if (!br) return null;
    list.push({ name: 'Boot', at: BOOT_RES, seed: u16(bytes, BOOT_SEED), ranges: br });
    var pr = u32(bytes, P_RES), ps = u32(bytes, P_SEED);
    var c2 = u32(bytes, C_RES), cs = u32(bytes, C_SEED);
    if (pr + 3 >= n || ps + 1 >= n || c2 + 3 >= n || cs + 1 >= n) return null;
    var rr = regions(bytes, pr); if (!rr) return null;
    list.push({ name: 'Program', at: pr, seed: u16(bytes, ps), ranges: rr });
    var cr2 = regions(bytes, c2); if (!cr2) return null;
    list.push({ name: 'Calibration', at: c2, seed: u16(bytes, cs), ranges: cr2 });
    return list;
  }
  function verify(bytes) {
    var p = plan(bytes);
    if (!p) return { ok: false, error: 'no-plan', checks: [] };
    var checks = p.map(function (c) {
      var computed = crcChain(bytes, c.ranges, c.seed);
      var stored = u16(bytes, c.at);
      return { name: c.name, at: c.at, stored: stored, computed: computed, ok: stored === computed, ranges: c.ranges, seed: c.seed };
    });
    var all = true;
    for (var i = 0; i < checks.length; i++) if (!checks[i].ok) all = false;
    return { ok: all, checks: checks };
  }
  function identify(bytes) {
    var p = plan(bytes);
    if (!p) return null;
    var v = verify(bytes), okN = 0, bad = [];
    for (var i = 0; i < v.checks.length; i++) { if (v.checks[i].ok) okN++; else bad.push(v.checks[i].name); }
    if (okN < Math.min(2, v.checks.length)) return null;
    return { family: 'Siemens MS42', size: bytes.length, ok: v.ok, checks: v.checks, bad: bad };
  }
  function fix(bytes) {
    var p = plan(bytes);
    if (!p) return null;
    var out = Uint8Array.from(bytes);
    for (var i = 0; i < p.length; i++) put16(out, p[i].at, crcChain(out, p[i].ranges, p[i].seed));
    return out;
  }
  root.MS42 = { identify: identify, verify: verify, fix: fix, plan: plan, SIZE: SIZE,
    CREDIT: 'MS42 checksum layout from emdzej/ms42-wiki (MIT License, Copyright (c) 2026 emdzej)' };
})(typeof window !== 'undefined' ? window : globalThis);
