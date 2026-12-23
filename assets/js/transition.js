/* Transisi tirai kubah antar halaman */
(function(){
  if(matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var w=document.createElement("div");
  w.className="page-wipe";
  w.setAttribute("aria-hidden","true");
  document.body.appendChild(w);

  function reveal(){
    w.style.transition="none";
    w.className="page-wipe cover";
    w.offsetHeight;
    w.style.transition="";
    w.className="page-wipe leave";
  }
  function go(url){
    w.style.transition="none";
    w.className="page-wipe";
    w.offsetHeight;
    w.style.transition="";
    w.className="page-wipe cover";
    try{sessionStorage.setItem("wipe","1");}catch(err){}
    setTimeout(function(){location.href=url;},560);
  }
  window.goPage=go;

  var flag=false;
  try{flag=sessionStorage.getItem("wipe");sessionStorage.removeItem("wipe");}catch(e){}
  if(flag) reveal();
  addEventListener("pageshow",function(e){ if(e.persisted) reveal(); });

  document.addEventListener("click",function(e){
    var a=e.target.closest("a[href]");
    if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target==="_blank") return;
    var u=new URL(a.href,location.href);
    if(u.protocol!==location.protocol||u.host!==location.host||(u.pathname===location.pathname&&u.search===location.search)||!/\.html$/.test(u.pathname)) return;
    e.preventDefault();
    go(u.href);
  });
})();
