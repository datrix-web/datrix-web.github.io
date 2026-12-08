
(function(){
  var KEY='cos.cart', ORD='cos.orders';
  function read(k,d){ try { return JSON.parse(localStorage.getItem(k)) || d; } catch(e){ return d; } }
  function write(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function money(n){ return n.toLocaleString('en-US') + ' ج.م'; }
  function count(){ return read(KEY,[]).reduce(function(a,i){ return a + i.qty; },0); }
  function badge(){ var n=count(), els=document.querySelectorAll('[data-cartcount]');
    for (var i=0;i<els.length;i++){ els[i].textContent=n; els[i].style.display=n?'inline-block':'none'; } }
  function add(slug,name,price,variant,qty){
    var c=read(KEY,[]), found=null;
    for (var i=0;i<c.length;i++) if (c[i].slug===slug && c[i].variant===variant) found=c[i];
    if (found) found.qty+=qty; else c.push({slug:slug,name:name,price:price,variant:variant,qty:qty});
    write(KEY,c); badge(); return count();
  }
  window.M = { read:read, write:write, money:money, add:add, badge:badge, KEY:KEY, ORD:ORD };
  document.addEventListener('DOMContentLoaded', function(){
    badge();
    document.addEventListener('click', function(ev){
      var b=ev.target.closest('[data-add]'); if(!b) return;
      ev.preventDefault();
      var v=(document.querySelector('.sz.on')||{}).textContent||'';
      var q=document.getElementById('qtyv');
      add(b.getAttribute('data-add'), b.getAttribute('data-name'), +b.getAttribute('data-price'), v.trim(), q?+q.textContent:1);
      b.textContent='اتضاف للسلة'; setTimeout(function(){ b.textContent='أضف للسلة'; }, 1600);
    });
  });
})();
