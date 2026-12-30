/* Datrix — hourly availability picker for the clinic demo pages.
   Renders the hours into #slots, marks each hour Free / few left / Busy / passed,
   sets window.slot (and window.part where the page uses it) to the chosen hour so
   each page's own request handler picks it up.

   Config on the script tag:
     data-lang="en|ar"  data-cap="4"
     data-open="9" data-close="20"        opening hours (last bookable hour = close-1)
     data-skip="12,13,14,15"              hours not offered at all (lunch break)
     data-fri="closed" | "13-20"          Friday override
   A page that already publishes window.HOURS + window.branch (Al Hekma) gets its
   per-branch hours and Friday rule from there. */
(function(){
  var me=document.currentScript;
  var mount=document.getElementById("slots");
  if(!mount) return;

  var lang=(me&&me.getAttribute("data-lang"))||"en";
  var CAP=parseInt((me&&me.getAttribute("data-cap"))||"4",10);
  var D_OPEN=parseInt((me&&me.getAttribute("data-open"))||"9",10);
  var D_CLOSE=parseInt((me&&me.getAttribute("data-close"))||"20",10);
  var D_FRI=(me&&me.getAttribute("data-fri"))||"";
  var SKIP=((me&&me.getAttribute("data-skip"))||"").split(",").filter(function(x){return x!==""}).map(function(x){return parseInt(x,10)});
  var KEY="datrix-hours-"+location.pathname;

  var AR=lang==="ar";
  var T=AR?{
    free:"فاضي",few:"باقي ",busy:"مزدحم",past:"انتهى",
    morning:"صباحاً",afternoon:"بعد الظهر",evening:"مساءً",
    legend:["فاضي","أماكن قليلة","مزدحم","انتهى"],
    pick:"اختار ساعة من فوق.",
    none:"مفيش ساعات متاحة في اليوم ده.",
    pickFirst:"اختار ساعة الأول — الفاضية والمزدحمة معلّم عليهم فوق.",
    fullHour:function(t,d){return "الساعة "+t+" مليانة يوم "+d+". اختار ساعة تانية."},
    pastHour:function(t){return "الساعة "+t+" عدت النهاردة. اختار ساعة تانية أو يوم تاني."},
    left:function(n,cap){return " (باقي "+dg(n)+" من "+dg(cap)+" أماكن)"}
  }:{
    free:"Free",few:" left",busy:"Busy",past:"Passed",
    morning:"Morning",afternoon:"Afternoon",evening:"Evening",
    legend:["Free","Few places left","Busy","Passed"],
    pick:"Pick an hour above.",
    none:"No hours to pick on this day.",
    pickFirst:"Pick an hour first — the free and busy ones are marked above.",
    fullHour:function(t,d){return t+" is fully booked on "+d+". Pick another hour."},
    pastHour:function(t){return t+" has already passed today. Pick another hour or another day."},
    left:function(n,cap){return " ("+n+" of "+cap+" places left)"}
  };
  function dg(n){return AR?String(n).replace(/[0-9]/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d]}):String(n)}
  function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
  function bookedOn(key,hour){var r=hash(key+"#"+hour)%100;if(r<32)return 0;if(r<56)return 1;if(r<75)return 2;if(r<89)return 3;return 4}
  function t12(h){var s=h<12?(AR?"ص":"AM"):(AR?"م":"PM");var x=h%12;if(x===0)x=12;return dg(x)+":"+(AR?"٠٠":"00")+" "+s}

  var WD_EN=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  var WD_AR=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  var MO_EN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var MO_AR=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

  function today(){var d=new Date();d.setHours(0,0,0,0);return d}
  function keyOf(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
  function dateFor(label){
    var t=today(), l=String(label||"").trim().toLowerCase();
    var off={"today":0,"النهاردة":0,"اليوم":0,"tomorrow":1,"بكرة":1,"غداً":1,"غدا":1,
             "next week":7,"الأسبوع الجاي":7,"الأسبوع القادم":7,"الأسبوع ده":2,
             "this weekend":4,"نهاية الأسبوع":4};
    if(off[l]!==undefined) return new Date(t.getTime()+off[l]*86400000);
    for(var i=0;i<7;i++){
      if(l===WD_EN[i].toLowerCase()||l===WD_AR[i]){var delta=(i-t.getDay()+7)%7;return new Date(t.getTime()+delta*86400000)}
    }
    return t;
  }
  function longDate(d){
    return AR? (WD_AR[d.getDay()]+" "+dg(d.getDate())+" "+MO_AR[d.getMonth()])
            : (WD_EN[d.getDay()]+" "+d.getDate()+" "+MO_EN[d.getMonth()]);
  }

  /* opening hours: the page's own HOURS/branch table when it has one, else the script tag */
  function cfgFor(date){
    var open=D_OPEN, close=D_CLOSE, fri=D_FRI;
    if(window.HOURS&&typeof window.branch==="string"&&window.HOURS[window.branch]){
      var h=window.HOURS[window.branch];
      if(typeof h.open==="number") open=h.open;
      if(typeof h.close==="number") close=h.close;
      if(h.fri===null) fri="closed";
      else if(h.fri&&h.fri.length===2) fri=h.fri[0]+"-"+h.fri[1];
    }
    if(date.getDay()===5&&fri){
      if(fri==="closed") return null;
      var p=String(fri).split("-");
      open=parseInt(p[0],10); close=parseInt(p[1],10);
    }
    return {open:open,close:close};
  }
  function hoursFor(date){
    var c=cfgFor(date); if(!c) return [];
    var out=[];
    for(var h=c.open;h<c.close;h++){ if(SKIP.indexOf(h)<0) out.push(h) }
    return out;
  }

  var picked=null;
  var taken={};
  try{taken=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){taken={}}
  function saveTaken(){try{localStorage.setItem(KEY,JSON.stringify(taken))}catch(e){}}

  function branch(){return (typeof window.branch==="string"&&window.branch)||""}
  function dayLabel(){return (typeof window.day==="string"&&window.day)||""}

  function statusOf(d,hour){
    var t=today();
    if(keyOf(d)===keyOf(t)&&hour<=new Date().getHours())return{kind:"past",label:T.past,left:0};
    var k=keyOf(d)+"|"+branch()+"|"+hour;
    var left=Math.max(0,CAP-bookedOn(keyOf(d)+"|"+branch(),hour)-(taken[k]||0));
    if(left===0)return{kind:"full",label:T.busy,left:0};
    if(left<=2)return{kind:"few",label:AR?T.few+dg(left):left+T.few,left:left};
    return{kind:"free",label:T.free,left:left};
  }
  function openCount(d){
    var n=0;
    hoursFor(d).forEach(function(h){var s=statusOf(d,h);if(s.kind==="free"||s.kind==="few")n++});
    return n;
  }

  function render(){
    var d=dateFor(dayLabel());
    var hours=hoursFor(d);
    mount.innerHTML="";
    var lg=document.createElement("div");lg.className="ch-legend";
    var kinds=["free","few","full","past"];
    T.legend.forEach(function(txt,i){var s=document.createElement("span");s.innerHTML='<i class="ch-dot '+kinds[i]+'"></i>'+txt;lg.appendChild(s)});
    mount.appendChild(lg);
    if(!hours.length){
      var note=document.createElement("p");note.className="ch-note";note.textContent=T.none;mount.appendChild(note);paint(d);return;
    }
    var groups=[[T.morning,hours.filter(function(h){return h<12})],
                [T.afternoon,hours.filter(function(h){return h>=12&&h<17})],
                [T.evening,hours.filter(function(h){return h>=17})]];
    groups.forEach(function(g){
      if(!g[1].length)return;
      var head=document.createElement("div");head.className="ch-grp";head.textContent=g[0];mount.appendChild(head);
      var grid=document.createElement("div");grid.className="ch-grid";
      g[1].forEach(function(h){
        var st=statusOf(d,h);
        var b=document.createElement("button");
        b.type="button";
        b.className="ch-slot "+st.kind+(picked===h?" on":"");
        b.innerHTML='<span class="ch-t">'+t12(h)+'</span><span class="ch-s">'+st.label+"</span>";
        b.setAttribute("aria-label",t12(h)+" — "+st.label);
        b.onclick=function(){
          var s2=statusOf(d,h), m=document.getElementById("msg");
          if(s2.kind==="full"){ if(m){m.style.display="";m.className="msg err";m.textContent=T.fullHour(t12(h),longDate(d))} return }
          if(s2.kind==="past"){ if(m){m.style.display="";m.className="msg err";m.textContent=T.pastHour(t12(h))} return }
          picked=h; window.slot=t12(h); window.part=t12(h);
          window.session=h<12?(AR?"صباحاً":"Morning"):(AR?"بعد الظهر":"Afternoon");
          if(m){m.style.display="";m.className="msg";m.textContent=""}
          render();
        };
        grid.appendChild(b);
      });
      mount.appendChild(grid);
    });
    paint(d);
  }

  function paint(d){
    var p=document.getElementById("ch-picked");
    if(!p){p=document.createElement("div");p.id="ch-picked";p.className="ch-picked";mount.parentNode.insertBefore(p,mount.nextSibling)}
    if(picked===null){p.innerHTML=T.pick;return}
    var s=statusOf(d,picked);
    p.innerHTML="<b>"+longDate(d)+" · "+t12(picked)+"</b> — "+s.label+(s.left?T.left(s.left,CAP):"");
  }

  ["days","branches"].forEach(function(id){
    var box=document.getElementById(id);
    if(box) box.addEventListener("click",function(){ jumped=true; if(picked!==null){picked=null;window.slot="";window.part="";window.session=""} setTimeout(function(){render()},0) });
  });

  var go=document.getElementById("go");
  if(go) go.addEventListener("click",function(ev){
    var m=document.getElementById("msg");
    if(picked===null){
      ev.stopImmediatePropagation();ev.preventDefault();
      if(m){m.style.display="";m.className="msg err";m.textContent=T.pickFirst}
      return;
    }
    var who=document.getElementById("who"), tel=document.getElementById("tel");
    if(who&&tel&&who.value.trim().length>=2&&tel.value.trim().length>=6){
      var k=keyOf(dateFor(dayLabel()))+"|"+branch()+"|"+picked;
      taken[k]=(taken[k]||0)+1; saveTaken();
      setTimeout(function(){picked=null;window.slot="";window.part="";window.session="";render()},30);
    }
  },true);

  function jumpToOpenDay(){
    if(openCount(dateFor(dayLabel()))>0) return false;
    var box=document.getElementById("days");
    if(!box) return false;
    var btns=box.querySelectorAll("button");
    for(var i=0;i<btns.length;i++){
      var label=(btns[i].textContent||"").trim();
      if(openCount(dateFor(label))>0){btns[i].click();return true}
    }
    return false;
  }
  var jumped=false;
  function tryJump(){ if(jumped) return; if(jumpToOpenDay()) jumped=true }

  window.slot=""; window.part=""; window.session="";
  render();
  tryJump();
  document.addEventListener("DOMContentLoaded",function(){render();tryJump()});
  window.addEventListener("load",function(){render();tryJump()});
  [120,400,900,1500].forEach(function(ms){setTimeout(tryJump,ms)});
})();
