import fs from 'node:fs'; import assert from 'node:assert';
const en=fs.readFileSync('tools/kuwait-end-of-service.html','utf8');
const ar=fs.readFileSync('ar/tools/kuwait-end-of-service.html','utf8');
let n=0; const ok=(c,m)=>{assert(c,m);n++};
const count=(s,re)=>(s.match(re)||[]).length;
// No-JS: strip scripts, prefilled example must still show correct values
const strip=s=>s.replace(/<script[\s\S]*?<\/script>/g,'');
for(const [name,s,resign,full] of [['EN',strip(en),'KWD 3,138.46','KWD 4,707.69'],['AR',strip(ar),'3,138.46 د.ك','4,707.69 د.ك']]){
  ok(s.includes(`id="qtcmp-resign">${resign}<`),name+' static resignation');
  ok(s.includes(`id="qtcmp-full">${full}<`),name+' static full');
  ok(!s.includes('id="qtcmp-resign">—<')&&!s.includes('id="qtcmp-full">—<'),name+' no blank compare');
  ok(count(s,/data-result-rows><div class="row">/g)===1,name+' static result rows');
  ok(s.includes('value="800"')&&s.includes('value="8"')&&s.includes('value="26"'),name+' prefilled inputs');
}
// Values independently recomputed
const full=Math.min(800/26*(15*5+26*3),800*18);
ok(full.toFixed(2)==='4707.69','full value'); ok((full*2/3).toFixed(2)==='3138.46','resignation value');
// Parity: same ids, one related + one FAQ section each
for(const id of ['qtcmp-assump','qtcmp-resign','qtcmp-full','qtcmp-diff','qteos-panel']){
  ok(count(en,new RegExp(`id="${id}"`,'g'))===1,'EN one '+id);
  ok(count(ar,new RegExp(`id="${id}"`,'g'))===1,'AR one '+id);
}
ok(count(en,/<h2>Related tools<\/h2>/g)===1&&!en.includes('Related tools in this cluster'),'EN one related');
ok(count(ar,/<h2>أدوات مرتبطة/g)===1,'AR one related');
ok(count(en,/<h2>Frequently asked questions<\/h2>/g)===1&&!en.includes('Sub-questions, answered directly'),'EN one FAQ');
ok(count(ar,/<h2>أسئلة شائعة/g)===1,'AR one FAQ');
// Decimal-years wording, no unimplemented dates
ok(!/service dates|start and end dates/i.test(en),'EN no service-dates wording');
ok(en.includes('decimal years'),'EN decimal years');
// Structured FAQ must match the decimal-years input model in both languages
const faqText=s=>[...s.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  .map(m=>JSON.parse(m[1])).flatMap(d=>d['@graph']||[d]).filter(d=>d['@type']==='FAQPage')
  .flatMap(d=>d.mainEntity.flatMap(q=>[q.name,q.acceptedAnswer.text])).join('\n');
const enFaq=faqText(en), arFaq=faqText(ar);
ok(enFaq.includes('decimal years'),'EN structured FAQ decimal years');
ok(!/service dates|start and end dates|service start|service end/i.test(enFaq),'EN structured FAQ no service-date wording');
ok(arFaq.includes('كسر عشري'),'AR structured FAQ decimal years');
ok(!/تاريخ بدء الخدمة|تاريخ انتهاء الخدمة|تاريخي بدء|بدء وانتهاء الخدمة/.test(arFaq),'AR structured FAQ no service-date wording');
// Existing behavior preserved: JS render + legal caveats
for(const s of ['qtcmp-share','qtcmp-copy','qtcmp-png','Non-binding preliminary estimate','Article 51','Article 53']) ok(en.includes(s),'EN preserved '+s);
for(const s of ['qtcmp-share','qtcmp-copy','qtcmp-png','تقدير أولي غير ملزم','المادة 51','المادة 53']) ok(ar.includes(s),'AR preserved '+s);
console.log(`kuwait-eos-static-render: ${n} assertions passed`);
