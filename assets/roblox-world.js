(function(){"use strict";
function norm(s){return (s||"").toLowerCase().replace(/[إأآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي")}
var q=document.getElementById("rb-q");
if(q){var cards=[].slice.call(document.querySelectorAll("#rb-grid .rb-card")),cat="all";
function run(){var v=norm(q.value.trim()),n=0;cards.forEach(function(c){var ok=(cat==="all"||c.dataset.cat===cat)&&(!v||norm(c.dataset.search).indexOf(v)>-1);c.style.display=ok?"":"none";if(ok)n++});var el=document.getElementById("rb-count");if(el)el.textContent=n+" / "+cards.length}
q.addEventListener("input",run);
document.querySelectorAll(".rb-chip").forEach(function(b){b.addEventListener("click",function(){cat=b.dataset.cat;document.querySelectorAll(".rb-chip").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});run()})});run();}
document.querySelectorAll("[data-copy]").forEach(function(b){b.addEventListener("click",function(){var t=b.getAttribute("data-copy"),old=b.textContent;
function done(){b.textContent=b.getAttribute("data-copied")||"Copied ✓";setTimeout(function(){b.textContent=old},1600)}
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done).catch(function(){fallback()})}else fallback();
function fallback(){var i=document.createElement("textarea");i.value=t;document.body.appendChild(i);i.select();try{document.execCommand("copy")}catch(e){}i.remove();done()}})});
document.querySelectorAll("[data-choice-group]").forEach(function(g){g.querySelectorAll(".rw-choice").forEach(function(b){b.addEventListener("click",function(){g.querySelectorAll(".rw-choice").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});g.dispatchEvent(new CustomEvent("rw-choice",{bubbles:true,detail:{group:g.getAttribute("data-choice-group"),value:b.getAttribute("data-value")}}))})})});
})();

/* Roblox World redesign additions: reveal-on-scroll (transform only, content visible by default), card tilt, path filter */
(function(){"use strict";
var reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
if(!reduced&&"IntersectionObserver" in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("rwx-in");io.unobserve(e.target)}})},{threshold:.12});
 document.querySelectorAll(".rwx-path,.rb-card,.rw-pic,.rwx-codechip").forEach(function(el){io.observe(el)});
}
if(!reduced&&window.matchMedia&&matchMedia("(pointer: fine)").matches){
 document.querySelectorAll("#rb-grid .rb-card").forEach(function(card){
  card.addEventListener("pointermove",function(ev){var r=card.getBoundingClientRect();
   card.style.setProperty("--ry",(((ev.clientX-r.left)/r.width-.5)*7).toFixed(2)+"deg");
   card.style.setProperty("--rx",((.5-(ev.clientY-r.top)/r.height)*7).toFixed(2)+"deg")});
  card.addEventListener("pointerleave",function(){card.style.setProperty("--rx","0deg");card.style.setProperty("--ry","0deg")});
 });
}
document.querySelectorAll("[data-rwx-filter]").forEach(function(a){
 a.addEventListener("click",function(){
  var chip=document.querySelector('.rb-chip[data-cat="'+a.getAttribute("data-rwx-filter")+'"]');
  if(chip)chip.click();
 });
});
})();
