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
 var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==="dark"?"#121017":"#F7F7F2";}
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
 if(path!=="/ar/tools/visa-file-checker")cards.push(ar?["/ar/tools/visa-file-checker","✈ فاحص ملف الفيزا","ملفك جاهز قبل ما تدفع للمكتب؟ شنغن وبريطانيا وأمريكا"]:["/tools/visa-file-checker","✈ Visa File Checker","Ready before you pay an office? Schengen, UK & US"]);
 if(path!=="/ar/tools/ad-pack-studio")cards.push(ar?["/ar/tools/ad-pack-studio","◈ حزمة الإعلان AI","صورة منتجك تصير حملة إعلانية جاهزة للنشر"]:["/tools/ad-pack-studio","◈ AI Ad Pack Studio","One product photo becomes a ready ad campaign"]);
 if(path.indexOf("/ar/tools")!==0)cards.push(["/tools","▦ All Calculators","Salary, end-of-service, finance & zakat calculators"]);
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

/* ===== Glass Sidebar + day/night toggle 2026-12-24 ===== */
(function(){
"use strict";if(window.__qtGlass)return;window.__qtGlass=1;
var path=location.pathname.replace(/\/+$/,"")||"/";
var ar=document.documentElement.lang==="ar"||path==="/ar"||path.indexOf("/ar/")===0;
function isDark(){return document.documentElement.getAttribute("data-theme")==="dark"||document.documentElement.getAttribute("data-qt-theme")==="dark"}
function setTheme(t){document.documentElement.setAttribute("data-theme",t);document.documentElement.setAttribute("data-qt-theme",t);
 try{localStorage.setItem("qt-theme",t);localStorage.setItem("qt-tools-theme",t)}catch(e){}
 var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==="dark"?"#121017":"#F7F7F2";
 document.querySelectorAll(".qt-mode-toggle").forEach(function(b){b.setAttribute("aria-checked",t==="dark"?"true":"false");
  var k=b.querySelector(".qt-mode-knob");if(k)k.textContent=t==="dark"?"☾":"☀";});}
function makeToggle(){var b=document.createElement("button");b.type="button";b.className="qt-mode-toggle";b.setAttribute("role","switch");
 b.setAttribute("aria-label",ar?"الوضع الليلي":"Dark mode");
 b.innerHTML='<span class="qt-mode-knob" aria-hidden="true">'+(isDark()?"☾":"☀")+'</span>';
 b.setAttribute("aria-checked",isDark()?"true":"false");
 b.addEventListener("click",function(){setTheme(isDark()?"light":"dark")});return b;}
var links=ar?[[ "/ar","⌂","الرئيسية"],["/ar/tools","▦","كل الأدوات"],["/ar/categories/work-salary","☰","التصنيفات"],["/ar/tools/visa-file-checker","✈","فاحص الفيزا"],["/ar/tools/ad-pack-studio","◈","حزمة الإعلان"],["/ar/tools/guides","✎","الأدلة"],["/","EN","English"]]
            :[["/","⌂","Home"],["/tools","▦","All Tools"],["/categories/work-salary","☰","Categories"],["/tools/visa-file-checker","✈","Visa Checker"],["/tools/ad-pack-studio","◈","Ad Pack"],["/tools/guides","✎","Guides"],["/ar","ع","العربية"]];
var side=document.createElement("aside");side.className="qt-sidebar";side.setAttribute("aria-label",ar?"التنقل الرئيسي":"Main navigation");
var brand=document.createElement("a");brand.className="qt-side-brand";brand.href=ar?"/ar":"/";brand.innerHTML="Quick<span>Tiny</span> ⚡";side.appendChild(brand);
links.forEach(function(l){var a=document.createElement("a");a.className="qt-side-link";a.href=l[0];
 if(path===l[0]||(l[0]==="/ar/tools"&&path.indexOf("/ar/tools/")===0&&path.indexOf("visa")<0&&path.indexOf("ad-pack")<0&&path.indexOf("guides")<0))a.setAttribute("aria-current","page");
 a.innerHTML='<span class="qt-side-ico" aria-hidden="true"></span>';a.firstElementChild.textContent=l[1];
 a.appendChild(document.createTextNode(l[2]));side.appendChild(a);});
var foot=document.createElement("div");foot.className="qt-side-foot";
var row=document.createElement("div");row.className="qt-mode-row";
var lab=document.createElement("span");lab.textContent=ar?"نهاري / ليلي":"Day / Night";row.appendChild(lab);row.appendChild(makeToggle());
foot.appendChild(row);side.appendChild(foot);document.body.appendChild(side);
var fl=document.createElement("div");fl.className="qt-mode-float";fl.appendChild(makeToggle());document.body.appendChild(fl);
})();

