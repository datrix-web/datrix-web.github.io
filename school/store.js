
(function(){
  var SK='sc.students', AK='sc.att', GK='sc.grades', FK='sc.fees';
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
  function shiftAtt(seed){
    var o=offsetFrom('2026-12-06'), out={};
    Object.keys(seed).forEach(function(k){ out[k]=seed[k].map(function(r){ return {date:shiftDays(r.date,o), status:r.status}; }); });
    return out;
  }
  function seed(){
    if(!localStorage.getItem(SK)) write(SK, window.SEED_STUDENTS||[]);
    if(!localStorage.getItem(AK)) write(AK, shiftAtt(window.SEED_ATT||{}));
    if(!localStorage.getItem(GK)) write(GK, window.SEED_GRADES||{});
    if(!localStorage.getItem(FK)) write(FK, window.SEED_FEES||{});
  }
  function students(){ seed(); return read(SK,[]); }
  function saveStudents(a){ write(SK,a); }
  function att(){ seed(); return read(AK,{}); }
  function grades(){ seed(); return read(GK,{}); }
  function fees(){ seed(); return read(FK,{}); }
  function one(code){ var a=students(); for(var i=0;i<a.length;i++) if(a[i].code===code) return a[i]; return null; }
  function attOf(code){ var a=att(); return a[code] || []; }
  function setAtt(code, date, status){
    var a=att(); if(!a[code]) a[code]=[];
    var found=false;
    for(var i=0;i<a[code].length;i++){ if(a[code][i].date===date){ a[code][i].status=status; found=true; } }
    if(!found) a[code].push({date:date, status:status});
    a[code].sort(function(x,y){ return x.date<y.date?-1:1; });
    write(AK,a);
  }
  function marksOf(code){ var g=grades(); return g[code] || (one(code)||{}).marks || []; }
  function setMarks(code, arr){ var g=grades(); g[code]=arr; write(GK,g); }
  function feeOf(code){ var f=fees(); if(f[code]) return f[code]; var s=one(code); return {total:s?s.fee:0, paid:s?s.paid:0}; }
  function pay(code, amount){
    var f=fees(); var cur=feeOf(code);
    cur.paid=Math.min(cur.total, cur.paid+Math.abs(amount));
    f[code]=cur; write(FK,f); return cur;
  }
  function absCount(code){ return attOf(code).filter(function(r){ return r.status==='غائب'; }).length; }
  function rate(code){ var a=attOf(code); if(!a.length) return 100;
    var p=a.filter(function(r){ return r.status!=='غائب'; }).length; return Math.round(p*100/a.length); }
  function money(n){ return (n||0).toLocaleString('en-US') + ' ج.م'; }
  function avg(marks){ if(!marks.length) return 0; var t=0; marks.forEach(function(m){ t+=m; }); return Math.round(t*10/marks.length)/10; }
  window.W = { students:students, saveStudents:saveStudents, one:one, att:attOf, setAtt:setAtt,
    marks:marksOf, setMarks:setMarks, fee:feeOf, pay:pay, absCount:absCount, rate:rate,
    money:money, avg:avg, seed:seed, SK:SK, AK:AK, GK:GK, FK:FK };
  document.addEventListener('DOMContentLoaded', function(){ seed(); });
})();
