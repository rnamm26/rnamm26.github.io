/* Animasi tambahan halaman utama */
(function(){
  if(matchMedia("(prefers-reduced-motion:reduce)").matches) return;

  // percikan kotak seleksi setelah huruf mendarat
  setTimeout(function(){
    var b=document.getElementById("bigw"); if(!b) return;
    var r=b.getBoundingClientRect();
    for(var i=0;i<28;i++){
      var s=document.createElement("i"); s.className="spark"; document.body.appendChild(s);
      var x=r.left+r.width/2, y=r.top+r.height/2, a=Math.random()*6.28, d=180+Math.random()*320;
      s.animate([{transform:"translate("+x+"px,"+y+"px) scale(1.6)",opacity:1},
        {transform:"translate("+(x+Math.cos(a)*d)+"px,"+(y+Math.sin(a)*d*.6)+"px) rotate(220deg) scale(0)",opacity:0}],
        {duration:900+Math.random()*500,easing:"cubic-bezier(.1,.8,.3,1)",fill:"forwards"}).onfinish=s.remove.bind(s);
      s.style.left=s.style.top="0";
    }
  },1100);

  function follow(sel,fn,reset){
    document.querySelectorAll(sel).forEach(function(el){
      el.addEventListener("pointermove",function(e){
        var r=el.getBoundingClientRect();
        fn(el,(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);
      });
      el.addEventListener("pointerleave",function(){reset(el);});
    });
  }
  // kartu aplikasi miring 3D
  follow(".appcard",function(el,x,y){el.style.setProperty("--ry",x*30+"deg");el.style.setProperty("--rx",-y*30+"deg");},
    function(el){el.style.removeProperty("--rx");el.style.removeProperty("--ry");});
  // tombol tertarik ke kursor
  follow(".btn",function(el,x,y){el.style.translate=x*12+"px "+y*10+"px";},function(el){el.style.translate="";});

  // garis waktu tergambar saat scroll
  var cols=document.querySelector(".cols");
  function line(){
    var r=cols.getBoundingClientRect();
    cols.style.setProperty("--line",Math.max(0,Math.min(1,(innerHeight*.75-r.top)/r.height)));
  }
  if(cols){addEventListener("scroll",line,{passive:true});line();}
})();
