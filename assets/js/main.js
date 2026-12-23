
(function(){

var $=function(s,r){
  return (r||document).querySelector(s);
};

var $$=function(s,r){
  return Array.prototype.slice.call(
    (r||document).querySelectorAll(s)
  );
};

var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;

history.scrollRestoration="manual";
scrollTo(0,0);

/* =========================================
   MY PROJECT PREVIEW - IMAGE DATA
========================================= */

var SLIDE_INTERVAL=300;

var POSTERS_BY_TYPE={

  graphic:[
    {
      tag:"DESAIN UI/UX / 01",
      title:"RAILIX",
      meta:"Aplikasi Tiket Kereta · Figma",
      img:"assets/images/projects/graphic/Tampilan Untuk Project Railix.webp"
    },
    {
      tag:"DESAIN UI/UX / 02",
      title:"NYAM!",
      meta:"Kantin Digital · Figma",
      img:"assets/images/projects/graphic/Tampilan Nyam Utama.webp"
    },
    {
      tag:"DESAIN POSTER / 03",
      title:"CETAKIN",
      meta:"Poster Kreatif · Photoshop",
      img:"assets/images/projects/graphic/Cetakin Poster.webp"
    },
    {
      tag:"DESAIN POSTER / 04",
      title:"KIVO",
      meta:"Poster Promosi · Photoshop",
      img:"assets/images/projects/graphic/Kivo Poster.webp"
    },
    {
      tag:"DESAIN LOGO / 05",
      title:"NOVA",
      meta:"Identitas Visual · Illustrator",
      img:"assets/images/projects/graphic/Logo Nova.webp"
    },
    {
      tag:"DESAIN POSTER / 06",
      title:"MAULID NABI",
      meta:"Poster Peringatan · Photoshop",
      img:"assets/images/projects/graphic/Maulid nabi.webp"
    },
    {
      tag:"DESAIN POSTER / 07",
      title:"ISAGI YOICHI",
      meta:"Anime Poster Karakter · Photoshop",
      img:"assets/images/projects/graphic/Poster isagi yoichi.webp"
    },
    {
      tag:"DESAIN POSTER / 08",
      title:"MEGURU BACHIRA",
      meta:"Anime Poster Karakter · Photoshop",
      img:"assets/images/projects/graphic/Poster Meguru Bachira.webp"
    },
    {
      tag:"DESAIN OTOMOTIF / 09",
      title:"VARIO STRIPING",
      meta:"Motorcycle Graphics · CorelDRAW",
      img:"assets/images/projects/graphic/Striping Vario.webp"
    }
  ],

  /* 3D MODELING - 8 IMAGES */

  threeD:[
    {
      tag:"MODEL 3D / 01",
      title:"Rakitan Suspensi",
      meta:"Otomotif · Blender",
      img:"assets/images/projects/3d/Project 1.webp"
    },
    {
      tag:"MODEL 3D / 02",
      title:"Komponen Dasbor Kustom",
      meta:"Otomotif · Blender",
      img:"assets/images/projects/3d/Project2.webp"
    },
    {
      tag:"MODEL 3D / 03",
      title:"Komponen Rem NOVARO",
      meta:"Otomotif · Blender",
      img:"assets/images/projects/3d/Projects3.webp"
    },
    {
      tag:"MODEL 3D / 04",
      title:"Koleksi Emblem Blue Core",
      meta:"Branding · Blender",
      img:"assets/images/projects/3d/Project4.webp"
    },
    {
      tag:"MODEL 3D / 05",
      title:"Desain Komponen TKPRO",
      meta:"Otomotif · Blender",
      img:"assets/images/projects/3d/Projects5.webp"
    },
    {
      tag:"MODEL 3D / 06",
      title:"Koleksi Pelat Nomor Kustom",
      meta:"Otomotif · Blender",
      img:"assets/images/projects/3d/Projects6.webp"
    },
    {
      tag:"MODEL 3D / 07",
      title:"Render Produk PAVO Horizon",
      meta:"Render Produk · Blender",
      img:"assets/images/projects/3d/Projects7.webp"
    },
    {
      tag:"MODEL 3D / 08",
      title:"Komponen Motor Kustom",
      meta:"Otomotif · Blender",
      img:"assets/images/projects/3d/Projects8.webp"
    }
  ],

  /* WEB DEVELOPMENT */

  web:[
    {
      tag:"PENGEMBANGAN WEB / 01",
      title:"NYAM! — Web Kantin Sekolah",
      meta:"Aplikasi Web · Node.js",
      img:"assets/images/projects/web/nyam-1.webp"
    },
    {
      tag:"PENGEMBANGAN WEB / 02",
      title:"YouTube KW",
      meta:"Mockup · Node.js",
      img:"assets/images/projects/web/youtube-cover.webp"
    }
  ]

};

/* =========================================
   POSTER COMPONENT
========================================= */

function makePoster(item){

  var d=document.createElement("div");

  d.className="poster";

  if(item.img){

    d.classList.add("has-img");

    d.style.backgroundImage=
      "url('"+item.img+"')";

  }else{

    d.style.background=
      "linear-gradient(145deg,#111a38 0%,#080c19 68%,#173b9c 100%)";

  }

  d.innerHTML=
    "<div class='p-top'>"+
      "<span>"+(item.tag||"SELECTED WORK")+"</span>"+
      "<i></i>"+
    "</div>"+
    "<div class='p-bot'>"+
      "<strong>"+(item.title||"")+"</strong>"+
      "<small>"+
        (item.meta||"")+
        (item.img?"":" · Gambar belum tersedia")+
      "</small>"+
    "</div>";

  return d;
}

/* =========================================
   PROJECT CARDS
========================================= */

var PROJ=[
  [
    "Desain Grafis",
    "Poster, branding, social media, dan eksplorasi visual. Kumpulan karya desain grafis yang bisa lo isi dengan hasil terbaik sendiri.",
    "graphic"
  ],
  [
    "Pemodelan 3D",
    "Automotive, product visualization, mechanical design, dan 3D rendering. Tampilkan model serta hasil render dari berbagai sudut.",
    "3d"
  ],
  [
    "Pengembangan Web",
    "Website, web application, UI implementation, dan backend. Tampilkan proyek yang benar-benar pernah lo bangun.",
    "web"
  ]
];

var stack=$("#stack");
var cards=[];

function pad2(n){
  return n<10?"0"+n:""+n;
}

/* =========================================
   UNIVERSAL IMAGE SLIDER
   GRAPHIC / 3D / WEB
========================================= */

if(stack){

  PROJ.forEach(function(p,i){

    var type=p[2];

    var dataKey=
      type==="3d"?"threeD":type;

    var items=POSTERS_BY_TYPE[dataKey]||[];

    var c=document.createElement("article");

    c.className="pc";
    c.style.setProperty("--i",i);

    c.innerHTML=
      "<div class='pc-copy'>"+
        "<span class='pc-index'>0"+(i+1)+" / BIDANG PILIHAN</span>"+
        "<h3>"+p[0]+"</h3>"+
        "<p>"+p[1]+"</p>"+
        "<a class='btn' href='projects.html?type="+type+"'>"+
          "Lihat Proyek <span aria-hidden='true'>↗</span>"+
        "</a>"+
      "</div>"+
      "<div class='pimg' aria-label='Preview karya "+p[0]+"'></div>";

    var box=$(".pimg",c);

    /* CREATE SLIDES */

    var slides=items.map(function(it){

      var el=makePoster(it);

      box.appendChild(el);

      return el;

    });

    if(slides.length){

      var cur=0;

      slides[0].classList.add("on");

      /* COUNTER */

      var counter=document.createElement("div");

      counter.className="p-counter";

      counter.textContent=
        "01 / "+pad2(slides.length);

      box.appendChild(counter);

      /* DOTS */

      var dotsWrap=document.createElement("div");

      dotsWrap.className="p-dots";

      var dots=slides.map(function(_,idx){

        var dot=document.createElement("i");

        if(idx===0){
          dot.classList.add("on");
        }

        dotsWrap.appendChild(dot);

        return dot;

      });

      box.appendChild(dotsWrap);

      /* AUTOMATIC SLIDING */

      if(!reduce&&slides.length>1){

        var goNext=function(){

          if(document.hidden||box.matches(":hover")){
            return;
          }

          var previous=cur;

          cur=(cur+1)%slides.length;

          slides[previous].classList.remove("on");
          slides[previous].classList.add("out");

          slides[cur].classList.remove("out");
          slides[cur].classList.add("on");

          counter.textContent=
            pad2(cur+1)+" / "+pad2(slides.length);

          dots.forEach(function(d,idx){

            d.classList.toggle("on",idx===cur);

          });

          setTimeout(function(){

            slides[previous].classList.remove("out");

          },780);

        };

        setInterval(
          goNext,
          SLIDE_INTERVAL+i*180
        );

      }

    }

    stack.appendChild(c);

    cards.push(c);

  });

}

/* =========================================
   REVEAL, COUNTER, PROGRESS BAR
========================================= */

function count(el){

  if(el.done)return;

  el.done=1;

  var n=+el.dataset.n;
  var t0=performance.now();

  (function s(t){

    var p=Math.min((t-t0)/1500,1);

    el.textContent=Math.round(
      n*(1-Math.pow(1-p,3))
    );

    if(p<1){
      requestAnimationFrame(s);
    }

  })(t0);
}

var io=new IntersectionObserver(function(es){

  es.forEach(function(e){

    if(!e.isIntersecting)return;

    var t=e.target;

    t.style.transitionDelay=
      (t.dataset.d||0)+"ms";

    t.classList.add("in");

    if(t.classList.contains("txt")){

      var ph=$(".photo");

      if(ph){
        ph.classList.add("in");
      }

    }

    $$("[data-n]",t).forEach(count);

    $$(".bars s",t).forEach(function(b){

      b.style.width=b.dataset.w+"%";

    });

  });

},{threshold:.12});

$$(".sec").forEach(function(sec){

  $$(".st",sec).forEach(function(el,i){

    el.dataset.d=Math.min(i*75,300);

    io.observe(el);

  });

});

/* =========================================
   FAQ
========================================= */

$$(".q").forEach(function(q){

  $("button",q).onclick=function(){

    var open=q.classList.contains("open");

    $$(".q").forEach(function(o){

      o.classList.remove("open");

      $(".a",o).style.maxHeight=0;

    });

    if(!open){

      q.classList.add("open");

      var a=$(".a",q);

      a.style.maxHeight=
        a.scrollHeight+"px";

    }

  };

});

/* =========================================
   HERO TYPING
========================================= */

var hero=$("#home");

var ty=$("#ty");
var TXT="Folio";
var ti=0;
var stopType=false;

function typer(){

  if(stopType){

    ty.textContent=TXT;

    return;

  }

  ty.innerHTML=
    TXT.slice(0,ti)+
    (ti<=TXT.length?'<span class="caret"></span>':"");

  if(ti++<TXT.length){

    setTimeout(typer,165);

  }else{

    setTimeout(function(){

      ty.textContent=TXT;

      hero.classList.add("hit");

      setTimeout(function(){

        hero.classList.remove("hit");

      },700);

    },380);

  }

}

if(reduce){

  if(ty)ty.textContent=TXT;

}else{

  if(ty){

    ty.textContent="F";
    ti=2;

    setTimeout(typer,800);

  }

}

/* =========================================
   TITLE ANIMATION
========================================= */

$$(".title").forEach(function(t){

  t.innerHTML=t.textContent.split(" ").map(function(w,k){

    return '<span class="w" style="--k:'+k+'">'+w+"</span>";

  }).join(" ");

  io.observe(t);

});

/* ===== MUNCULNYA HERO ===== */
setTimeout(function(){ hero.classList.add("go"); }, reduce?0:1400);

/* =========================================
   SUBTLE CURSOR MOVEMENT
========================================= */

(function(){

  if(reduce)return;

  var tx=0,tyy=0,cx=0,cy=0;
  var root=document.documentElement;

  addEventListener("pointermove",function(e){

    tx=e.clientX/innerWidth-.5;
    tyy=e.clientY/innerHeight-.5;

  },{passive:true});

  (function m(){

    cx+=(tx-cx)*.07;
    cy+=(tyy-cy)*.07;

    if(
      Math.abs(tx-cx)>.0008||
      Math.abs(tyy-cy)>.0008
    ){

      root.style.setProperty("--mx",cx.toFixed(3));
      root.style.setProperty("--my",cy.toFixed(3));

    }

    requestAnimationFrame(m);

  })();

})();

/* =========================================
   SCROLL ANIMATION
========================================= */

var nav=$("#nav");
var hin=$("#hin");
var links=$$(".links a");

var secs=links.map(function(a){

  var h=a.getAttribute("href");

  return h&&h.charAt(0)==="#"?$(h):null;

});

var running=false;

function frame(){

  var vh=innerHeight;
  var y=scrollY;

  if(nav){

    nav.classList.toggle("sc",y>40);

  }

  if(!reduce){

    var p=Math.max(0,Math.min(1,y/(vh*.82)));

    if(hin){

      hin.style.transform=
        "translate3d(0,"+(-p*76)+"px,0) scale("+(1-p*.06)+")";

      hin.style.opacity=
        String(Math.max(0,1-p*1.12));

    }

    cards.forEach(function(c,i){

      var nx=cards[i+1];
      var k=0;

      if(nx){

        var top=nx.getBoundingClientRect().top;
        var pin=vh*.13+(i+1)*24;

        k=Math.max(
          0,
          Math.min(1,1-(top-pin)/(vh*.55))
        );

      }

      c.style.transform=
        "scale("+(1-.04*k)+")";

      c.style.filter=
        k>.01?"brightness("+(1-.32*k)+")":"none";

    });

  }

  var act=-1;

  secs.forEach(function(s,i){

    if(s&&s.getBoundingClientRect().top<vh*.48){

      act=i;

    }

  });

  links.forEach(function(a,i){

    a.classList.toggle("on",i===act);

  });

  running=false;

}

function kick(){

  if(!running){

    running=true;

    requestAnimationFrame(frame);

  }

}

addEventListener("scroll",kick,{passive:true});
addEventListener("resize",kick);

kick();

})();
