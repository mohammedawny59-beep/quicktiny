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
