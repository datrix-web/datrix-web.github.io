
(function(){
  var PK='cl.patients', DK='cl.doctors', AK='cl.appts', NK='cl.seq';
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
    if(!localStorage.getItem(PK)){
      var o=offsetFrom('2026-12-07');
      write(PK, (window.SEED_PATIENTS||[]).map(function(p){
        var c={}; for(var k in p) c[k]=p[k];
        c.visits=(p.visits||[]).map(function(v){ return {date:shiftDays(v.date,o), dx:v.dx, rx:v.rx, fee:v.fee}; });
        return c;
      }));
    }
    if(!localStorage.getItem(DK)) write(DK, window.SEED_DOCTORS||[]);
    if(!localStorage.getItem(AK)) write(AK, window.SEED_APPTS||[]);
  }
  function patients(){ seed(); return read(PK,[]); }
  function doctors(){ seed(); return read(DK,[]); }
  function appts(){ seed(); return read(AK,[]); }
  function savePatients(a){ write(PK,a); }
  function one(code){ var a=patients(); for(var i=0;i<a.length;i++) if(a[i].code===code) return a[i]; return null; }
  function doc(id){ var d=doctors(); for(var i=0;i<d.length;i++) if(d[i].id===id) return d[i]; return null; }
  function setStatus(id, st){
    var a=appts();
    for(var i=0;i<a.length;i++) if(a[i].id===id) a[i].status=st;
    write(AK,a);
  }
  function addAppt(o){
    var a=appts(), n=read(NK,0)+1; write(NK,n);
    var id='A-'+(100+n);
    a.push({id:id, code:o.code, doc:o.doc, time:o.time, status:'مؤكد', date:o.date||''});
    write(AK,a); return id;
  }
  function addPatient(o){
    var all=patients(), n=all.length+1;
    var code='P-'+(100+n);
    all.push({code:code, name:o.name, age:+o.age||0, gender:o.gender||'—', phone:o.phone||'—', doc:o.doc||'D-1', visits:[]});
    savePatients(all); return code;
  }
  function visits(code){ var p=one(code); return p? (p.visits||[]) : []; }
  function addVisit(code, v){
    var all=patients();
    for(var i=0;i<all.length;i++) if(all[i].code===code){ all[i].visits=(all[i].visits||[]); all[i].visits.unshift(v); }
    savePatients(all);
  }
  function fee(code){ var d=doc((one(code)||{}).doc); return d?d.fee:0; }
  function money(n){ return (n||0).toLocaleString('en-US') + ' ج.م'; }
  function count(st){ return appts().filter(function(a){ return a.status===st; }).length; }
  function revenue(){ var t=0; visits(''); return t; }
  window.W = { patients:patients, doctors:doctors, appts:appts, one:one, doc:doc, setStatus:setStatus,
    addAppt:addAppt, addPatient:addPatient, visits:visits, addVisit:addVisit, fee:fee, money:money, count:count,
    seed:seed, PK:PK, DK:DK, AK:AK };
  document.addEventListener('DOMContentLoaded', function(){ seed(); });
})();
