
(function(){
  var IK='ph.items', RK='ph.rx', SK='ph.seq';
  var MO=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function pad(n){ return ('0'+n).slice(-2); }
  function d2(s){ var p=s.split('-'); return new Date(+p[0], +p[1]-1, +p[2]); }
  function isoOf(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
  function todayISO(){ return isoOf(new Date()); }
  window.TODAY=todayISO();
  function read(k,d){ try { var v=JSON.parse(localStorage.getItem(k)); return v===null?d:v; } catch(e){ return d; } }
  function write(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function seed(){ if(!localStorage.getItem(IK)) write(IK, window.SEED_ITEMS||[]); if(!localStorage.getItem(RK)) write(RK, []); }
  function items(){ seed(); return read(IK,[]); }
  function save(a){ write(IK,a); }
  function one(code){ var a=items(); for(var i=0;i<a.length;i++) if(a[i].code===code) return a[i]; return null; }
  function daysTo(iso){ return Math.round((d2(iso)-d2(todayISO()))/86400000); }
  function fmt(iso){ var p=iso.split('-'); return p[2]+'/'+p[1]+'/'+p[0]; }
  function st(it){
    var d=daysTo(it.exp);
    if(d<0) return {label:'منتهي', k:'bad', d:d};
    if(d<=30) return {label:'بينتهي خلال '+d+' يوم', k:'bad', d:d};
    if(d<=90) return {label:'باقي '+d+' يوم', k:'warn', d:d};
    return {label:'سليم', k:'ok', d:d};
  }
  function money(n){ return (n||0).toLocaleString('en-US') + ' ج.م'; }
  function dispense(code, qty){
    var a=items();
    for(var i=0;i<a.length;i++) if(a[i].code===code){ a[i].qty=Math.max(0, a[i].qty-Math.abs(qty)); }
    save(a);
  }
  function addRx(o){
    var n=read(SK,0)+1; write(SK,n);
    var code='RX-'+(1000+n);
    var list=read(RK,[]);
    list.unshift({code:code, lines:o.lines, total:o.total, patient:o.patient||'', doctor:o.doctor||'', at:todayISO()});
    write(RK,list);
    o.lines.forEach(function(l){ dispense(l.code, l.qty); });
    return code;
  }
  function rx(){ seed(); return read(RK,[]); }
  window.W = { items:items, one:one, daysTo:daysTo, fmt:fmt, st:st, money:money, dispense:dispense, addRx:addRx, rx:rx,
    todayISO:todayISO, save:save };
  document.addEventListener('DOMContentLoaded', function(){
    [].forEach.call(document.querySelectorAll('.js-today'), function(e){ e.textContent=new Date().getDate()+' '+MO[new Date().getMonth()]+' '+new Date().getFullYear(); });
  });
})();