/* UX principles layer 2026-12-24 */
(function(){try{if(window.__qtUxLoad)return;window.__qtUxLoad=1;
var l=document.createElement("link");l.rel="stylesheet";l.href="/assets/qt-ux.css?v=mobilefix20251225";document.head.appendChild(l);
var s=document.createElement("script");s.src="/assets/qt-ux.js?v=mobilefix20251225";s.defer=true;
document.body?document.body.appendChild(s):document.addEventListener("DOMContentLoaded",function(){document.body.appendChild(s)});
}catch(e){}})();

/* Legal footer links + cookie notice (2026-12-24) */
(function(){try{
var ar=document.documentElement.lang==='ar';
var links=ar?[["الخصوصية","/ar/privacy"],["الشروط","/ar/terms"],["الكوكيز","/ar/cookie-policy"],["الاسترداد","/ar/refund-policy"]]
:[["Privacy","/privacy"],["Terms","/terms"],["Cookies","/cookie-policy"],["Refunds","/refund-policy"]];
var f=document.querySelector('footer');
if(f&&!f.querySelector('.qt-legal')){var d=document.createElement('div');d.className='qt-legal';
d.style.cssText='display:flex;gap:16px;flex-wrap:wrap;justify-content:center;padding:16px';
links.forEach(function(l){var a=document.createElement('a');a.href=l[1];a.textContent=l[0];d.appendChild(a)});
f.appendChild(d)}
if(!localStorage.getItem('qt-cookie-ok')){var b=document.createElement('div');
b.setAttribute('role','region');b.setAttribute('aria-label',ar?'إشعار الكوكيز':'Cookie notice');
b.className='qt-cookie';b.style.cssText='position:fixed;bottom:16px;inset-inline:16px;z-index:90;background:rgba(255,255,255,.92);backdrop-filter:blur(16px);border:1px solid rgba(23,20,31,.25);border-radius:24px;padding:16px;display:flex;gap:16px;align-items:center;flex-wrap:wrap;color:#17141F';
b.innerHTML='<span style="flex:1;min-width:220px">'+(ar?'نستخدم كوكيز للتحليلات والإعلانات. أدواتك تعمل على جهازك ولا تُرفع ملفاتك.':'We use cookies for analytics and ads. Tools run on your device; your files are not uploaded.')+'</span>';
var ok=document.createElement('button');ok.textContent=ar?'موافق':'OK';
ok.style.cssText='min-height:48px;padding:12px 24px;border-radius:999px;background:#17141F;color:#fff;border:0;font-weight:800';
ok.onclick=function(){localStorage.setItem('qt-cookie-ok','1');b.remove()};b.appendChild(ok);
document.body.appendChild(b)}
}catch(e){}})();

/* Identity C Editorial Calm 2026-12-25: fonts, favicon, theme-color, logo */
(function(){try{
var f=document.createElement("link");f.rel="stylesheet";f.href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap";document.head.appendChild(f);
document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(function(l){l.remove()});
var ic=document.createElement("link");ic.rel="icon";ic.type="image/svg+xml";ic.href="/assets/favicon.svg?v=mobilefix20251225";document.head.appendChild(ic);
var ap=document.createElement("link");ap.rel="apple-touch-icon";ap.href="/assets/app-icon.svg?v=mobilefix20251225";document.head.appendChild(ap);
function paint(){var d=document.documentElement.getAttribute("data-theme")==="dark"||document.documentElement.getAttribute("data-qt-theme")==="dark";var m=document.querySelector('meta[name="theme-color"]');if(!m){m=document.createElement("meta");m.name="theme-color";document.head.appendChild(m)}m.content=d?"#121017":"#F7F7F2"}
paint();document.addEventListener("click",function(){setTimeout(paint,80)},true);
document.querySelectorAll(".brand,.fbrand,.logo,.qt-side-brand").forEach(function(b){if(!b.querySelector("img")){var i=document.createElement("img");i.src="/assets/favicon.svg?v=mobilefix20251225";i.alt="";i.width=30;i.height=30;i.style.cssText="vertical-align:-7px;margin-inline-end:8px;border-radius:8px";b.insertBefore(i,b.firstChild)}});
}catch(e){}})();
/* Inspiration reel DhVynHyoEjg: hero word reveal + pear highlight (EN home only, text preserved) */
(function(){try{if(document.documentElement.lang==="ar")return;var h=document.querySelector(".hero h1,[data-qt-hero] h1,main h1");if(!h||h.dataset.qtWords)return;if(location.pathname!=="/"&&location.pathname!=="/index.html")return;h.dataset.qtWords="1";var words=h.textContent.trim().split(/\s+/);if(words.length<2||words.length>14)return;h.textContent="";words.forEach(function(w,i){var s=document.createElement("span");s.className="qt-word"+(i===words.length-1?" qt-hl":"");s.style.setProperty("--i",i);s.textContent=w;h.appendChild(s);h.appendChild(document.createTextNode(" "))})}catch(e){}})();
