
(function(){
  var PK='ws.parts', MK='ws.moves', OK='ws.orders';
  function read(k,d){ try { return JSON.parse(localStorage.getItem(k)) || d; } catch(e){ return d; } }
  function write(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function seed(){
    if(!localStorage.getItem(PK)){ write(PK, window.SEED_PARTS || []); }
    if(!localStorage.getItem(MK)){ write(MK, window.SEED_MOVES || []); }
    if(!localStorage.getItem(OK)){ write(OK, []); }
  }
  function parts(){ seed(); return read(PK,[]); }
  function saveParts(p){ write(PK,p); }
  function moves(){ seed(); return read(MK,[]); }
  function addMove(m){ var a=moves(); a.unshift(m); write(MK,a); }
  function move(code, kind, qty, who, note){
    var ps=parts(), p=null;
    for(var i=0;i<ps.length;i++) if(ps[i].code===code) p=ps[i];
    if(!p) return null;
    var q=kind==='صرف' ? -Math.abs(qty) : Math.abs(qty);
    p.qty=Math.max(0, p.qty+q);
    saveParts(ps);
    addMove({code:code, name:p.name, kind:kind, qty:Math.abs(qty), who:who||'', note:note||'', at:Date.now()});
    return p.qty;
  }
  function money(n){ return n.toLocaleString('en-US') + ' ج.م'; }
  window.W = { parts:parts, saveParts:saveParts, moves:moves, move:move, money:money, PK:PK, MK:MK, OK:OK, seed:seed };
  document.addEventListener('DOMContentLoaded', function(){ seed(); });
})();
