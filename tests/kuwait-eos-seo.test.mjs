import fs from 'node:fs'; import assert from 'node:assert';
const ar=fs.readFileSync('ar/tools/kuwait-end-of-service.html','utf8');
const en=fs.readFileSync('tools/kuwait-end-of-service.html','utf8');
const sm=fs.readFileSync('sitemap.xml','utf8');
let n=0; const ok=(c,m)=>{assert(c,m);n++};
for(const s of ['عند الاستقالة والإنهاء','3 سنوات إلى أقل من 5 سنوات','5 سنوات إلى أقل من 10 سنوات','10 سنوات فأكثر','4,707.69','3,138.46','3,942.31','المادة 51','المادة 53','المادة 67','لا نصًا قانونيًا صريحًا','تقدير أولي غير ملزم','2026-12-29','/ar/tools/uae-end-of-service','/ar/tools/annual-leave-payout','/ar/tools/notice-period-last-day','/ar/tools/net-salary','https://Manpower.gov.kw/LaborLaw.aspx']) ok(ar.includes(s),'AR missing '+s);
for(const s of ['Resignation vs Termination','3 to under 5 years','5 to under 10 years','10 years or more','4,707.69','3,138.46','3,942.31','Article 51','Article 53','Article 67','not explicit statutory text','non-binding','2026-12-29','/tools/uae-end-of-service','/tools/net-salary']) ok(en.includes(s),'EN missing '+s);
// FAQ schema visible parity AR
const schemas=[...ar.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m=>JSON.parse(m[1]));
const faq=schemas.find(x=>x['@type']==='FAQPage'); ok(faq.mainEntity.length===7,'faq count');
for(const q of faq.mainEntity){ok(ar.includes(q.name),'visible q '+q.name); ok(ar.includes(q.acceptedAnswer.text),'visible a '+q.name)}
// formula regression examples independent
const calc=(w,y,d=26)=>Math.min(w/d*15*Math.min(y,5)+w*Math.max(y-5,0),18*w);
ok(calc(500,10).toFixed(2)==='3942.31','500x10'); ok(calc(800,8).toFixed(2)==='4707.69','800x8'); ok((calc(800,8)*2/3).toFixed(2)==='3138.46','resign8');
ok((sm.match(/kuwait-end-of-service<\/loc>[\s\S]*?<lastmod>2026-12-29<\/lastmod>/g)||[]).length===2,'sitemap lastmod');
console.log(`kuwait-eos-seo: ${n} assertions passed`);
// EN comparison card parity + sidebar language preservation (PR166 bounded fix)
for(const s of ['id="qtcmp-title"','Compare: resignation or termination?','id="qtcmp-resign"','id="qtcmp-full"','id="qtcmp-diff"','id="qtcmp-share"','id="qtcmp-wa"','id="qtcmp-copy"','id="qtcmp-png"','Non-binding preliminary estimate']) ok(en.includes(s),'EN cmp missing '+s);
ok(ar.includes('id="qtcmp-title"'),'AR cmp exists');
ok(en.includes('var target="/ar/tools/kuwait-end-of-service"'),'EN sidebar lang target');
ok(ar.includes('var target="/tools/kuwait-end-of-service"'),'AR sidebar lang target');
console.log(`kuwait-eos-seo parity: ${n} assertions passed`);
