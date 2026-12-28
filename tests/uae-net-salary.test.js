const fs=require('fs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const arU=fs.readFileSync('ar/tools/uae-end-of-service.html','utf8'),enU=fs.readFileSync('tools/uae-end-of-service.html','utf8');
const arN=fs.readFileSync('ar/tools/net-salary.html','utf8'),enN=fs.readFileSync('tools/net-salary.html','utf8');
const arB=fs.readFileSync('ar/tools/assets/calculators.js','utf8'),enB=fs.readFileSync('tools/assets/calculators-en.js','utf8');
for(const s of ['المادة 51','DIFC','ADGM','العمالة المساعدة','العمل الجزئي'])ok(arU.includes(s),'ar scope '+s);
for(const s of ['Article 51','UAE nationals','domestic workers','DIFC','ADGM','Part-time','14 days'])ok(enU.includes(s),'en scope '+s);
ok(!enU.includes('Types-of-leaves'),'en source fixed');ok(enU.includes('terminating-employment-contracts'),'en source');
ok(!arN.includes('9.75')&&!enN.includes('9.75'),'no 9.75 default/copy');
ok(arN.includes('value="0"')&&enN.includes('value="0"'),'zero default');
ok(arN.includes('ILOE')&&enN.includes('ILOE'),'ILOE both');ok(enN.includes('Deduction rate'),'label');ok(arN.includes('hreflang="en"'),'hreflang');
const uae=(basic,years)=>{const days=years<1?0:21*Math.min(years,5)+30*Math.max(years-5,0);return Math.min(basic/30*days,basic*24)};
ok(uae(8000,6)===36000,'uae example');ok(uae(8000,0.5)===0,'under year');ok(uae(8000,40)===192000,'cap');
ok(arB.includes('basic/30*days')&&enB.includes('basic/30*days'),'engine parity unchanged');
ok(arB.includes('Math.min(100,Math.max(0,money(v.deductionRate)))')&&enB.includes('Math.min(100,Math.max(0,money(v.deductionRate)))'),'rate clamp both');
const legacy=fs.readFileSync('ar-calcs.js','utf8'),legacyPage=fs.readFileSync('ar/end-of-service-calculator.html','utf8');
ok(legacy.includes('var daily = wage / 30')&&!legacy.includes('wage * 12 / 365'),'legacy AE daily /30');
for(const s of ['الأساسي ÷ 30','المادة 67','العامل الأجنبي بدوام كامل في القطاع الخاص','لمواطني الإمارات','للقطاع الحكومي','العمالة المساعدة','DIFC','ADGM','العمل الجزئي'])ok(legacyPage.includes(s),'legacy page '+s);
ok(arU.includes('المادة 67')&&enU.includes('Article 67'),'Art 67 basis both');
ok(!arU.includes('اصطلاح حسابي')&&!enU.includes('calculation convention'),'no mere-convention wording');
for(const s of ['راتب الاشتراك','الراتب الأساسي الشهري','16,000 درهم أو أقل','16,000 بالضبط ضمن الفئة الأولى','تجاوز الأساسي 16,000','المستثمر المالك','العمالة المساعدة','بعقد مؤقت','دون 18 عامًا','المستوفي شروط التقاعد','uaelegislation.gov.ae/en/legislations/1599/download'])ok(arN.includes(s),'ar ILOE '+s);
for(const s of ['subscription salary','monthly basic salary','AED 16,000 or less','exactly 16,000 is category 1','exceeds AED 16,000','investor who owns and works','domestic workers','temporary-contract workers','under-18s','meet retirement conditions','uaelegislation.gov.ae/en/legislations/1599/download'])ok(enN.includes(s),'en ILOE '+s);
const langFix=(html,attr,target,label)=>{const m=html.match(new RegExp('<script data-qt-'+attr+'-lang-fix="1">([\\s\\S]*?)</script>'));ok(m,label+' lang-fix script present');const s=m?m[1]:'';
ok(s.includes('var target="'+target+'"'),label+' lang-fix target '+target);
ok(s.includes('/^(EN\\s*)?English( Home)?$/'),label+' lang-fix matches header/footer/dock English labels');
ok(s.includes('href==="/"'),label+' lang-fix rewrites root href');
ok(s.includes('a.setAttribute("href",target)')&&s.includes('a.setAttribute("hreflang","en")')&&s.includes('a.setAttribute("lang","en")'),label+' lang-fix sets href/hreflang/lang');
ok(s.includes('new MutationObserver(fix)')&&s.includes('setTimeout(fix,500)')&&s.includes('setTimeout(fix,1500)'),label+' lang-fix reapplies after header injection');
ok(!s.includes('العربية'),label+' lang-fix leaves Arabic links alone');};
langFix(arU,'uae','/tools/uae-end-of-service','ar uae-eos');
langFix(arN,'net-salary','/tools/net-salary','ar net-salary');
ok(arU.includes('hreflang="en" href="https://quicktinyv2.vercel.app/tools/uae-end-of-service"'),'ar uae-eos hreflang en equivalent');
ok(arN.includes('hreflang="en" href="https://quicktinyv2.vercel.app/tools/net-salary"'),'ar net-salary hreflang en equivalent');

/* --- Preview QA regression tests, defect by defect --- */
const unify=fs.readFileSync('assets/qt-unify.js','utf8');
const loadValidator=bundle=>{const a=bundle.indexOf('function qtValidateTool'),b=bundle.indexOf('function qtValidationStyle');ok(a>=0&&b>a,'validator present');return new Function(bundle.slice(a,b)+';return qtValidateTool;')();};
const vAr=loadValidator(arB),vEn=loadValidator(enB);
// 1. Language toggle preserves the equivalent tool route (header + sidebar + footer)
for(const [b,lang] of [[arB,'en'],[enB,'ar']])ok(b.includes('link[rel="alternate"][hreflang="'+lang+'"]'),'header lang equivalent '+lang);
ok(!enB.includes('<a href="/tools" lang="ar">'),'en header Arabic no longer points at /tools');
ok(unify.includes('var langHref=altLang?new URL(altLang.href,location.origin).pathname'),'sidebar/footer lang equivalent');
ok(unify.includes('[langHref,"EN","English"]')&&unify.includes('[langHref,"ع","العربية"]'),'sidebar lang links use equivalent');
ok(arU.includes('hreflang="en" href="https://quicktinyv2.vercel.app/tools/uae-end-of-service"'),'ar uae alternate en');
ok(enU.includes('hreflang="ar" href="https://quicktinyv2.vercel.app/ar/tools/uae-end-of-service"'),'en uae alternate ar');
ok(enN.includes('hreflang="ar" href="https://quicktinyv2.vercel.app/ar/tools/net-salary"'),'en net alternate ar');
// 2+3. Invalid/incomplete/capped inputs are explicit, never success, never silently clamped
for(const [v,capMsg,underMsg] of [[vAr,'الحد الأقصى','غير مستحق'],[vEn,'Legal cap applied','Not eligible yet']]){
  let r=v('uae-end-of-service',{basic:'8000',years:'30'});
  ok(r.state==='warning'&&r.warnings.join(' ').includes(capMsg)&&r.warnings.join(' ').includes('192,000')&&r.warnings.join(' ').includes('228,000'),'cap 8000/30y explicit 228k->192k');
  r=v('uae-end-of-service',{basic:'8000',years:'0.5'});
  ok(r.state==='warning'&&!r.saveable&&r.warnings.join(' ').includes(underMsg)&&r.warnings.join(' ').includes('0 AED'),'under 1y ineligible beside result');
  ok(v('uae-end-of-service',{basic:'',years:'6'}).state==='invalid','cleared basic invalid');
  ok(v('uae-end-of-service',{basic:'-8000',years:'6'}).state==='invalid','negative basic invalid');
  ok(v('uae-end-of-service',{basic:'0',years:'6'}).state==='invalid','zero basic invalid');
  ok(v('uae-end-of-service',{basic:'8000',years:'6'}).state==='ok','valid uae ok');
  r=v('net-salary',{gross:'10000',allowances:'2500',deductionRate:'150',fixedDeductions:'0'});
  ok(r.state==='invalid'&&r.errors[0].msg.includes('150'),'net 150% invalid, entered value named not clamped');
  ok(v('net-salary',{gross:'',allowances:'0',deductionRate:'0',fixedDeductions:'0'}).state==='invalid','cleared gross invalid');
  ok(v('net-salary',{gross:'-1',allowances:'0',deductionRate:'0',fixedDeductions:'0'}).state==='invalid','negative gross invalid');
  ok(v('net-salary',{gross:'0',allowances:'0',deductionRate:'0',fixedDeductions:'0'}).state==='invalid','zero salary invalid');
  r=v('net-salary',{gross:'1000',allowances:'0',deductionRate:'0',fixedDeductions:'2000'});
  ok(r.state==='warning'&&!r.saveable,'deductions>gross negative net flagged');
  ok(v('net-salary',{gross:'10000',allowances:'2500',deductionRate:'0',fixedDeductions:'0'}).state==='ok','valid net 0% ok');
  ok(!JSON.stringify(v('net-salary',{gross:'',allowances:'',deductionRate:'150',fixedDeductions:''})).includes('✓'),'no success checkmark on invalid');
}
for(const b of [arB,enB]){
  ok(b.includes('qt-alert-error')&&b.includes('#7F1D1D')&&b.includes('font-size:1rem'),'readable validation alert, not small lime');
  ok(b.includes('aria-invalid'),'aria-invalid set');
  ok(b.includes('data-qt-state')||b.includes('dataset.qtState'),'result state exposed');
}
// 4. History: validate before saving, invalid/zero legacy dropped, valid legacy kept (filter present)
for(const b of [arB,enB]){
  ok(b.includes('form.dataset.qtSaveable!=="1"'),'history blocked when not saveable');
  ok(b.includes('qtValidateTool(slug,vals).saveable'),'history revalidates before save');
  ok(b.includes('slug==="uae-end-of-service"||slug==="net-salary"'),'legacy zero/invalid filter scoped');
}
// 5. AED currency on all outputs/inputs AR+EN
for(const h of [arN,enN,arU,enU])ok(h.includes('data-currency="AED"'),'AED currency attr');
ok(arN.includes('(AED')&&enN.includes('(AED)'),'AED input labels');
// 6. Sidebar single active + cookie necessary-only, no overlay padding
ok(unify.includes('var best=-1,bestLen=-1'),'sidebar single best-match active');
ok(unify.includes('["/ar/tools/guides","✎","الأدلة"]')&&unify.includes('["/tools","▦","All Tools"]'),'sidebar distinct tools/guides targets');
ok(unify.includes("'Necessary only'")&&unify.includes('الضرورية فقط'),'cookie necessary-only option');
ok(unify.includes("choose('necessary')")&&unify.includes("choose('1')"),'cookie choices stored distinctly');
ok(unify.includes('document.body.style.paddingBottom=(b.offsetHeight+32)'),'cookie reserves space, no overlay');

console.log('uae-net-salary: '+n+' passed');
