(function(){
  var CK='mk.cart', OK='mk.orders', PK='mk.points';
  function read(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)); return v===null?d:v; }catch(e){ return d; } }
  function write(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function prods(){ return window.PRODUCTS||[]; }
  function prod(code){ var p=prods(); for(var i=0;i<p.length;i++) if(p[i].code===code) return p[i]; return null; }
  function cart(){ return read(CK,{}); }
  function add(code,n){
    var c=cart(), p=prod(code); if(!p) return count();
    c[code]=(c[code]||0)+Math.max(1,n||1); write(CK,c); return count();
  }
  function setQty(code,n){ var c=cart(); if(n<=0) delete c[code]; else c[code]=n; write(CK,c); return c; }
  function count(){ var c=cart(),t=0; Object.keys(c).forEach(function(k){ t+=c[k]; }); return t; }
  function subtotal(){ var c=cart(),t=0; Object.keys(c).forEach(function(k){ var p=prod(k); if(p) t+=p.price*c[k]; }); return t; }
  function discount(){
    var c=cart(),t=0;
    Object.keys(c).forEach(function(k){ var p=prod(k); if(p && p.offer && p.offerType==='15%') t+=p.price*c[k]*0.15; });
    return Math.round(t);
  }
  function delivery(){ var s=subtotal(); return (s>=400||s===0)?0:15; }
  function total(){ return Math.max(0,subtotal()-discount()+delivery()); }
  function money(n){ return (n||0).toLocaleString('en-US')+' ج.م'; }
  function placeOrder(o){
    var n=read('mk.seq',0)+1; write('mk.seq',n);
    var code='SN-'+(5000+n), sub=subtotal(), dis=discount(), del=delivery();
    var list=read(OK,[]);
    list.unshift({code:code, items:cart(), subtotal:sub, discount:dis, delivery:del, total:sub-dis+del,
      slot:o.slot, area:o.area, addr:o.addr, name:o.name, phone:o.phone, pay:o.pay, note:o.note||'',
      status:'جديد', at:Date.now()});
    write(OK,list); write(CK,{});
    write(PK, read(PK,0)+Math.floor((sub-dis)/10));
    return {code:code, total:sub-dis+del};
  }
  function orders(){ return read(OK,[]); }
  function setStatus(code,st){ var l=orders(); l.forEach(function(o){ if(o.code===code) o.status=st; }); write(OK,l); }
  function points(){ return read(PK,0); }
  function topSellers(){
    var t={};
    orders().forEach(function(o){ Object.keys(o.items).forEach(function(k){ t[k]=(t[k]||0)+o.items[k]; }); });
    return Object.keys(t).map(function(k){ return {code:k,qty:t[k],p:prod(k)}; })
      .sort(function(a,b){ return b.qty-a.qty; }).slice(0,5);
  }
  window.M={prods:prods,prod:prod,cart:cart,add:add,setQty:setQty,count:count,subtotal:subtotal,
    discount:discount,delivery:delivery,total:total,money:money,placeOrder:placeOrder,orders:orders,
    setStatus:setStatus,points:points,topSellers:topSellers};
  document.addEventListener('DOMContentLoaded',function(){
    var b=document.querySelector('.cartlink'); if(b) b.textContent='السلة ('+count()+')';
  });
})();
