
/* QuickTiny growth engine: shareable results (visa card, ad-pack WhatsApp), embed badge.
   Analytics: share_click with tool+channel only, never personal values. */
(function(){
"use strict";
function track(tool,channel){document.dispatchEvent(new CustomEvent("qt:share-click",{detail:{tool:tool,channel:channel}}));
 if(window.gtag)gtag("event","share_click",{tool:tool,channel:channel});}
function btn(label){var b=document.createElement("button");b.type="button";b.className="qt-share-btn";b.textContent=label;
 b.style.cssText="min-height:48px;padding:10px 18px;border-radius:999px;border:2px solid #047857;background:#fff;color:#064e3b;font-weight:800;cursor:pointer;margin:6px 4px";return b;}
/* --- Visa checker: shareable readiness card --- */
var vcOut=document.getElementById("vcOut");
if(vcOut){
 var row=document.createElement("div");row.id="qtVisaShare";row.style.cssText="margin-top:14px;display:none";
 var h=document.createElement("p");h.textContent="شارك نتيجتك وساعد غيرك يجهّز ملفه قبل ما يدفع للمكتب:";h.style.fontWeight="800";
 var dl=btn("تنزيل بطاقة النتيجة"),wa=btn("مشاركة واتساب"),cp=btn("نسخ الرابط");
 row.append(h,dl,wa,cp);vcOut.parentNode.appendChild(row);
 function scoreText(){var t=vcOut.textContent.replace(/\s+/g," ");var m=t.match(/(\d{1,3})\s*%/);return m?m[1]+"%":"";}
 new MutationObserver(function(){if(/%/.test(vcOut.textContent))row.style.display="block";}).observe(vcOut,{childList:true,subtree:true});
 dl.onclick=function(){track("visa-file-checker","png-card");
  var cv=document.createElement("canvas");cv.width=1080;cv.height=1350;var x=cv.getContext("2d");
  x.fillStyle="#EFFAF3";x.fillRect(0,0,1080,1350);x.fillStyle="#D7F4E5";x.beginPath();x.arc(950,90,300,0,7);x.fill();
  x.direction="rtl";x.textAlign="right";x.fillStyle="#06392C";x.font="900 54px sans-serif";x.fillText("QuickTiny",1000,110);
  x.fillStyle="#FF7A59";x.fillRect(880,132,120,10);
  x.fillStyle="#0B2B21";x.font="800 58px sans-serif";x.fillText("جاهزية ملف الفيزا",1000,260);
  x.fillStyle="#06392C";x.beginPath();x.roundRect(80,330,920,420,44);x.fill();
  x.fillStyle="#A7E8C8";x.font="700 38px sans-serif";x.fillText("نتيجة فحصي",940,440);
  x.fillStyle="#fff";x.font="900 170px sans-serif";x.fillText(scoreText()||"—",940,640);
  x.fillStyle="#4C6E60";x.font="400 36px sans-serif";
  x.fillText("افحص ملفك مجانًا قبل ما تدفع للمكتب",1000,860);
  x.fillText("شنغن · بريطانيا · أمريكا — للمقيمين في الخليج",1000,930);
  x.direction="ltr";x.textAlign="left";x.fillStyle="#047857";x.font="700 32px sans-serif";
  x.fillText("quicktinyv2.vercel.app/ar/tools/visa-file-checker",80,1280);
  cv.toBlob(function(b){if(!b)return;var a=document.createElement("a");a.href=URL.createObjectURL(b);
   a.download="quicktiny-visa-readiness.png";a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000);},"image/png");};
 wa.onclick=function(){track("visa-file-checker","whatsapp");
  var t="فحصت جاهزية ملف الفيزا مجانًا وطلعت نتيجتي "+scoreText()+" — افحص ملفك قبل ما تدفع للمكتب: "+"https://quicktinyv2.vercel.app"+"/ar/tools/visa-file-checker";
  window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank","noopener");};
 cp.onclick=function(){track("visa-file-checker","copy");
  if(navigator.clipboard)navigator.clipboard.writeText("https://quicktinyv2.vercel.app"+"/ar/tools/visa-file-checker");
  cp.textContent="تم النسخ ✓";setTimeout(function(){cp.textContent="نسخ الرابط"},2000);};
}
/* --- Ad Pack: WhatsApp share row (free watermark carries the site URL) --- */
if(/ad-pack-studio/.test(location.pathname)){
 var main=document.querySelector("main")||document.body;
 var box=document.createElement("section");box.style.cssText="max-width:1100px;margin:18px auto;padding:18px;border:2px solid #A7E8C8;border-radius:26px;background:#EFFAF3;color:#06392C";
 box.innerHTML="<h2 style='margin:0 0 8px'>تعرف بائع يحتاج إعلان جاهز؟</h2><p style='margin:0 0 10px'>ابعث له الأداة مجانًا — صورة منتج واحدة تتحول لحملة إعلانية كاملة من المتصفح.</p>";
 var wa2=btn("مشاركة واتساب"),cp2=btn("نسخ رابط الأداة");
 wa2.onclick=function(){track("ad-pack-studio","whatsapp");
  window.open("https://wa.me/?text="+encodeURIComponent("حوّل صورة منتجك لحملة إعلانية جاهزة مجانًا من المتصفح: "+"https://quicktinyv2.vercel.app"+"/ar/tools/ad-pack-studio"),"_blank","noopener");};
 cp2.onclick=function(){track("ad-pack-studio","copy");
  if(navigator.clipboard)navigator.clipboard.writeText("https://quicktinyv2.vercel.app"+"/ar/tools/ad-pack-studio");
  cp2.textContent="تم النسخ ✓";setTimeout(function(){cp2.textContent="نسخ رابط الأداة"},2000);};
 box.append(wa2,cp2);main.appendChild(box);
}
/* --- Embed badge copy (guide pages) --- */
document.querySelectorAll("[data-qt-embed]").forEach(function(el){
 el.addEventListener("click",function(){track(el.dataset.qtEmbed,"embed-copy");
  if(navigator.clipboard)navigator.clipboard.writeText(el.dataset.code||"");
  el.textContent="تم نسخ كود التضمين ✓";});});
})();
