"use strict";
(function(){
var ar=document.documentElement.lang==="ar";
var T=ar?{scope:"للعمالة الشهرية في القطاع الخاص بالكويت فقط. لا تشمل العمالة اليومية/بالساعة/بالقطعة أو المنزلية أو الحكومية.",wage:"آخر أجر شهري شامل (د.ك)",wageHelp:"ليس الأساسي وحده بالضرورة: المادة 55 تشمل البدلات المنتظمة والمكافآت الدورية والمزايا النقدية. الحوافز المتغيرة نقدًا/عينًا تُعالج بالمادة 62 كمتوسط شهري لآخر 12 شهرًا.",breakdown:"تفصيل مكونات الأجر",basic:"الأساسي",allow:"بدلات منتظمة",periodic:"مكافآت/منح دورية ثابتة",cash:"مزايا نقدية منتظمة",variable:"متوسط الحوافز المتغيرة (مادة 62، آخر 12 شهرًا)",commission:"عمولات متغيرة غير مؤكدة؟",commissionHelp:"العمولات المتغيرة لا تُضاف تلقائيًا كأجر شهري مؤكد. اختر مراجعة العمولات لشرح دون رقم مضلل.",years:"سنوات الخدمة",months:"أشهر إضافية (0–11)",durationHelp:"الدقة على مستوى الشهر، تقدير وليس حسابًا يوميًا دقيقًا.",reason:"سبب انتهاء العلاقة",full:"استحقاق كامل (إنهاء من صاحب العمل / مادة 52)",resign:"استقالة من عقد غير محدد المدة (مادة 53)",expiry:"انتهاء عقد محدد المدة دون تجديد",art48:"ترك العمل لسبب بالمادة 48",art41b:"إنهاء بالمادة 41(ب)",fixedEarly:"خروج مبكر من عقد محدد المدة — مراجعة",art41a:"ادعاء حرمان بالمادة 41(أ) — مراجعة",outScope:"عامل يومي/بالساعة/بالقطعة/منزلي/حكومي — خارج النطاق",commissionReview:"عمولات متغيرة تحتاج مراجعة",debts:"ديون يدخلها المستخدم (اختياري، د.ك)",debtHelp:"لا تحدد الحاسبة ما إذا كان الدين قابلًا للخصم قانونًا. تظهر الإجمالية والديون والصافية منفصلة.",result:"النتيجة",gross:"مكافأة نهاية الخدمة الإجمالية",net:"الصافي التقديري بعد الديون المدخلة",excess:"ديون زائدة عن الإجمالية",factor:"نسبة الاستحقاق",cap:"طُبق حد 18 شهرًا",compare:"قارن: استقالة أم استحقاق كامل؟",share:"مشاركة الملخص",copy:"نسخ الملخص",png:"تنزيل صورة الملخص",wa:"واتساب",invalid:"أدخل قيمًا صحيحة. لا توجد نتيجة حتى تصحيح المدخلات.",review:"هذه الحالة تحتاج مراجعة قانونية/عقدية، لذلك لا نعرض رقمًا تقديريًا مضللًا.",badge:"تقدير أولي غير ملزم",divisor:"نستخدم 26 افتراضًا حسابيًا منسوبًا لتفسير إداري مُبلّغ عن الهيئة العامة للقوى العاملة للمادة 67؛ الرقم 26 غير منصوص عليه صراحة في القانون ولم نتحقق من حكم تمييز منشور يثبته.",table:"جدول الاستقالة (مادة 53): أقل من 3 سنوات 0% · 3 إلى أقل من 5: 50% · 5 إلى أقل من 10: 66.67% · 10+: 100%.",excluded:"لا تُدخل علاوات الدولة الاجتماعية/الأولاد، المكافآت التطوعية لمرة واحدة، أو تعويض مصاريف العمل.",copied:"تم النسخ ✓",shareFail:"تعذرت المشاركة، انسخ الملخص يدويًا.",unknown:"رابط مشاركة بإصدار غير معروف؛ النموذج فارغ ومحظور ولم يتم الحساب. عدّل الحقول لن يزيل الحظر؛ ابدأ حسابًا جديدًا صراحةً.",resetUnknown:"ابدأ حسابًا جديدًا بنموذج فارغ",manualCopy:"انسخ الملخص يدويًا من هنا:",compareNA:"المقارنة بين الاستقالة والاستحقاق الكامل لا تنطبق على سبب الانتهاء المختار، لذلك لا نعرضها.",commissionCheck:"عندي عمولات متغيرة غير مؤكدة — مراجعة تركيبة الأجر",date:"تاريخ الحساب",currency:"د.ك",diff:"الفرق",assump:"الافتراضات",source:"المصدر: الهيئة العامة للقوى العاملة – قانون العمل الكويتي، مواد 41، 47، 48، 51، 52، 53، 55، 62، 67 · آخر مراجعة: 2026-12-27"}
:{scope:"Monthly-paid private-sector employees in Kuwait only. Excludes daily/hourly/piece-rate, domestic and government workers.",wage:"Last total monthly wage (KWD)",wageHelp:"Not necessarily basic alone: Article 55 includes regular allowances, periodic bonuses and cash benefits. Variable cash/in-kind incentives are treated under Article 62 as a monthly average over the last 12 months.",breakdown:"Wage component breakdown",basic:"Basic",allow:"Regular allowances",periodic:"Fixed periodic bonuses/grants",cash:"Regular cash benefits",variable:"Variable incentive average (Article 62, last 12 months)",commission:"Uncertain variable commissions?",commissionHelp:"Variable commissions are not automatically confirmed monthly wage. Choose commission review for an explanation without a misleading number.",years:"Years of service",months:"Additional months (0–11)",durationHelp:"Month-level precision: an estimate, not an exact day-by-day service calculation.",reason:"Reason employment ended",full:"Full entitlement (employer termination / Article 52)",resign:"Resignation, indefinite contract (Article 53)",expiry:"Fixed-term expiry without renewal",art48:"Leaving for an Article 48 reason",art41b:"Termination under Article 41(b)",fixedEarly:"Early exit from fixed-term contract — review",art41a:"Alleged Article 41(a) forfeiture — review",outScope:"Daily/hourly/piece/domestic/government — out of scope",commissionReview:"Variable commissions need review",debts:"User-entered debts (optional, KWD)",debtHelp:"The calculator does not determine whether a debt is legally deductible. Gross, debts and net are shown separately.",result:"Result",gross:"Gross end-of-service gratuity",net:"Estimated net after entered debts",excess:"Debts exceeding gross",factor:"Entitlement factor",cap:"18-month cap applied",compare:"Compare: resignation or full entitlement?",share:"Share summary",copy:"Copy summary",png:"Download summary image",wa:"WhatsApp",invalid:"Enter valid values. No result is shown until inputs are corrected.",review:"This case needs legal/contract review, so we do not show a misleading estimate.",badge:"Preliminary non-binding estimate",divisor:"We use 26 as a calculation assumption attributed to a reported PAM administrative interpretation of Article 67; 26 is not explicitly stated in the law and we have not verified a published Cassation ruling establishing it.",table:"Resignation table (Article 53): under 3 years 0% · 3 to under 5: 50% · 5 to under 10: 66.67% · 10+: 100%.",excluded:"Do not enter state social/children allowances, voluntary one-off bonuses, or work-expense reimbursement.",copied:"Copied ✓",shareFail:"Sharing failed; copy the summary manually.",unknown:"Unknown-version shared link; the form is empty and blocked and nothing was calculated. Editing fields will not remove this protection; explicitly start a new calculation.",resetUnknown:"Start a new calculation with an empty form",manualCopy:"Copy the summary manually from here:",compareNA:"Resignation-versus-full comparison is not applicable to the selected reason, so it is not shown.",commissionCheck:"I have uncertain variable commissions — wage-composition review",date:"Calculation date",currency:"KWD",diff:"Difference",assump:"Assumptions",source:"Source: Kuwait Public Authority of Manpower – Labour Law, Articles 41, 47, 48, 51, 52, 53, 55, 62, 67 · Last reviewed: 2026-12-27"};
var mount=document.getElementById("kw-eos-app");if(!mount||!window.KuwaitEOS)return;
mount.innerHTML='<style>.kweos input,.kweos select{min-height:48px;width:100%}.kweos .row{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:640px){.kweos .row{grid-template-columns:1fr}}.kweos button{min-height:48px;padding:12px 24px;border-radius:999px}.kweos button:disabled{opacity:.45}.kweos .badge{display:inline-block;background:#D8FF3E;color:#17141F;font-weight:800;border-radius:999px;padding:4px 14px}</style>'
+'<section class="card kweos"><span class="badge">'+T.badge+'</span><p>'+T.scope+'</p><p>'+T.divisor+'</p>'
+'<label>'+T.wage+'<input id="kwe-wage" type="number" inputmode="decimal" step="any" value="800"></label><p class="hint">'+T.wageHelp+' '+T.excluded+'</p>'
+'<details id="kwe-break"><summary>'+T.breakdown+'</summary>'
+["basic","allow","periodic","cash","variable"].map(function(k){return '<label>'+T[k]+'<input id="kwe-'+k+'" type="number" inputmode="decimal" step="any" value="0"></label>'}).join("")
+'<p class="hint">'+T.commissionHelp+'</p><label><input id="kwe-commission-review" type="checkbox" style="width:auto;min-height:auto"> '+T.commissionCheck+'</label></details>'
+'<div class="row"><label>'+T.years+'<input id="kwe-years" type="number" step="1" value="8"></label><label>'+T.months+'<input id="kwe-months" type="number" step="1" min="0" max="11" value="0"></label></div><p class="hint">'+T.durationHelp+'</p>'
+'<label>'+T.reason+'<select id="kwe-reason"><option value="full">'+T.full+'</option><option value="resign">'+T.resign+'</option><option value="fixed_expiry">'+T.expiry+'</option><option value="art48">'+T.art48+'</option><option value="art41b">'+T.art41b+'</option><option value="fixed_early">'+T.fixedEarly+'</option><option value="art41a">'+T.art41a+'</option><option value="out_scope">'+T.outScope+'</option></select></label><p>'+T.table+'</p>'
+'<label>'+T.debts+'<input id="kwe-debts" type="number" inputmode="decimal" step="any" value=""></label><p class="hint">'+T.debtHelp+'</p>'
+'<div aria-live="polite"><h2>'+T.result+'</h2><p id="kwe-msg"></p><p>'+T.gross+': <b id="kwe-gross">—</b></p><p>'+T.debts+': <b id="kwe-debtout">—</b></p><p>'+T.net+': <b id="kwe-net">—</b></p><p id="kwe-excess"></p><p id="kwe-meta"></p></div>'
+'<div id="kwe-unknown-box" hidden><p id="kwe-unknown-msg"></p><button type="button" id="kwe-reset-unknown">'+T.resetUnknown+'</button></div>'
+'<h2>'+T.compare+'</h2><p id="kwe-compare-na"></p><p id="kwe-assump"></p><p>'+T.resign+': <b id="kwe-cmp-resign">—</b></p><p>'+T.full+': <b id="kwe-cmp-full">—</b></p><p id="kwe-diff"></p>'
+'<div><button type="button" id="kwe-share">'+T.share+'</button> <button type="button" id="kwe-copy">'+T.copy+'</button> <button type="button" id="kwe-png">'+T.png+'</button> <a id="kwe-wa" target="_blank" rel="noopener">'+T.wa+'</a></div>'
+'<div id="kwe-manual-box" hidden><label>'+T.manualCopy+'<textarea id="kwe-manual" readonly rows="8" style="width:100%"></textarea></label></div>'
+'<p class="hint">'+T.source+'</p></section>';
var $=function(id){return document.getElementById(id)};
function fmt(v){return v.toLocaleString(ar?"ar-KW":"en-US",{minimumFractionDigits:2,maximumFractionDigits:2})+" "+T.currency}
function input(){
 var mode=$("kwe-break").open?"breakdown":"total";
 return{wageMode:mode,totalWage:$("kwe-wage").value,components:{basic:$("kwe-basic").value,allowances:$("kwe-allow").value,periodic:$("kwe-periodic").value,cashBenefits:$("kwe-cash").value,variableAvg:$("kwe-variable").value},years:$("kwe-years").value,months:$("kwe-months").value,reason:$("kwe-reason").value,debts:$("kwe-debts").value,commissionReview:$("kwe-commission-review").checked};
}
function apply(inp){
 if(inp.wageMode==="breakdown"){$("kwe-break").open=true;$("kwe-basic").value=inp.components.basic;$("kwe-allow").value=inp.components.allowances;$("kwe-periodic").value=inp.components.periodic;$("kwe-cash").value=inp.components.cashBenefits;$("kwe-variable").value=inp.components.variableAvg}
 else $("kwe-wage").value=inp.totalWage;
 $("kwe-years").value=inp.years;$("kwe-months").value=inp.months;$("kwe-reason").value=inp.reason;$("kwe-debts").value=inp.debts||"";$("kwe-commission-review").checked=!!inp.commissionReview;if(inp.commissionReview)$("kwe-break").open=true;
}
var decoded=window.KuwaitEOS.decodeInputs(location.search),unknown=false;
function clearForm(){["kwe-wage","kwe-basic","kwe-allow","kwe-periodic","kwe-cash","kwe-variable","kwe-years","kwe-months","kwe-debts"].forEach(function(id){$(id).value=""});$("kwe-reason").value="full";$("kwe-commission-review").checked=false;$("kwe-break").open=false}
if(decoded&&decoded.unknownVersion){unknown=true;clearForm()}else if(decoded)apply(decoded);
function snapshot(){
 var inp=input(),res=window.KuwaitEOS.calculateKuwaitEOS(inp);
 var cmpResign=window.KuwaitEOS.calculateKuwaitEOS(Object.assign({},inp,{reason:"resign"}));
 var cmpFull=window.KuwaitEOS.calculateKuwaitEOS(Object.assign({},inp,{reason:"full"}));
 return{inp:inp,res:res,cmpResign:cmpResign,cmpFull:cmpFull,compareApplicable:window.KuwaitEOS.isComparisonApplicable(inp.reason)&&!inp.commissionReview,date:new Date().toISOString().slice(0,10),url:location.origin+location.pathname+"?"+window.KuwaitEOS.encodeInputs(inp)};
}
function text(s){
 var lines=[T.badge,T.date+": "+s.date,T.assump+": "+fmt(s.res.wage)+" · "+s.res.years+"y "+s.res.months+"m · divisor assumption 26"];
 if(s.compareApplicable)lines.push(T.compare,T.resign+": "+fmt(s.cmpResign.gross)+" ("+(s.cmpResign.factor*100).toFixed(2)+"%)",T.full+": "+fmt(s.cmpFull.gross));
 lines.push(T.gross+": "+fmt(s.res.gross),T.debts+": "+fmt(s.res.debts),T.net+": "+fmt(s.res.net));
 if(s.res.debtExcess>0)lines.push(T.excess+": "+fmt(s.res.debtExcess));
 lines.push(T.divisor,T.source,s.url);return lines.join("\n");
}
function render(){
 var s=snapshot(),ok=s.res.ok&&!unknown,cmpOk=ok&&s.compareApplicable&&s.cmpResign.ok&&s.cmpFull.ok;
 $("kwe-msg").textContent=unknown?T.unknown:(s.res.review?T.review:(ok?"":T.invalid));
 $("kwe-gross").textContent=ok?fmt(s.res.gross):"—";
 $("kwe-debtout").textContent=ok?fmt(s.res.debts):"—";
 $("kwe-net").textContent=ok?fmt(s.res.net):"—";
 $("kwe-excess").textContent=ok&&s.res.debtExcess>0?T.excess+": "+fmt(s.res.debtExcess):"";
 $("kwe-meta").textContent=ok?T.factor+": "+(s.res.factor*100).toFixed(2)+"%"+(s.res.capApplied?" · "+T.cap:"")+" · divisor assumption 26":"";
 $("kwe-unknown-box").hidden=!unknown;$("kwe-unknown-msg").textContent=unknown?T.unknown:"";
 $("kwe-compare-na").textContent=ok&&!s.compareApplicable?T.compareNA:"";
 $("kwe-assump").textContent=cmpOk?T.assump+": "+fmt(s.res.wage)+" · "+s.res.years+"y "+s.res.months+"m · divisor assumption 26":"";
 $("kwe-cmp-resign").textContent=cmpOk?fmt(s.cmpResign.gross):"—";
 $("kwe-cmp-full").textContent=cmpOk?fmt(s.cmpFull.gross):"—";
 $("kwe-diff").textContent=cmpOk?T.diff+": "+fmt(s.cmpFull.gross-s.cmpResign.gross):"";
 ["kwe-share","kwe-copy","kwe-png"].forEach(function(id){$(id).disabled=!ok});
 $("kwe-wa").href=ok?"https://wa.me/?text="+encodeURIComponent(text(s)):"#";
 $("kwe-wa").style.pointerEvents=ok?"":"none";$("kwe-wa").style.opacity=ok?"":"0.45";
 return s;
}
mount.addEventListener("input",function(){render()});
mount.addEventListener("change",function(){render()});
$("kwe-reset-unknown").onclick=function(){unknown=false;clearForm();render()};
function manualFallback(s){$("kwe-msg").textContent=T.shareFail;var box=$("kwe-manual-box"),ta=$("kwe-manual");box.hidden=false;ta.value=text(s);ta.focus();ta.select()}
$("kwe-copy").onclick=function(){var s=render();if(!s.res.ok||unknown)return;var b=this;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text(s)).then(function(){b.textContent=T.copied;$("kwe-manual-box").hidden=true}).catch(function(){manualFallback(s)});else manualFallback(s)};
$("kwe-share").onclick=function(){var s=render();if(!s.res.ok||unknown)return;if(navigator.share)navigator.share({title:document.title,text:text(s),url:s.url}).catch(function(){manualFallback(s)});else if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text(s)).then(function(){$("kwe-msg").textContent=T.copied}).catch(function(){manualFallback(s)});else manualFallback(s)};
$("kwe-png").onclick=function(){var s=render();if(!s.res.ok||unknown)return;try{var cv=document.createElement("canvas");cv.width=1080;cv.height=1350;var x=cv.getContext("2d");x.fillStyle="#17141F";x.fillRect(0,0,1080,1350);x.direction=ar?"rtl":"ltr";x.textAlign="center";x.fillStyle="#D8FF3E";x.beginPath();x.roundRect(240,50,600,76,38);x.fill();x.fillStyle="#17141F";x.font="800 32px sans-serif";x.fillText(T.badge,540,100);x.fillStyle="#F7F7F2";x.font="800 46px sans-serif";x.fillText(document.title.split("|")[0].trim(),540,195);x.font="30px sans-serif";x.fillText(T.date+": "+s.date,540,245);x.fillText(fmt(s.res.wage)+" · "+s.res.years+"y "+s.res.months+"m · divisor assumption 26",540,295);var y=380;
function line(label,val,big){x.font=big?"800 64px sans-serif":"700 34px sans-serif";x.fillText(label+": "+val,540,y);y+=big?95:58}
if(s.compareApplicable){line(T.resign,fmt(s.cmpResign.gross),true);line(T.full,fmt(s.cmpFull.gross),true)}
line(T.gross,fmt(s.res.gross),false);line(T.debts,fmt(s.res.debts),false);line(T.net,fmt(s.res.net),false);
if(s.res.debtExcess>0)line(T.excess,fmt(s.res.debtExcess),false);
function wrap(txt,maxW,yy,lh){var words=String(txt).split(" "),cur="";words.forEach(function(w){var t=cur?cur+" "+w:w;if(x.measureText(t).width>maxW&&cur){x.fillText(cur,540,yy);yy+=lh;cur=w}else cur=t});if(cur){x.fillText(cur,540,yy);yy+=lh}return yy}
x.font="24px sans-serif";y=Math.max(y+20,980);y=wrap(T.divisor,940,y,34);y=wrap(T.source,940,y+6,34);x.font="22px sans-serif";wrap(s.url,940,y+10,30);
var a=document.createElement("a");a.download="kuwait-end-of-service-summary.png";a.href=cv.toDataURL("image/png");a.click()}catch(e){manualFallback(s)}};
render();
})();
