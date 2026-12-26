
(function(){
  var CK='rs.cart', OK='rs.orders', BK='rs.books';
  function read(k,d){ try { var v=JSON.parse(localStorage.getItem(k)); return v===null?d:v; } catch(e){ return d; } }
  function write(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function cart(){ return read(CK,{}); }
  function saveCart(c){ write(CK,c); }
  function add(code, n){
    var c=cart(); c[code]=(c[code]||0)+Math.max(1,n||1); saveCart(c); return c[code];
  }
  function setQty(code, n){
    var c=cart(); if(n<=0) delete c[code]; else c[code]=n; saveCart(c); return c;
  }
  function count(){ var c=cart(), t=0; Object.keys(c).forEach(function(k){ t+=c[k]; }); return t; }
  function dishes(){ return window.DISHES||[]; }
  function dish(code){ var d=dishes(); for(var i=0;i<d.length;i++) if(d[i].code===code) return d[i]; return null; }
  function subtotal(){
    var c=cart(), t=0;
    Object.keys(c).forEach(function(k){ var d=dish(k); if(d) t+=d.price*c[k]; });
    return t;
  }
  function delivery(){ var s=subtotal(); return (s>=window.FREE_OVER||s===0)?0:window.DELIVERY; }
  function total(){ return subtotal()+delivery(); }
  function money(n){ return (n||0).toLocaleString('en-US') + ' ج.م'; }
  function placeOrder(o){
    var n=read('rs.seq',0)+1; write('rs.seq',n);
    var code='RS-'+(1000+n);
    var list=read(OK,[]), sub=subtotal(), del=delivery(), tot=sub+del;
    list.unshift({code:code, items:cart(), subtotal:sub, delivery:del, total:tot,
      type:o.type, addr:o.addr||'', name:o.name||'', phone:o.phone||'', note:o.note||'', at:Date.now()});
    write(OK,list); saveCart({});
    return {code:code, total:tot};
  }
  function book(o){
    var n=read('rs.bseq',0)+1; write('rs.bseq',n);
    var code='TB-'+(2000+n);
    var list=read(BK,[]);
    list.unshift({code:code, date:o.date, time:o.time, guests:o.guests, name:o.name, phone:o.phone, at:Date.now()});
    write(BK,list);
    return code;
  }
  function lastOrder(){ var l=read(OK,[]); return l[0]||null; }
  window.W = { cart:cart, add:add, setQty:setQty, count:count, dishes:dishes, dish:dish,
    subtotal:subtotal, delivery:delivery, total:total, money:money, placeOrder:placeOrder, book:book,
    lastOrder:lastOrder, FREE_OVER:window.FREE_OVER, DELIVERY:window.DELIVERY };
  document.addEventListener('DOMContentLoaded', function(){
    var n=count(), badge=document.querySelector('.cartlink');
    if(badge) badge.textContent='السلة ('+n+')';
  });
})();

;document.addEventListener('DOMContentLoaded',function(){
  var existing=document.getElementById('datrix-demo-strip');
  var note=' طلب ديمو فقط: يجهز نص الطلب للمشاركة عبر واتساب أو البريد، ولا يوجد نشاط حقيقي يستقبله.';
  if(existing){ existing.appendChild(document.createTextNode(note)); return; }
  var banner=document.createElement('div');
  banner.id='datrix-demo-strip';
  banner.setAttribute('style','direction:rtl;background:#0e1726;color:#fff;font-family:Cairo,Tahoma,Arial,sans-serif;font-size:14px;line-height:1.7;padding:9px 14px;text-align:center;position:relative;z-index:2147483647;box-sizing:border-box');
  banner.textContent='ديمو من Datrix ببيانات تجريبية. لا يوجد نشاط حقيقي يستقبل الطلبات. التأكيد يجهز مشاركة عبر واتساب أو مسودة بريد، ولا يتم الإرسال تلقائيًا.';
  document.body.insertBefore(banner,document.body.firstChild);
});
