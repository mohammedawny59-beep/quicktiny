/* QuickTiny unify layer 2026-12-24: theme sync, nav, breadcrumbs, cross-links, footer, bottom nav */
(function(){
"use strict";if(window.__qtUnify)return;window.__qtUnify=1;
var path=location.pathname.replace(/\/+$/,"")||"/";
var ar=document.documentElement.lang==="ar"||path==="/ar"||path.indexOf("/ar/")===0;
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function setLs(k,v){try{localStorage.setItem(k,v)}catch(e){}}
/* one theme choice across main site (qt-theme) and Arabic tools (qt-tools-theme) */
var saved=ls("qt-theme")||ls("qt-tools-theme");
var sys=(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";
function applyTheme(t){if(t!=="dark"&&t!=="light")return;
 document.documentElement.setAttribute("data-theme",t);
 document.documentElement.setAttribute("data-qt-theme",t);
 setLs("qt-theme",t);setLs("qt-tools-theme",t);
 var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==="dark"?"#06231B":"#EFFAF3";}
applyTheme(saved||document.documentElement.getAttribute("data-theme")||document.documentElement.getAttribute("data-qt-theme")||sys);
document.addEventListener("click",function(e){
 var b=e.target.closest&&e.target.closest(".qt-theme,.qt-dark-btn");if(!b)return;
 setTimeout(function(){applyTheme(document.documentElement.getAttribute("data-theme")||document.documentElement.getAttribute("data-qt-theme"))},60);},true);
function el(html){var d=document.createElement("div");d.innerHTML=html;return d.firstElementChild}
function hasLink(root,href){return !!root.querySelector('a[href="'+href+'"]')}
/* unified nav additions */
document.querySelectorAll(".qt-topnav").forEach(function(nav){
 [["/ar/tools/visa-file-checker","فاحص الفيزا"],["/ar/tools/ad-pack-studio","حزمة الإعلان"]].forEach(function(l){
  if(!hasLink(nav,l[0])){var a=document.createElement("a");a.href=l[0];a.textContent=l[1];
   if(path===l[0])a.setAttribute("aria-current","page");nav.appendChild(a);}});});
document.querySelectorAll(".nav-links").forEach(function(nav){
 var links=ar?[["/ar/tools","كل الأدوات"],["/ar/tools/visa-file-checker","فاحص الفيزا"],["/ar/tools/ad-pack-studio","حزمة الإعلان"]]
            :[["/ar/tools","Arabic Tools"],["/ar/tools/visa-file-checker","Visa Checker"],["/ar/tools/ad-pack-studio","Ad Pack"]];
 links.forEach(function(l){if(!hasLink(nav,l[0])){var a=document.createElement("a");a.href=l[0];a.textContent=l[1];
  if(path===l[0])a.setAttribute("aria-current","page");nav.appendChild(a);}});});
/* breadcrumbs on tool pages */
var header=document.querySelector("header");
if(header&&path!=="/"&&path!=="/ar"&&path!=="/ar/tools"&&path!=="/index.html"&&path!=="/ar.html"&&path!=="/ar/tools/index.html"&&!document.querySelector(".qt-crumb")){
 var title=(document.querySelector("h1")||{}).textContent||document.title.split("|")[0].trim();
 var home=ar?["/ar","الرئيسية"]:["/","Home"], tools=ar?["/ar/tools","كل الأدوات"]:["/ar/tools","All Tools"];
 var crumb=el('<nav class="qt-crumb" aria-label="breadcrumb"><a href="'+home[0]+'">'+home[1]+'</a><span aria-hidden="true">›</span><a href="'+tools[0]+'">'+tools[1]+'</a><span aria-hidden="true">›</span><span aria-current="page"></span></nav>');
 crumb.lastElementChild.textContent=title.trim().slice(0,70);
 header.insertAdjacentElement("afterend",crumb);}
/* contextual cross-links to paid products + key tools, before footer */
var footer=document.querySelector("footer");
if(!footer){footer=el('<footer><div class="wrap">QuickTiny · '+(ar?"أدوات عربية سريعة تعمل في المتصفح":"Fast browser tools, no signup")+'</div></footer>');
 var main=document.querySelector("main");(main||document.body).insertAdjacentElement(main?"afterend":"beforeend",footer);}
if(footer&&!document.querySelector(".qt-cross")){
 var cards=[];
 if(path!=="/ar/tools/visa-file-checker")cards.push(["/ar/tools/visa-file-checker","✈ فاحص ملف الفيزا","ملفك جاهز قبل ما تدفع للمكتب؟ شنغن وبريطانيا وأمريكا"]);
 if(path!=="/ar/tools/ad-pack-studio")cards.push(["/ar/tools/ad-pack-studio","◈ حزمة الإعلان AI","صورة منتجك تصير حملة إعلانية جاهزة للنشر"]);
 if(path.indexOf("/ar/tools")!==0)cards.push(["/ar/tools","▦ الأدوات العربية","حاسبات الراتب ونهاية الخدمة والتمويل والزكاة"]);
 else if(path!=="/ar/tools")cards.push(["/ar/tools","▦ كل الأدوات العربية","ابحث وفلتر وفضّل أدواتك من مكان واحد"]);
 var sec=el('<section class="qt-cross" aria-label="'+(ar?"روابط مفيدة":"Useful links")+'"><div class="qt-cross-in"></div></section>');
 var box=sec.firstElementChild;
 cards.slice(0,3).forEach(function(c){var a=document.createElement("a");a.href=c[0];
  a.innerHTML="<b></b><span></span>";a.querySelector("b").textContent=c[1];a.querySelector("span").textContent=c[2];box.appendChild(a);});
 footer.insertAdjacentElement("beforebegin",sec);
 /* unified footer sitemap links */
 var fl=el('<nav class="qt-footlinks" aria-label="sitemap"></nav>');
 [["/",ar?"English Home":"Home"],["/ar","العربية"],["/ar/tools",ar?"كل الأدوات":"Arabic Tools"],
  ["/ar/tools/visa-file-checker",ar?"فاحص الفيزا":"Visa Checker"],["/ar/tools/ad-pack-studio",ar?"حزمة الإعلان":"Ad Pack"],
  ["/ar/privacy",ar?"الخصوصية":"Privacy"],["/privacy","Privacy (EN)"]].forEach(function(l){
  if(!hasLink(footer,l[0])){var a=document.createElement("a");a.href=l[0];a.textContent=l[1];fl.appendChild(a);}});
 (footer.querySelector(".wrap")||footer).appendChild(fl);}
/* mobile bottom nav where missing (Arabic tools already inject their own) */
if(!document.querySelector(".qt-bottom-nav,.qt-bottomnav")){
 var items=ar?[["/ar","⌂","الرئيسية"],["/ar/tools","▦","الأدوات"],["/ar/tools/visa-file-checker","✈","الفيزا"],["/ar/tools/ad-pack-studio","◈","الإعلان"]]
             :[["/","⌂","Home"],["/ar/tools","▦","Tools"],["/ar/tools/visa-file-checker","✈","Visa"],["/ar/tools/ad-pack-studio","◈","Ad Pack"]];
 var nav=el('<nav class="qt-bottomnav" aria-label="'+(ar?"التنقل السريع":"Quick navigation")+'"></nav>');
 items.forEach(function(i){var a=document.createElement("a");a.href=i[0];
  if(path===i[0])a.setAttribute("aria-current","page");
  a.innerHTML='<span aria-hidden="true"></span>';a.firstElementChild.textContent=i[1];
  a.appendChild(document.createTextNode(i[2]));nav.appendChild(a);});
 document.body.appendChild(nav);document.body.classList.add("qt-has-unify-nav");}
/* back to top */
var top=document.createElement("button");top.type="button";top.className="qt-totop";
top.textContent="↑";top.setAttribute("aria-label",ar?"العودة للأعلى":"Back to top");
top.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});
document.body.appendChild(top);
addEventListener("scroll",function(){top.classList.toggle("show",scrollY>700)},{passive:true});
/* safety: calculator forms never reload the page; external links safe; lazy images */
document.querySelectorAll("form[data-calculator]").forEach(function(f){
 f.addEventListener("submit",function(e){e.preventDefault()});});
document.querySelectorAll('a[target="_blank"]').forEach(function(a){
 if(!/noopener/.test(a.rel))a.rel=(a.rel+" noopener").trim();});
document.querySelectorAll("img:not([loading])").forEach(function(i){i.loading="lazy"});
})();

/* growth engine loader */
(function(){var s=document.createElement("script");s.src="/assets/qt-growth.js";s.defer=true;document.head.appendChild(s);})();
