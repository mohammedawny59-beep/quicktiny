"use strict";
(function(){
var ar=document.documentElement.lang==="ar";
var T=ar?{scope:"للعمالة الشهرية في القطاع الخاص بالكويت فقط. لا تشمل العمالة اليومية/بالساعة/بالقطعة أو المنزلية أو الحكومية.",wage:"آخر أجر شهري شامل (د.ك)",wageHelp:"ليس الأساسي وحده بالضرورة: المادة 55 تشمل البدلات المنتظمة والمكافآت الدورية والمزايا النقدية. الحوافز المتغيرة نقدًا/عينًا تُعالج بالمادة 62 كمتوسط شهري لآخر 12 شهرًا.",breakdown:"تفصيل مكونات الأجر",basic:"الأساسي",allow:"بدلات منتظمة",periodic:"مكافآت/منح دورية ثابتة",cash:"مزايا نقدية منتظمة",variable:"متوسط الحوافز المتغيرة (مادة 62، آخر 12 شهرًا)",commission:"عمولات متغيرة غير مؤكدة؟",commissionHelp:"العمولات المتغيرة لا تُضاف تلقائيًا كأجر شهري مؤكد. اختر مراجعة العمولات لشرح دون رقم مضلل.",years:"سنوات الخدمة",months:"أشهر إضافية (\u20660–11\u2069)",durationHelp:"الدقة على مستوى الشهر، تقدير وليس حسابًا يوميًا دقيقًا.",reason:"سبب انتهاء العلاقة",full:"استحقاق كامل (إنهاء من صاحب العمل / مادة 52)",resign:"استقالة من عقد غير محدد المدة (مادة 53)",expiry:"انتهاء عقد محدد المدة دون تجديد",art48:"ترك العمل لسبب بالمادة 48",art41b:"إنهاء بالمادة 41(ب)",fixedEarly:"خروج مبكر من عقد محدد المدة — مراجعة",art41a:"ادعاء حرمان بالمادة 41(أ) — مراجعة",outScope:"عامل يومي/بالساعة/بالقطعة/منزلي/حكومي — خارج النطاق",commissionReview:"عمولات متغيرة تحتاج مراجعة",debts:"ديون يدخلها المستخدم (اختياري، د.ك)",debtHelp:"لا تحدد الحاسبة ما إذا كان الدين قابلًا للخصم قانونًا. تظهر الإجمالية والديون والصافية منفصلة.",result:"النتيجة",gross:"مكافأة نهاية الخدمة الإجمالية",net:"الصافي التقديري بعد الديون المدخلة",excess:"ديون زائدة عن الإجمالية",factor:"نسبة الاستحقاق",cap:"طُبق حد 18 شهرًا",compare:"قارن: استقالة أم استحقاق كامل؟",share:"مشاركة الملخص",copy:"نسخ الملخص",png:"تنزيل صورة الملخص",wa:"واتساب",invalid:"أدخل قيمًا صحيحة. لا توجد نتيجة حتى تصحيح المدخلات.",review:"هذه الحالة تحتاج مراجعة قانونية/عقدية، لذلك لا نعرض رقمًا تقديريًا مضللًا.",badge:"تقدير أولي غير ملزم",divisor:"نستخدم 26 افتراضًا حسابيًا منسوبًا لتفسير إداري مُبلّغ عن الهيئة العامة للقوى العاملة للمادة 67؛ الرقم 26 غير منصوص عليه صراحة في القانون ولم نتحقق من حكم تمييز منشور يثبته.",table:"جدول الاستقالة (مادة 53): أقل من 3 سنوات \u20660%\u2069 · 3 إلى أقل من 5: \u206650%\u2069 · 5 إلى أقل من 10: \u206666.67%\u2069 · 10 سنوات فأكثر: \u2066100%\u2069.",excluded:"لا تُدخل علاوات الدولة الاجتماعية/الأولاد، المكافآت التطوعية لمرة واحدة، أو تعويض مصاريف العمل.",copied:"تم النسخ ✓",shareFail:"تعذرت المشاركة، انسخ الملخص يدويًا.",unknown:"رابط مشاركة بإصدار غير معروف؛ النموذج فارغ ومحظور ولم يتم الحساب. عدّل الحقول لن يزيل الحظر؛ ابدأ حسابًا جديدًا صراحةً.",resetUnknown:"ابدأ حسابًا جديدًا بنموذج فارغ",manualCopy:"انسخ الملخص يدويًا من هنا:",compareNA:"المقارنة بين الاستقالة والاستحقاق الكامل لا تنطبق على سبب الانتهاء المختار، لذلك لا نعرضها.",commissionCheck:"عندي عمولات متغيرة غير مؤكدة — مراجعة تركيبة الأجر",divisorShort:"افتراض المقسوم 26",breakTotal:"مجموع مكونات الأجر",wageSynced:"لن يُستبدل الأجر الذي أدخلته تلقائيًا. راجع مجموع المكونات ثم أكّد استخدامه قبل أن يدخل في الحساب.",confirmBreak:"استخدام مجموع المكونات في الحساب",breakConfirmed:"تم تطبيق مجموع المكونات في الحساب.",breakPending:"مجموع المكونات يختلف عن الأجر المُدخل، لذلك لم يُطبّق بعد وما زال الحساب يستخدم الأجر المُدخل.",date:"تاريخ الحساب",currency:"د.ك",diff:"الفرق",assump:"الافتراضات",source:"المصدر: الهيئة العامة للقوى العاملة – قانون العمل الكويتي، مواد 41، 47، 48، 51، 52، 53، 55، 62، 67 · آخر مراجعة: \u20662026-12-27\u2069"}
:{scope:"Monthly-paid private-sector employees in Kuwait only. Excludes daily/hourly/piece-rate, domestic and government workers.",wage:"Last total monthly wage (KWD)",wageHelp:"Not necessarily basic alone: Article 55 includes regular allowances, periodic bonuses and cash benefits. Variable cash/in-kind incentives are treated under Article 62 as a monthly average over the last 12 months.",breakdown:"Wage component breakdown",basic:"Basic",allow:"Regular allowances",periodic:"Fixed periodic bonuses/grants",cash:"Regular cash benefits",variable:"Variable incentive average (Article 62, last 12 months)",commission:"Uncertain variable commissions?",commissionHelp:"Variable commissions are not automatically confirmed monthly wage. Choose commission review for an explanation without a misleading number.",years:"Years of service",months:"Additional months (0–11)",durationHelp:"Month-level precision: an estimate, not an exact day-by-day service calculation.",reason:"Reason employment ended",full:"Full entitlement (employer termination / Article 52)",resign:"Resignation, indefinite contract (Article 53)",expiry:"Fixed-term expiry without renewal",art48:"Leaving for an Article 48 reason",art41b:"Termination under Article 41(b)",fixedEarly:"Early exit from fixed-term contract — review",art41a:"Alleged Article 41(a) forfeiture — review",outScope:"Daily/hourly/piece/domestic/government — out of scope",commissionReview:"Variable commissions need review",debts:"User-entered debts (optional, KWD)",debtHelp:"The calculator does not determine whether a debt is legally deductible. Gross, debts and net are shown separately.",result:"Result",gross:"Gross end-of-service gratuity",net:"Estimated net after entered debts",excess:"Debts exceeding gross",factor:"Entitlement factor",cap:"18-month cap applied",compare:"Compare: resignation or full entitlement?",share:"Share summary",copy:"Copy summary",png:"Download summary image",wa:"WhatsApp",invalid:"Enter valid values. No result is shown until inputs are corrected.",review:"This case needs legal/contract review, so we do not show a misleading estimate.",badge:"Preliminary non-binding estimate",divisor:"We use 26 as a calculation assumption attributed to a reported PAM administrative interpretation of Article 67; 26 is not explicitly stated in the law and we have not verified a published Cassation ruling establishing it.",table:"Resignation table (Article 53): under 3 years 0% · 3 to under 5: 50% · 5 to under 10: 66.67% · 10+: 100%.",excluded:"Do not enter state social/children allowances, voluntary one-off bonuses, or work-expense reimbursement.",copied:"Copied ✓",shareFail:"Sharing failed; copy the summary manually.",unknown:"Unknown-version shared link; the form is empty and blocked and nothing was calculated. Editing fields will not remove this protection; explicitly start a new calculation.",resetUnknown:"Start a new calculation with an empty form",manualCopy:"Copy the summary manually from here:",compareNA:"Resignation-versus-full comparison is not applicable to the selected reason, so it is not shown.",commissionCheck:"I have uncertain variable commissions — wage-composition review",divisorShort:"divisor assumption 26",breakTotal:"Wage components total",wageSynced:"Your entered wage is never replaced automatically. Review the components total and confirm it before it is used in the calculation.",confirmBreak:"Use the components total in the calculation",breakConfirmed:"The components total has been applied to the calculation.",breakPending:"The components total differs from your entered wage, so it has not been applied yet; the calculation still uses your entered wage.",date:"Calculation date",currency:"KWD",diff:"Difference",assump:"Assumptions",source:"Source: Kuwait Public Authority of Manpower – Labour Law, Articles 41, 47, 48, 51, 52, 53, 55, 62, 67 · Last reviewed: 2026-12-27"};
var mount=document.getElementById("kw-eos-app");if(!mount||!window.KuwaitEOS)return;
mount.innerHTML='<style>.kweos input,.kweos select{min-height:48px;width:100%}.kweos .row{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:640px){.kweos .row{grid-template-columns:1fr}}.kweos button{min-height:48px;padding:12px 24px;border-radius:999px}.kweos button:disabled{opacity:.45}.kweos .actions{display:flex;flex-wrap:wrap;gap:10px}.kweos .actions button,.kweos .actions a{flex:1 1 150px;min-width:0;text-align:center;box-sizing:border-box;overflow-wrap:anywhere}.kweos .actions a{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 18px;border-radius:999px;border:1px solid currentColor;text-decoration:none}.kweos input[aria-invalid="true"]{outline:2px solid #c0392b;outline-offset:1px;background-image:none!important}.kweos label:has(>input[aria-invalid="true"])::after,.kweos label:has(>input[aria-invalid="true"])::before{content:""!important;display:none!important}.kweos input:invalid{background-image:none!important}.kweos .badge{display:inline-block;background:#D8FF3E;color:#17141F;font-weight:800;border-radius:999px;padding:4px 14px}</style>'
+'<section class="card kweos"><span class="badge">'+T.badge+'</span><p>'+T.scope+'</p><p>'+T.divisor+'</p>'
+'<label>'+T.wage+'<input id="kwe-wage" type="number" inputmode="decimal" step="any" value="800"></label><p class="hint">'+T.wageHelp+' '+T.excluded+'</p>'
+'<details id="kwe-break"><summary>'+T.breakdown+'</summary>'
+["basic","allow","periodic","cash","variable"].map(function(k){return '<label>'+T[k]+'<input id="kwe-'+k+'" type="number" inputmode="decimal" step="any" value="0"></label>'}).join("")
+'<p>'+T.breakTotal+': <b id="kwe-break-total">—</b></p><div id="kwe-break-confirm-box" hidden><p class="hint" id="kwe-break-pending"></p><button type="button" id="kwe-confirm-break">'+T.confirmBreak+'</button></div>'+'<p class="hint" id="kwe-wage-synced">'+T.wageSynced+'</p><p class="hint">'+T.commissionHelp+'</p><label><input id="kwe-commission-review" type="checkbox" style="width:auto;min-height:auto"> '+T.commissionCheck+'</label></details>'
+'<div class="row"><label>'+T.years+'<input id="kwe-years" type="number" step="1" value="8"></label><label>'+T.months+'<input id="kwe-months" type="number" step="1" min="0" max="11" value="0"></label></div><p class="hint">'+T.durationHelp+'</p>'
+'<label>'+T.reason+'<select id="kwe-reason"><option value="full">'+T.full+'</option><option value="resign">'+T.resign+'</option><option value="fixed_expiry">'+T.expiry+'</option><option value="art48">'+T.art48+'</option><option value="art41b">'+T.art41b+'</option><option value="fixed_early">'+T.fixedEarly+'</option><option value="art41a">'+T.art41a+'</option><option value="out_scope">'+T.outScope+'</option></select></label><p>'+T.table+'</p>'
+'<label>'+T.debts+'<input id="kwe-debts" type="number" inputmode="decimal" step="any" value=""></label><p class="hint">'+T.debtHelp+'</p>'
+'<div aria-live="polite"><h2>'+T.result+'</h2><p id="kwe-msg"></p><p>'+T.gross+': <b id="kwe-gross">—</b></p><p>'+T.debts+': <b id="kwe-debtout">—</b></p><p>'+T.net+': <b id="kwe-net">—</b></p><p id="kwe-excess"></p><p id="kwe-meta"></p></div>'
+'<div id="kwe-unknown-box" hidden><p id="kwe-unknown-msg"></p><button type="button" id="kwe-reset-unknown">'+T.resetUnknown+'</button></div>'
+'<h2>'+T.compare+'</h2><p id="kwe-compare-na"></p><p id="kwe-assump"></p><p>'+T.resign+': <b id="kwe-cmp-resign">—</b></p><p>'+T.full+': <b id="kwe-cmp-full">—</b></p><p id="kwe-diff"></p>'
+'<div class="actions"><button type="button" id="kwe-share">'+T.share+'</button> <button type="button" id="kwe-copy">'+T.copy+'</button> <button type="button" id="kwe-png">'+T.png+'</button> <a id="kwe-wa" target="_blank" rel="noopener">'+T.wa+'</a></div>'
+'<div id="kwe-manual-box" hidden><label>'+T.manualCopy+'<textarea id="kwe-manual" readonly rows="8" style="width:100%"></textarea></label></div>'
+'<p class="hint">'+T.source+'</p></section>';
var $=function(id){return document.getElementById(id)};var breakConfirmed=false,breakPending=false;
function fmt(v){return v.toLocaleString(ar?"ar-KW-u-nu-latn":"en-US",{minimumFractionDigits:2,maximumFractionDigits:2})+" "+T.currency}
function duration(y,m){if(!ar)return y+"y "+m+"m";function yrs(n){return n===0?"":n===1?"سنة واحدة":n===2?"سنتان":n<=10?n+" سنوات":n+" سنة"}function mos(n){return n===0?"":n===1?"شهر واحد":n===2?"شهران":n<=10?n+" أشهر":n+" شهرًا"}var a=yrs(y),b=mos(m);return a&&b?a+" و"+b:(a||b||"أقل من شهر")}
function assumpLine(s){return T.assump+": "+fmt(s.res.wage)+" · "+duration(s.res.years,s.res.months)+" · "+T.divisorShort}
function componentSum(){return window.KuwaitEOS.breakdownTotal({basic:$("kwe-basic").value,allowances:$("kwe-allow").value,periodic:$("kwe-periodic").value,cashBenefits:$("kwe-cash").value,variableAvg:$("kwe-variable").value})}
function syncWageFromBreakdown(){if(!$("kwe-break").open)return;var sum=componentSum(),total=Number($("kwe-wage").value);$("kwe-break-total").textContent=Number.isFinite(sum)?fmt(sum):"—";if(breakConfirmed&&Number.isFinite(sum))$("kwe-wage").value=sum.toFixed(2);var box=$("kwe-break-confirm-box");if(box){box.hidden=!breakPending;$("kwe-break-pending").textContent=breakPending?T.breakPending+" "+(ar?"الأجر المُدخل ":"Entered wage ")+fmt(total)+(ar?"، مجموع المكونات ":"; components total ")+fmt(sum)+".":"";var ws=$("kwe-wage-synced");if(ws)ws.textContent=breakConfirmed?T.breakConfirmed:T.wageSynced}}
function input(){
 var mode=($("kwe-break").open&&breakConfirmed&&!breakPending)?"breakdown":"total";
 return{wageMode:mode,totalWage:$("kwe-wage").value,components:{basic:$("kwe-basic").value,allowances:$("kwe-allow").value,periodic:$("kwe-periodic").value,cashBenefits:$("kwe-cash").value,variableAvg:$("kwe-variable").value},years:$("kwe-years").value,months:$("kwe-months").value,reason:$("kwe-reason").value,debts:$("kwe-debts").value,commissionReview:$("kwe-commission-review").checked};
}
function apply(inp){
 if(inp.wageMode==="breakdown"){breakConfirmed=true;breakPending=false;$("kwe-break").open=true;$("kwe-basic").value=inp.components.basic;$("kwe-allow").value=inp.components.allowances;$("kwe-periodic").value=inp.components.periodic;$("kwe-cash").value=inp.components.cashBenefits;$("kwe-variable").value=inp.components.variableAvg}
 else $("kwe-wage").value=inp.totalWage;if(inp.wageMode==="breakdown")syncWageFromBreakdown();
 $("kwe-years").value=inp.years;$("kwe-months").value=inp.months;$("kwe-reason").value=inp.reason;$("kwe-debts").value=inp.debts||"";$("kwe-commission-review").checked=!!inp.commissionReview;if(inp.commissionReview)$("kwe-break").open=true;
}
var decoded=window.KuwaitEOS.decodeInputs(location.search),unknown=false;
function clearForm(){["kwe-wage","kwe-basic","kwe-allow","kwe-periodic","kwe-cash","kwe-variable","kwe-years","kwe-months","kwe-debts"].forEach(function(id){$(id).value=""});$("kwe-reason").value="full";$("kwe-commission-review").checked=false;$("kwe-break").open=false;breakConfirmed=false;breakPending=false}
function clearPersisted(){try{[localStorage,sessionStorage].forEach(function(st){var keys=[];for(var i=0;i<st.length;i++){var k=st.key(i);if(k&&/kuwait|kwe-|eos/i.test(k))keys.push(k)}keys.forEach(function(k){st.removeItem(k)})})}catch(e){}}
function enforceUnknown(){if(!unknown)return;clearPersisted();clearForm();mount.querySelectorAll("input,select,textarea").forEach(function(el){el.disabled=true});var r=$("kwe-reset-unknown");if(r)r.disabled=false}
if(decoded&&decoded.unknownVersion){unknown=true;enforceUnknown();document.addEventListener("DOMContentLoaded",enforceUnknown);setTimeout(enforceUnknown,0);setTimeout(enforceUnknown,300);var unknownTimer=setInterval(function(){if(unknown)enforceUnknown();else clearInterval(unknownTimer)},250)}else if(decoded)apply(decoded);
function snapshot(){
 var inp=input(),res=window.KuwaitEOS.calculateKuwaitEOS(inp);
 var cmpResign=window.KuwaitEOS.calculateKuwaitEOS(Object.assign({},inp,{reason:"resign"}));
 var cmpFull=window.KuwaitEOS.calculateKuwaitEOS(Object.assign({},inp,{reason:"full"}));
 return{inp:inp,res:res,cmpResign:cmpResign,cmpFull:cmpFull,compareApplicable:window.KuwaitEOS.isComparisonApplicable(inp.reason)&&!inp.commissionReview,date:new Date().toISOString().slice(0,10),url:location.origin+location.pathname+"?"+window.KuwaitEOS.encodeInputs(inp)};
}
function text(s){
 var lines=[T.badge,T.date+": "+s.date,assumpLine(s)];
 if(s.compareApplicable)lines.push(T.compare,T.resign+": "+fmt(s.cmpResign.gross)+" ("+(ar?"\u2066":"")+(s.cmpResign.factor*100).toFixed(2)+"%"+(ar?"\u2069":"")+")",T.full+": "+fmt(s.cmpFull.gross));
 lines.push(T.gross+": "+fmt(s.res.gross),T.debts+": "+fmt(s.res.debts),T.net+": "+fmt(s.res.net));
 if(s.res.debtExcess>0)lines.push(T.excess+": "+fmt(s.res.debtExcess));
 lines.push(T.divisor,T.source,s.url);return lines.join("\n");
}
function render(){
 if(unknown)enforceUnknown();syncWageFromBreakdown();var s=snapshot(),ok=s.res.ok&&!unknown,cmpOk=ok&&s.compareApplicable&&s.cmpResign.ok&&s.cmpFull.ok;
 $("kwe-msg").textContent=unknown?T.unknown:(s.res.review?T.review:(ok?"":T.invalid));
 $("kwe-gross").textContent=ok?fmt(s.res.gross):"—";
 $("kwe-debtout").textContent=ok?fmt(s.res.debts):"—";
 $("kwe-net").textContent=ok?fmt(s.res.net):"—";
 $("kwe-excess").textContent=ok&&s.res.debtExcess>0?T.excess+": "+fmt(s.res.debtExcess):"";
 $("kwe-meta").textContent=ok?T.factor+": "+(ar?"\u2066":"")+(s.res.factor*100).toFixed(2)+"%"+(ar?"\u2069":"")+(s.res.capApplied?" · "+T.cap:"")+" · "+T.divisorShort:"";
 $("kwe-unknown-box").hidden=!unknown;$("kwe-unknown-msg").textContent=unknown?T.unknown:"";
 $("kwe-compare-na").textContent=ok&&!s.compareApplicable?T.compareNA:"";
 $("kwe-assump").textContent=cmpOk?assumpLine(s):"";
 $("kwe-cmp-resign").textContent=cmpOk?fmt(s.cmpResign.gross):"—";
 $("kwe-cmp-full").textContent=cmpOk?fmt(s.cmpFull.gross):"—";
 $("kwe-diff").textContent=cmpOk?T.diff+": "+fmt(s.cmpFull.gross-s.cmpResign.gross):"";
 ["kwe-share","kwe-copy","kwe-png"].forEach(function(id){$(id).disabled=!ok});
 $("kwe-wa").href=ok?"https://wa.me/?text="+encodeURIComponent(text(s)):"#";
 $("kwe-wa").style.pointerEvents=ok?"":"none";$("kwe-wa").style.opacity=ok?"":"0.45";
 var errs=(s.res&&s.res.errors)||[];var fieldMap={wage:"kwe-wage",wageMismatch:"kwe-wage",basic:"kwe-basic",allowances:"kwe-allow",periodic:"kwe-periodic",cashBenefits:"kwe-cash",variableAvg:"kwe-variable",years:"kwe-years",months:"kwe-months",debts:"kwe-debts",reason:"kwe-reason"};
 mount.querySelectorAll("input,select").forEach(function(el){el.removeAttribute("aria-invalid")});
 errs.forEach(function(e){var el=$(fieldMap[e]||"");if(el)el.setAttribute("aria-invalid","true")});
 if(s.res&&s.res.review)$("kwe-reason").setAttribute("aria-invalid","true");
 return s;
}
mount.addEventListener("input",function(){render()});
mount.addEventListener("change",function(){render()});
$("kwe-break").addEventListener("toggle",function(){if(this.open&&!unknown){var sum=componentSum(),total=Number($("kwe-wage").value);if((!Number.isFinite(sum)||sum===0)&&Number.isFinite(total)&&total>0){$("kwe-basic").value=total;breakConfirmed=true;breakPending=false}else if(Number.isFinite(sum)&&Number.isFinite(total)&&Math.abs(sum-total)<0.005){breakConfirmed=true;breakPending=false}else{breakConfirmed=false;breakPending=true}syncWageFromBreakdown()}render()});
$("kwe-confirm-break").onclick=function(){var sum=componentSum();if(!Number.isFinite(sum))return;breakPending=false;breakConfirmed=true;$("kwe-wage").value=sum.toFixed(2);render()};
["kwe-basic","kwe-allow","kwe-periodic","kwe-cash","kwe-variable"].forEach(function(id){$(id).addEventListener("input",function(){if($("kwe-break").open){var sum=componentSum(),total=Number($("kwe-wage").value);if(Number.isFinite(sum)&&Number.isFinite(total)&&Math.abs(sum-total)<0.005){breakPending=false;breakConfirmed=true}else{breakPending=true;breakConfirmed=false}}})});
$("kwe-reset-unknown").onclick=function(){unknown=false;mount.querySelectorAll("input,select,textarea").forEach(function(el){el.disabled=false});clearForm();render()};
function manualFallback(s){$("kwe-msg").textContent=T.shareFail;var box=$("kwe-manual-box"),ta=$("kwe-manual");box.hidden=false;ta.value=text(s);ta.focus();ta.select()}
$("kwe-copy").onclick=function(){var s=render();if(!s.res.ok||unknown)return;var b=this;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text(s)).then(function(){b.textContent=T.copied;$("kwe-manual-box").hidden=true}).catch(function(){manualFallback(s)});else manualFallback(s)};
$("kwe-share").onclick=function(){var s=render();if(!s.res.ok||unknown)return;if(navigator.share)navigator.share({title:document.title,text:text(s),url:s.url}).catch(function(){manualFallback(s)});else if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text(s)).then(function(){$("kwe-msg").textContent=T.copied}).catch(function(){manualFallback(s)});else manualFallback(s)};
$("kwe-png").onclick=function(){var s=render();if(!s.res.ok||unknown)return;try{
var W=1080,PAD=70,MAXW=W-PAD*2,cv=document.createElement("canvas"),x=cv.getContext("2d");
var blocks=[];
function block(txt,font,lh,gap,bold){blocks.push({txt:String(txt),font:font,lh:lh,gap:gap||18})}
block(T.badge,"800 32px sans-serif",42,34);
block(document.title.split("|")[0].trim(),"800 46px sans-serif",58,10);
block(T.date+": "+s.date,"30px sans-serif",40,6);
block(fmt(s.res.wage)+" · "+duration(s.res.years,s.res.months)+" · "+T.divisorShort,"30px sans-serif",40,34);
if(s.compareApplicable){block(T.resign,"700 34px sans-serif",44,2);block(fmt(s.cmpResign.gross),"800 58px sans-serif",70,18);block(T.full,"700 34px sans-serif",44,2);block(fmt(s.cmpFull.gross),"800 58px sans-serif",70,30)}
block(T.gross+": "+fmt(s.res.gross),"700 34px sans-serif",46,8);
block(T.debts+": "+fmt(s.res.debts),"700 34px sans-serif",46,8);
block(T.net+": "+fmt(s.res.net),"700 34px sans-serif",46,8);
if(s.res.debtExcess>0)block(T.excess+": "+fmt(s.res.debtExcess),"700 34px sans-serif",46,8);
block(T.divisor,"24px sans-serif",34,10);
block(T.source,"24px sans-serif",34,10);
block(s.url,"22px sans-serif",30,0);
var laid=[],height=60;
blocks.forEach(function(b){x.font=b.font;var lines=window.KuwaitEOS.wrapText(b.txt,MAXW,function(t){return x.measureText(t).width});laid.push({b:b,lines:lines});height+=lines.length*b.lh+b.gap});
cv.width=W;cv.height=Math.max(900,height+50);x=cv.getContext("2d");
x.fillStyle="#17141F";x.fillRect(0,0,cv.width,cv.height);x.direction=ar?"rtl":"ltr";x.textAlign="center";
var y=60;
laid.forEach(function(item,idx){var b=item.b;x.font=b.font;
 if(idx===0){var bw=Math.min(MAXW,x.measureText(b.txt).width+90);x.fillStyle="#D8FF3E";x.beginPath();x.roundRect((W-bw)/2,y-12,bw,64,32);x.fill();x.fillStyle="#17141F"}
 else x.fillStyle="#F7F7F2";
 item.lines.forEach(function(line){y+=b.lh;x.fillText(line,W/2,y-b.lh+Math.round(b.lh*0.78))});
 y+=b.gap});
var a=document.createElement("a");a.download="kuwait-end-of-service-summary.png";a.href=cv.toDataURL("image/png");a.click()}catch(e){manualFallback(s)}};
window.addEventListener("pageshow",function(){render()});
render();
})();
function fixSidebarLang(){var target=ar?"/tools/kuwait-end-of-service":"/ar/tools/kuwait-end-of-service";document.querySelectorAll("a").forEach(function(a){var t=(a.textContent||"").trim();if(ar&&t==="English"&&(a.getAttribute("href")==="/"||a.getAttribute("href")==="/ar"||a.getAttribute("href")==="/ar/")){a.setAttribute("href",target);a.setAttribute("hreflang","en");a.setAttribute("lang","en")}if(!ar&&(t==="العربية"||t==="Arabic")&&(a.getAttribute("href")==="/"||a.getAttribute("href")==="/ar"||a.getAttribute("href")==="/ar/")){a.setAttribute("href",target);a.setAttribute("hreflang","ar");a.setAttribute("lang","ar")}})}
fixSidebarLang();[300,1000,2500].forEach(function(ms){setTimeout(fixSidebarLang,ms)});if(window.MutationObserver){new MutationObserver(fixSidebarLang).observe(document.body,{childList:true,subtree:true})}
