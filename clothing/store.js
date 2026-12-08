
(function(){
  var KEY='zawq.cart', ORD='zawq.orders', STK='zawq.stock';
  function read(k,d){ try { return JSON.parse(localStorage.getItem(k)) || d; } catch(e){ return d; } }
  function write(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function money(n){ return n.toLocaleString('en-US') + ' ج.م'; }
  function count(){ return read(KEY,[]).reduce(function(a,i){ return a + i.qty; },0); }
  function badge(){
    var n=count(), els=document.querySelectorAll('[data-cartcount]');
    for (var i=0;i<els.length;i++){ els[i].textContent = n; els[i].style.display = n ? 'inline-block' : 'none'; }
  }
  function add(slug,name,price,size,color,qty){
    var c=read(KEY,[]), found=null;
    for (var i=0;i<c.length;i++) if (c[i].slug===slug && c[i].size===size && c[i].color===color) found=c[i];
    if (found) found.qty += qty; else c.push({slug:slug,name:name,price:price,size:size,color:color,qty:qty});
    write(KEY,c); badge(); return count();
  }
  window.Z = { read:read, write:write, money:money, add:add, badge:badge, KEY:KEY, ORD:ORD, STK:STK };
  document.addEventListener('DOMContentLoaded', function(){
    badge();
    document.addEventListener('click', function(ev){
      var b=ev.target.closest('[data-add]');
      if(!b) return;
      ev.preventDefault();
      var size=(document.querySelector('.sz.on')||{}).textContent || 'مقاس واحد';
      var sw=document.querySelector('.sw.on');
      var color=sw ? sw.getAttribute('data-color') : '';
      var q=document.getElementById('qtyv');
      var n=add(b.getAttribute('data-add'), b.getAttribute('data-name'), +b.getAttribute('data-price'), size.trim(), color, q?+q.textContent:1);
      b.textContent='اتضاف للسلة (' + n + ')';
      setTimeout(function(){ b.textContent='أضف للسلة'; }, 1600);
    });
  });
})();
