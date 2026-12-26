(function(){
  var CK='cf.cart', OK='cf.orders', BK='cf.books', PK='cf.points';
  function read(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)); return v===null?d:v; }catch(e){ return d; } }
  function write(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function cart(){ return read(CK,{}); }
  function save(c){ write(CK,c); }
  function add(it){
    var c=cart(), key=it.code+'|'+(it.size||'وسط')+'|'+(it.extras||[]).join(',');
    if(c[key]) c[key].qty+=it.qty||1;
    else c[key]={code:it.code,name:it.name,size:it.size||'وسط',extras:it.extras||[],price:it.price,qty:it.qty||1};
    save(c); return count();
  }
  function setQty(key,n){ var c=cart(); if(n<=0) delete c[key]; else c[key].qty=n; save(c); return c; }
  function count(){ var c=cart(),t=0; Object.keys(c).forEach(function(k){ t+=c[k].qty; }); return t; }
  function subtotal(){ var c=cart(),t=0; Object.keys(c).forEach(function(k){ t+=c[k].price*c[k].qty; }); return t; }
  function hour(){ return new Date().getHours(); }
  function happy(){ return hour()>=15 && hour()<18; }
  function discount(){
    if(!happy()) return 0;
    var c=cart(),t=0;
    Object.keys(c).forEach(function(k){ var i=c[k]; if(i.code.indexOf('H-')===0) t+=i.price*i.qty; });
    return Math.round(t*0.25);
  }
  function total(){ return Math.max(0, subtotal()-discount()); }
  function points(){ return read(PK,0); }
  function money(n){ return (n||0).toLocaleString('en-US')+' ج.م'; }
  function placeOrder(o){
    var n=read('cf.seq',0)+1; write('cf.seq',n);
    var code='CF-'+(1000+n), sub=subtotal(), dis=discount(), tot=Math.max(0,sub-dis);
    var list=read(OK,[]);
    list.unshift({code:code, items:cart(), subtotal:sub, discount:dis, total:tot, place:o.place,
      table:o.table||'', name:o.name||'', phone:o.phone||'', pay:o.pay||'كاش', note:o.note||'',
      status:'جديد', at:Date.now()});
    write(OK,list); save({});
    var earned=Math.floor(tot/10); write(PK, points()+earned);
    return {code:code,total:tot,earned:earned};
  }
  function orders(){ return read(OK,[]); }
  function order(code){ var l=orders(); for(var i=0;i<l.length;i++) if(l[i].code===code) return l[i]; return null; }
  function setStatus(code,st){ var l=orders(); l.forEach(function(o){ if(o.code===code) o.status=st; }); write(OK,l); }
  function book(o){
    var n=read('cf.bseq',0)+1; write('cf.bseq',n);
    var code='TB-'+(3000+n), l=read(BK,[]);
    l.unshift({code:code, date:o.date, time:o.time, guests:o.guests, name:o.name, phone:o.phone, at:Date.now()});
    write(BK,l); return code;
  }
  window.C = {add:add,setQty:setQty,cart:cart,count:count,subtotal:subtotal,discount:discount,total:total,
    money:money,placeOrder:placeOrder,orders:orders,order:order,setStatus:setStatus,book:book,points:points,happy:happy};
  document.addEventListener('DOMContentLoaded',function(){
    var b=document.querySelector('.cartlink'); if(b) b.textContent='السلة ('+count()+')';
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
