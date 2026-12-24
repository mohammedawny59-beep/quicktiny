"use strict";
const n=(v,d=0)=>{const x=Number(v);return Number.isFinite(x)?x:d};
const money=v=>Math.max(0,n(v));
const pct=v=>n(v)/100;
function amortizing(principal,annualRate,months){principal=money(principal);months=Math.max(1,Math.round(n(months,1)));const r=pct(annualRate)/12;const payment=r===0?principal/months:principal*r/(1-Math.pow(1+r,-months));return{payment,total:payment*months,cost:payment*months-principal,months}}
const Calculators={
"saudi-end-of-service":v=>{const salary=money(v.salary),years=money(v.years);const base=salary*(.5*Math.min(years,5)+Math.max(years-5,0));let factor=1;if(v.reason==="resign")factor=years<2?0:years<=5?1/3:years<10?2/3:1;return[["مكافأة نهاية الخدمة التقديرية",base*factor,"money"],["المكافأة قبل نسبة الاستقالة",base,"money"],["نسبة الاستحقاق المطبقة",factor*100,"percent"]]},
"uae-end-of-service":v=>{const basic=money(v.basic),years=money(v.years);const days=years<1?0:21*Math.min(years,5)+30*Math.max(years-5,0);const raw=basic/30*days;const cap=basic*24;return[["مكافأة نهاية الخدمة التقديرية",Math.min(raw,cap),"money"],["أيام الأجر المستحقة",days,"number"],["الأجر اليومي الأساسي",basic/30,"money"],["الحد الأقصى (أجر سنتين)",cap,"money"]]},
"kuwait-end-of-service":v=>{const salary=money(v.salary),years=money(v.years),divisor=Math.max(1,n(v.divisor,26));const raw=salary/divisor*(15*Math.min(years,5)+divisor*Math.max(years-5,0));const capped=Math.min(raw,salary*18);let factor=1;if(v.reason==="resign")factor=years<3?0:years<5?.5:years<10?2/3:1;return[["مكافأة نهاية الخدمة التقديرية",capped*factor,"money"],["المكافأة قبل نسبة الاستقالة",capped,"money"],["نسبة الاستحقاق المطبقة",factor*100,"percent"],["الحد الأقصى (أجر 18 شهرًا)",salary*18,"money"]]},
"saudi-overtime":v=>{const basic=money(v.basic),hours=money(v.hours),monthlyHours=Math.max(1,n(v.monthlyHours,208));const hourly=basic/monthlyHours;return[["أجر العمل الإضافي",hourly*1.5*hours,"money"],["أجر الساعة الأساسي",hourly,"money"],["أجر ساعة العمل الإضافي",hourly*1.5,"money"]]},
"annual-leave-payout":v=>{const salary=money(v.salary),days=money(v.days),divisor=Math.max(1,n(v.divisor,30));return[["بدل الإجازة التقديري",salary/divisor*days,"money"],["أجر اليوم المستخدم",salary/divisor,"money"]]},
"net-salary":v=>{const gross=money(v.gross)+money(v.allowances);const deductions=gross*pct(v.deductionRate)+money(v.fixedDeductions);return[["الراتب الصافي التقديري",gross-deductions,"money"],["إجمالي الراتب قبل الخصم",gross,"money"],["إجمالي الخصومات",deductions,"money"]]},
"loan-installment":v=>{const p=money(v.principal),months=Math.max(1,Math.round(n(v.years,1)*12));let payment,total;if(v.type==="flat"){total=p*(1+pct(v.rate)*n(v.years));payment=total/months}else{const a=amortizing(p,v.rate,months);payment=a.payment;total=a.total}return[["القسط الشهري",payment,"money"],["إجمالي المبلغ المسدد",total,"money"],["تكلفة التمويل",total-p,"money"],["عدد الأقساط",months,"number"]]},
"car-finance":v=>{const price=money(v.price),down=money(v.down),fees=money(v.fees),financed=Math.max(0,price-down);const a=amortizing(financed,v.rate,n(v.years)*12);return[["القسط الشهري",a.payment,"money"],["المبلغ الممول",financed,"money"],["إجمالي تكلفة السيارة",down+fees+a.total,"money"],["تكلفة التمويل والرسوم",a.cost+fees,"money"]]},
"mortgage":v=>{const price=money(v.price),down=price*pct(v.downRate),financed=Math.max(0,price-down);const a=amortizing(financed,v.rate,n(v.years)*12);return[["القسط الشهري",a.payment,"money"],["الدفعة الأولى",down,"money"],["المبلغ الممول",financed,"money"],["إجمالي تكلفة التمويل",a.cost,"money"],["إجمالي ما ستدفعه",down+a.total,"money"]]},
"debt-payoff":v=>{let balance=money(v.balance);const payment=money(v.payment),r=pct(v.rate)/12;if(payment<=balance*r)return[["النتيجة",0,"text:القسط لا يغطي الفائدة الشهرية؛ زد القسط أو خفّض النسبة"],["الفائدة الشهرية الحالية",balance*r,"money"]];let months=0,interest=0;while(balance>0.005&&months<1200){const i=balance*r;interest+=i;balance+=i-Math.min(payment,balance+i);months++}return[["عدد الأشهر حتى السداد",months,"number"],["إجمالي الفائدة",interest,"money"],["إجمالي المدفوع",money(v.balance)+interest,"money"],["المدة بالسنوات تقريبًا",months/12,"number"]]},
"zakat-money":v=>{const net=Math.max(0,money(v.cash)+money(v.assets)-money(v.debts));const nisab=money(v.goldPrice)*Math.max(0,n(v.nisabGrams,85));const due=net>=nisab&&nisab>0?net*pct(v.rate):0;return[["الزكاة التقديرية",due,"money"],["صافي المال الزكوي",net,"money"],["قيمة النصاب المستخدمة",nisab,"money"],["هل بلغ النصاب؟",0,net>=nisab&&nisab>0?"text:نعم":"text:لا"]]},
"zakat-gold":v=>{const grams=money(v.grams),karat=Math.min(24,money(v.karat)),pure=grams*karat/24,value=pure*money(v.goldPrice),nisab=Math.max(0,n(v.nisabGrams,85));const due=pure>=nisab?value*pct(v.rate):0;return[["زكاة الذهب التقديرية",due,"money"],["الوزن الصافي عيار 24",pure,"grams"],["قيمة الذهب",value,"money"],["هل بلغ النصاب؟",0,pure>=nisab?"text:نعم":"text:لا"]]},
"vat-gulf":v=>{const amount=money(v.amount),rate=pct(v.rate);let net,tax,total;if(v.mode==="remove"){total=amount;net=amount/(1+rate);tax=total-net}else{net=amount;tax=amount*rate;total=amount+tax}return[["الإجمالي شامل الضريبة",total,"money"],["المبلغ قبل الضريبة",net,"money"],["قيمة ضريبة القيمة المضافة",tax,"money"]]},
"saudi-real-estate-tax":v=>{const price=money(v.price),tax=price*pct(v.rate),support=Math.min(tax,money(v.support));return[["ضريبة التصرفات العقارية بعد الدعم المدخل",tax-support,"money"],["الضريبة قبل الدعم",tax,"money"],["الدعم المطبق في الحساب",support,"money"],["سعر العقار + الضريبة الصافية",price+tax-support,"money"]]},
"rent-affordability":v=>{const income=money(v.income),rent=money(v.rent),debts=money(v.debts),limit=income*pct(v.limitRate);return[["نسبة الإيجار من الدخل",income?rent/income*100:0,"percent"],["الحد الإرشادي للإيجار",limit,"money"],["المتبقي بعد الإيجار والالتزامات",income-rent-debts,"money"],["إجمالي الالتزامات الشهرية",rent+debts,"money"]]},
"compound-investment":v=>{const initial=money(v.initial),monthly=money(v.monthly),months=Math.max(0,Math.round(n(v.years)*12)),r=pct(v.rate)/12;const fvInitial=initial*Math.pow(1+r,months);const fvMonthly=r===0?monthly*months:monthly*((Math.pow(1+r,months)-1)/r)*(1+r);const contributed=initial+monthly*months;return[["القيمة المستقبلية التقديرية",fvInitial+fvMonthly,"money"],["إجمالي المبالغ المستثمرة",contributed,"money"],["النمو التقديري",fvInitial+fvMonthly-contributed,"money"]]},
"profit-margin":v=>{const cost=money(v.cost),price=money(v.price),profit=price-cost;return[["الربح لكل وحدة",profit,"money"],["هامش الربح من سعر البيع",price?profit/price*100:0,"percent"],["نسبة الزيادة على التكلفة",cost?profit/cost*100:0,"percent"]]},
"break-even":v=>{const fixed=money(v.fixed),price=money(v.price),variable=money(v.variable),contribution=price-variable;if(contribution<=0)return[["النتيجة",0,"text:سعر البيع لا يتجاوز التكلفة المتغيرة؛ لا توجد نقطة تعادل"],["مساهمة الوحدة",contribution,"money"]];const units=Math.ceil(fixed/contribution);return[["وحدات التعادل",units,"number"],["إيراد التعادل",units*price,"money"],["مساهمة كل وحدة",contribution,"money"]]},
"invoice-total":v=>{const subtotal=money(v.subtotal),discount=subtotal*pct(v.discountRate),taxable=Math.max(0,subtotal-discount),tax=taxable*pct(v.vatRate),shipping=money(v.shipping);return[["إجمالي الفاتورة",taxable+tax+shipping,"money"],["قيمة الخصم",discount,"money"],["المبلغ الخاضع للضريبة",taxable,"money"],["قيمة الضريبة",tax,"money"]]},
"gold-value":v=>{const grams=money(v.grams),karat=Math.min(24,money(v.karat)),pure=grams*karat/24,value=pure*money(v.goldPrice),fees=grams*money(v.makingFee);return[["القيمة الإجمالية التقديرية",value+fees,"money"],["قيمة الذهب دون المصنعية",value,"money"],["المصنعية المدخلة",fees,"money"],["الوزن الصافي عيار 24",pure,"grams"]]},
"qatar-end-of-service":v=>{const basic=money(v.basic),years=money(v.years),days=Math.max(0,n(v.daysPerYear,21));const amount=years<1?0:basic/30*days*years;return[["مكافأة نهاية الخدمة التقديرية",amount,"money"],["الأجر اليومي الأساسي",basic/30,"money"],["أيام الأجر المستحقة",years<1?0:days*years,"number"],["هل أتممت سنة كاملة؟",0,years>=1?"text:نعم":"text:لا"]]},
"oman-end-of-service":v=>{const basic=money(v.basic),after=money(v.yearsAfter),before=money(v.yearsBefore);const beforeMonths=.5*Math.min(before,3)+Math.max(before-3,0);return[["مكافأة نهاية الخدمة التقديرية",basic*(after+beforeMonths),"money"],["جزء الخدمة من 31 يوليو 2023",basic*after,"money"],["جزء الخدمة قبل القانون الحالي",basic*beforeMonths,"money"],["إجمالي أشهر الأجر الأساسي",after+beforeMonths,"number"]]},
"bahrain-end-of-service":v=>{const wage=money(v.basic)+money(v.social),years=money(v.years),months=.5*Math.min(years,3)+Math.max(years-3,0);return[["مكافأة نهاية الخدمة التقديرية",wage*months,"money"],["الأجر المعتمد (أساسي + علاوة اجتماعية)",wage,"money"],["أشهر الأجر المستحقة",months,"number"]]},
"saudi-gosi-net-salary":v=>{const basic=money(v.basic),housing=money(v.housing),other=money(v.other),cap=Math.max(0,n(v.cap,45000));const contributory=Math.min(basic+housing,cap||basic+housing);const pension=contributory*pct(v.pensionRate),saned=contributory*pct(v.sanedRate),deduction=pension+saned;const gross=basic+housing+other;return[["صافي الراتب التقديري",gross-deduction-money(v.fixed),"money"],["الأجر الخاضع للاشتراك",contributory,"money"],["خصم فرع المعاشات",pension,"money"],["خصم ساند",saned,"money"],["إجمالي خصم التأمينات من المشترك",deduction,"money"],["إجمالي الراتب قبل الخصم",gross,"money"]]},
"debt-burden-ratio":v=>{const income=money(v.income),installments=money(v.installments),max=income*pct(v.limitRate);return[["نسبة الاستقطاع الحالية",income?installments/income*100:0,"percent"],["أقصى إجمالي أقساط ضمن حدك",max,"money"],["السعة المتبقية لقسط إضافي",Math.max(0,max-installments),"money"],["المتبقي من الدخل بعد الأقساط الحالية",income-installments,"money"]]},
"credit-card-payoff":v=>{let balance=money(v.balance);const payment=money(v.payment),r=pct(v.rate)/12;if(payment<=balance*r)return[["النتيجة",0,"text:الدفعة لا تتجاوز فائدة الشهر؛ لن ينخفض الرصيد"],["فائدة الشهر الحالية",balance*r,"money"]];let months=0,interest=0;while(balance>0.005&&months<1200){const i=balance*r;interest+=i;balance+=i-Math.min(payment,balance+i);months++}return[["عدد الأشهر حتى السداد",months,"number"],["إجمالي الفائدة",interest,"money"],["إجمالي المدفوع",money(v.balance)+interest,"money"],["المدة بالسنوات تقريبًا",months/12,"number"]]},
"savings-goal":v=>{const target=money(v.target),current=money(v.current),monthly=money(v.monthly),r=pct(v.rate)/12,years=Math.max(0,n(v.years));let balance=current,months=0;while(balance<target&&months<1200){balance=balance*(1+r)+monthly;months++}const targetMonths=Math.max(1,Math.round(years*12));const futureCurrent=current*Math.pow(1+r,targetMonths);const needed=Math.max(0,target-futureCurrent);const required=r===0?needed/targetMonths:needed*r/(Math.pow(1+r,targetMonths)-1);let dateText="—";const start=v.startDate?new Date(v.startDate+"T00:00:00"):new Date();if(!isNaN(start)&&months<1200){const d=new Date(start);d.setMonth(d.getMonth()+months);dateText=d.toISOString().slice(0,10)}return[["أشهر الوصول بالإيداع الحالي",months>=1200?0:months,"number"],["تاريخ الوصول التقديري",0,"text:"+dateText],["الإيداع الشهري المطلوب للمدة المستهدفة",required,"money"],["الفجوة الحالية عن الهدف",Math.max(0,target-current),"money"]]},
"emergency-fund":v=>{const target=money(v.expenses)*money(v.monthsCover),gap=Math.max(0,target-money(v.current)),monthly=money(v.monthly);return[["هدف صندوق الطوارئ",target,"money"],["الفجوة المتبقية",gap,"money"],["أشهر البناء بالادخار الحالي",monthly?Math.ceil(gap/monthly):0,"number"],["نسبة اكتمال الصندوق",target?Math.min(100,money(v.current)/target*100):0,"percent"]]},
"roi-calculator":v=>{const cost=money(v.cost),finalValue=money(v.finalValue),years=Math.max(0,n(v.years)),profit=finalValue-cost;const annual=cost&&years? (Math.pow(finalValue/cost,1/years)-1)*100:0;return[["صافي الربح",profit,"money"],["العائد على الاستثمار ROI",cost?profit/cost*100:0,"percent"],["العائد السنوي المركب",annual,"percent"],["مضاعف رأس المال",cost?finalValue/cost:0,"number"]]},
"rental-yield":v=>{const price=money(v.price),effectiveRent=money(v.annualRent)*(1-pct(v.vacancyRate)),net=effectiveRent-money(v.expenses);return[["العائد الإيجاري الصافي",price?net/price*100:0,"percent"],["العائد الإيجاري الإجمالي",price?money(v.annualRent)/price*100:0,"percent"],["صافي الدخل السنوي",net,"money"],["الإيجار الفعلي بعد الشواغر",effectiveRent,"money"],["فترة الاسترداد بالسنوات",net>0?price/net:0,"number"]]},
"property-flip-profit":v=>{const buy=money(v.buy),sell=money(v.sell),fees=(buy+sell)*pct(v.feesRate),total=buy+money(v.renovation)+fees+money(v.holding),profit=sell-total;return[["ربح إعادة البيع التقديري",profit,"money"],["إجمالي التكلفة",total,"money"],["الرسوم المحسوبة",fees,"money"],["العائد على إجمالي التكلفة",total?profit/total*100:0,"percent"],["هامش الربح من سعر البيع",sell?profit/sell*100:0,"percent"]]},
"ecommerce-profit-per-order":v=>{const price=money(v.price),keptRevenue=price*(1-pct(v.returnsRate)),fees=keptRevenue*pct(v.feesRate),ad=money(v.adCost);const profit=keptRevenue-money(v.productCost)-money(v.shipping)-money(v.packaging)-ad-fees;return[["ربح الطلب المتوقع",profit,"money"],["هامش الربح من سعر البيع",price?profit/price*100:0,"percent"],["الإيراد المتوقع بعد المرتجعات",keptRevenue,"money"],["رسوم المنصة والدفع",fees,"money"],["أقصى تكلفة إعلان للتعادل",profit+ad,"money"]]},
"volumetric-shipping-weight":v=>{const volumetric=money(v.length)*money(v.width)*money(v.height)/Math.max(1,n(v.divisor,5000));const chargeable=Math.max(money(v.actualWeight),volumetric);const cost=Math.max(money(v.minimum),chargeable*money(v.ratePerKg));return[["تكلفة الشحن التقديرية",cost,"money"],["الوزن الحجمي كجم",volumetric,"number"],["الوزن القابل للفوترة كجم",chargeable,"number"]]},
"import-landed-cost":v=>{const cif=money(v.goods)+money(v.shipping)+money(v.insurance),customs=cif*pct(v.customsRate),vat=(cif+customs)*pct(v.vatRate),total=cif+customs+vat+money(v.clearance),qty=Math.max(1,n(v.quantity,1));return[["التكلفة الكاملة للشحنة",total,"money"],["تكلفة الوحدة",total/qty,"money"],["قيمة CIF",cif,"money"],["الجمارك",customs,"money"],["ضريبة القيمة المضافة",vat,"money"]]},
"salary-converter":v=>{const amount=money(v.amount),hours=Math.max(1,n(v.hoursPerWeek,40)),days=Math.max(1,n(v.daysPerWeek,5)),weeks=Math.max(1,n(v.weeksPerYear,52));let annual=amount;if(v.period==="hourly")annual=amount*hours*weeks;else if(v.period==="daily")annual=amount*days*weeks;else if(v.period==="weekly")annual=amount*weeks;else if(v.period==="monthly")annual=amount*12;return[["الراتب الشهري",annual/12,"money"],["الراتب السنوي",annual,"money"],["الراتب الأسبوعي",annual/weeks,"money"],["أجر اليوم",annual/(days*weeks),"money"],["أجر الساعة",annual/(hours*weeks),"money"]]},
"notice-period-last-day":v=>{const start=new Date((v.startDate||"")+"T00:00:00");if(isNaN(start))return[["النتيجة",0,"text:أدخل تاريخ بدء صحيحًا"]];const amount=Math.max(0,n(v.noticeAmount));const end=new Date(start);if(v.noticeUnit==="months"){end.setMonth(end.getMonth()+Math.round(amount));end.setDate(end.getDate()-1)}else{end.setDate(end.getDate()+Math.round(amount)-1)}const days=Math.round((end-start)/86400000)+1;return[["آخر يوم عمل تقديري",0,"text:"+end.toISOString().slice(0,10)],["عدد أيام فترة الإشعار شاملًا الطرفين",days,"number"]]},
"youtube-earnings-estimator":v=>{const views=money(v.views),low=views/1000*money(v.rpmLow),high=views/1000*money(v.rpmHigh);return[["الأرباح الشهرية التقديرية (الحد المنخفض)",low,"money"],["الأرباح الشهرية التقديرية (الحد المرتفع)",high,"money"],["الأرباح السنوية التقديرية (الحد المنخفض)",low*12,"money"],["الأرباح السنوية التقديرية (الحد المرتفع)",high*12,"money"]]},
"ad-metrics-cpm-cpc-ctr":v=>{const spend=money(v.spend),impressions=money(v.impressions),clicks=money(v.clicks),conversions=money(v.conversions);return[["CPM تكلفة ألف ظهور",impressions?spend/impressions*1000:0,"money"],["CPC تكلفة النقرة",clicks?spend/clicks:0,"money"],["CTR نسبة النقر",impressions?clicks/impressions*100:0,"percent"],["CPA تكلفة التحويل",conversions?spend/conversions:0,"money"],["معدل التحويل من النقرات",clicks?conversions/clicks*100:0,"percent"]]},
"roas-ad-profit":v=>{const spend=money(v.spend),revenue=money(v.revenue),profit=revenue-spend-money(v.otherCosts),margin=pct(v.contributionMargin);return[["ROAS العائد على الإنفاق الإعلاني",spend?revenue/spend:0,"number"],["ربح الحملة التقديري",profit,"money"],["هامش الربح من الإيراد",revenue?profit/revenue*100:0,"percent"],["ROAS التعادل التقريبي",margin?1/margin:0,"number"]]},
"cac-ltv":v=>{const cac=money(v.customers)?money(v.cost)/money(v.customers):0;const ltvRevenue=money(v.aov)*money(v.ordersPerYear)*money(v.retentionYears);const ltvGross=ltvRevenue*pct(v.marginRate);const monthlyGross=money(v.aov)*money(v.ordersPerYear)*pct(v.marginRate)/12;return[["تكلفة اكتساب العميل CAC",cac,"money"],["قيمة العميل الدائمة من الربح الإجمالي LTV",ltvGross,"money"],["قيمة العميل الدائمة من الإيراد",ltvRevenue,"money"],["نسبة LTV إلى CAC",cac?ltvGross/cac:0,"number"],["فترة استرداد CAC بالأشهر",monthlyGross?cac/monthlyGross:0,"number"]]},
"kuwait-overtime":v=>{const s=money(v.salary),h=money(v.hours),mh=Math.max(1,n(v.monthlyHours,208)),m=Math.max(0,n(v.multiplier,1.25));const hourly=s/mh;return[["أجر العمل الإضافي",hourly*m*h,"money"],["أجر الساعة الأساسي",hourly,"money"],["أجر ساعة العمل الإضافي",hourly*m,"money"]]},
"uae-overtime":v=>{const s=money(v.salary),h=money(v.hours),mh=Math.max(1,n(v.monthlyHours,208)),m=Math.max(0,n(v.multiplier,1.25));const hourly=s/mh;return[["أجر العمل الإضافي",hourly*m*h,"money"],["أجر الساعة الأساسي",hourly,"money"],["أجر ساعة العمل الإضافي",hourly*m,"money"]]},
"annual-leave-accrual":v=>{const accrued=money(v.annualDays)/12*money(v.months);return[["أيام الإجازة المستحقة",accrued,"number"],["الرصيد المتبقي",accrued-money(v.used),"number"],["الاستحقاق الشهري بالأيام",money(v.annualDays)/12,"number"]]},
"sick-leave-pay":v=>{const daily=money(v.salary)/Math.max(1,n(v.divisor,30));const full=daily*money(v.days);return[["بدل الإجازة المرضية التقديري",full*pct(v.payRate),"money"],["الأجر الكامل عن الأيام",full,"money"],["أجر اليوم المستخدم",daily,"money"],["المبلغ غير المدفوع",full*(1-pct(v.payRate)),"money"]]},
"probation-end-date":v=>{const start=new Date((v.startDate||"")+"T00:00:00");if(isNaN(start))return[["النتيجة",0,"text:أدخل تاريخ بدء صحيحًا"]];const amount=Math.max(0,n(v.amount));const end=new Date(start);if(v.unit==="months"){end.setMonth(end.getMonth()+Math.round(amount));end.setDate(end.getDate()-1)}else{end.setDate(end.getDate()+Math.round(amount)-1)}const days=Math.round((end-start)/86400000)+1;return[["تاريخ نهاية فترة التجربة",0,"text:"+end.toISOString().slice(0,10)],["مدة الفترة بالأيام شاملًا الطرفين",days,"number"]]},
"loan-early-settlement":v=>{const balance=money(v.balance),months=Math.max(1,Math.round(n(v.monthsLeft,1)));const a=amortizing(balance,v.rate,months);const fee=balance*pct(v.feeRate);const settle=balance+fee;return[["التوفير التقديري من السداد المبكر",a.total-settle,"money"],["مبلغ السداد المبكر الآن",settle,"money"],["رسوم السداد المبكر",fee,"money"],["إجمالي الأقساط لو أكملت القرض",a.total,"money"],["القسط الشهري الحالي التقديري",a.payment,"money"]]},
"rent-vs-buy-home":v=>{const years=Math.max(1,n(v.years,1)),price=money(v.price),down=price*pct(v.downRate),financed=Math.max(0,price-down);const a=amortizing(financed,v.rate,Math.max(1,n(v.termYears,1))*12);const paidMonths=Math.min(years*12,a.months);const r=pct(v.rate)/12;const remaining=r===0?Math.max(0,financed-a.payment*paidMonths):Math.max(0,financed*Math.pow(1+r,paidMonths)-a.payment*((Math.pow(1+r,paidMonths)-1)/r));const rentCost=money(v.rent)*12*years;const buyCost=down+a.payment*paidMonths+money(v.annualCosts)*years+remaining-money(v.resaleValue);return[["تكلفة الإيجار خلال الفترة",rentCost,"money"],["تكلفة الشراء الصافية خلال الفترة",buyCost,"money"],["الفرق (موجب يعني الشراء أرخص)",rentCost-buyCost,"money"],["القسط الشهري التقديري",a.payment,"money"],["رصيد التمويل المتبقي عند البيع",remaining,"money"]]},
"lease-vs-buy-car":v=>{const months=Math.max(1,Math.round(n(v.months,1))),price=money(v.price),down=money(v.down),financed=Math.max(0,price-down);const a=amortizing(financed,v.rate,months);const leaseCost=money(v.leaseUpfront)+money(v.leaseMonthly)*months;const buyCost=down+a.total-money(v.resaleValue);return[["تكلفة التأجير الكاملة",leaseCost,"money"],["تكلفة الشراء الصافية بعد إعادة البيع",buyCost,"money"],["الفرق (موجب يعني الشراء أرخص)",leaseCost-buyCost,"money"],["قسط الشراء الشهري التقديري",a.payment,"money"]]},
"dividend-yield":v=>{const income=money(v.shares)*money(v.dividendPerShare);return[["الدخل السنوي من التوزيعات",income,"money"],["عائد التوزيعات",money(v.price)?money(v.dividendPerShare)/money(v.price)*100:0,"percent"],["الدخل الشهري المتوسط",income/12,"money"],["قيمة الأسهم الحالية",money(v.shares)*money(v.price),"money"]]},
"stock-average-cost":v=>{const totalShares=money(v.shares1)+money(v.shares2);const totalCost=money(v.shares1)*money(v.price1)+money(v.shares2)*money(v.price2)+money(v.fees);return[["متوسط تكلفة السهم (سعر التعادل)",totalShares?totalCost/totalShares:0,"money"],["إجمالي الأسهم",totalShares,"number"],["إجمالي المبلغ المستثمر",totalCost,"money"]]},
"freelancer-hourly-rate":v=>{const gross=(money(v.targetIncome)+money(v.expenses))/Math.max(.01,1-pct(v.taxRate));const hours=Math.max(1,n(v.billableHours,1));return[["سعر الساعة المطلوب",gross/hours,"money"],["الإيراد الشهري المطلوب قبل الضريبة والرسوم",gross,"money"],["سعر اليوم (8 ساعات قابلة للفوترة)",gross/hours*8,"money"]]},
"project-pricing":v=>{const cost=money(v.hours)*money(v.hourlyRate)+money(v.directCosts);const price=cost/Math.max(.01,1-pct(v.marginRate));const vat=price*pct(v.vatRate);return[["السعر الإجمالي شامل الضريبة",price+vat,"money"],["السعر قبل الضريبة",price,"money"],["تكلفة المشروع",cost,"money"],["الربح المستهدف",price-cost,"money"],["قيمة الضريبة",vat,"money"]]},
"discount-calculator":v=>{const price=money(v.price),discount=price*pct(v.discountRate),after=price-discount,vat=after*pct(v.vatRate);return[["السعر النهائي",after+vat,"money"],["السعر بعد الخصم قبل الضريبة",after,"money"],["قيمة التوفير",discount,"money"],["قيمة الضريبة المضافة",vat,"money"]]},
"bill-split":v=>{const bill=money(v.bill),tip=bill*pct(v.tipRate),vat=bill*pct(v.vatRate),total=bill+tip+vat,people=Math.max(1,Math.round(n(v.people,1)));return[["نصيب كل شخص",total/people,"money"],["الإجمالي مع الإكرامية والضريبة",total,"money"],["قيمة الإكرامية",tip,"money"],["قيمة الضريبة المضافة",vat,"money"]]},
"fuel-trip-cost":v=>{const liters=money(v.distance)/100*money(v.consumption);const cost=liters*money(v.fuelPrice);return[["تكلفة الوقود التقديرية",cost,"money"],["اللترات المطلوبة",liters,"number"],["تكلفة الكيلومتر الواحد",money(v.distance)?cost/money(v.distance):0,"money"]]},
"car-depreciation":v=>{const price=money(v.price),years=Math.max(0,n(v.years)),value=price*Math.pow(Math.max(0,1-pct(v.depreciationRate)),years);return[["القيمة التقديرية بعد المدة",value,"money"],["إجمالي انخفاض القيمة",price-value,"money"],["متوسط الانخفاض سنويًا",years?(price-value)/years:0,"money"],["نسبة ما تبقى من السعر",price?value/price*100:0,"percent"]]},
"employee-total-cost":v=>{const base=money(v.salary)+money(v.allowances);const insurance=base*pct(v.insuranceRate);const monthly=base+insurance+money(v.benefits)+money(v.annualBonus)/12;return[["التكلفة الشهرية الكاملة للموظف",monthly,"money"],["التكلفة السنوية الكاملة",monthly*12,"money"],["تأمينات صاحب العمل الشهرية",insurance,"money"],["الزيادة عن إجمالي الراتب الشهري",monthly-base,"money"],["نسبة التكلفة الكاملة إلى الراتب",base?monthly/base*100:0,"percent"]]},
"inventory-reorder-point":v=>{const rop=money(v.dailySales)*money(v.leadDays)+money(v.safetyStock);const eoq=money(v.holdingCost)?Math.sqrt(2*money(v.annualDemand)*money(v.orderCost)/money(v.holdingCost)):0;return[["نقطة إعادة الطلب بالوحدات",rop,"number"],["كمية الطلب الاقتصادية التقريبية",eoq,"number"],["عدد الطلبات سنويًا عند الكمية الاقتصادية",eoq?money(v.annualDemand)/eoq:0,"number"],["مبيعات مدة التوريد بالوحدات",money(v.dailySales)*money(v.leadDays),"number"]]},
"inflation-purchasing-power":v=>{const amount=money(v.amount),years=Math.max(0,n(v.years)),factor=Math.pow(1+pct(v.inflationRate),years);return[["القوة الشرائية بعد المدة بقيم اليوم",factor?amount/factor:0,"money"],["المبلغ المطلوب مستقبلًا لنفس القوة الشرائية",amount*factor,"money"],["نسبة تراجع القوة الشرائية",factor?(1-1/factor)*100:0,"percent"]]},
"currency-converter":v=>{const gross=money(v.amount)*Math.max(0,n(v.rate));const fees=gross*pct(v.feeRate);return[["المبلغ الصافي بعد الرسوم",gross-fees,"money"],["المبلغ المحول قبل الرسوم",gross,"money"],["قيمة الرسوم وفرق السعر",fees,"money"],["سعر الصرف الفعلي بعد الرسوم",money(v.amount)?(gross-fees)/money(v.amount):0,"number"]]}
};
function formatValue(value,type,currency){if(type&&type.startsWith("text:"))return type.slice(5);const formatted=new Intl.NumberFormat("ar",{maximumFractionDigits:2}).format(n(value));if(type==="money")return formatted+" "+currency;if(type==="percent")return formatted+"٪";if(type==="grams")return formatted+" غرام";return formatted}
function initCalculator(){const form=document.querySelector("[data-calculator]");if(!form)return;const tool=form.dataset.calculator;const output=document.querySelector("[data-result-rows]");const currency=form.dataset.currency||"";const run=()=>{const values={};new FormData(form).forEach((value,key)=>values[key]=value);const rows=Calculators[tool](values);output.innerHTML=rows.map(([label,value,type])=>`<div class="row"><span>${label}</span><strong>${formatValue(value,type,currency)}</strong></div>`).join("")};let measured=false;const interact=()=>{run();if(!measured){measured=true;document.dispatchEvent(new CustomEvent("qt:tool-calculate",{detail:{tool}}))}};form.addEventListener("input",interact);form.addEventListener("change",interact);qtApplyParams(form,typeof location!=="undefined"?location.search:"");run()}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",initCalculator);
if(typeof module!=="undefined"&&module.exports)module.exports={Calculators,amortizing};

/* ---- QuickTiny share engine: pre-filled share links + result share card ----
 * Privacy: inputs travel only inside the link the user chooses to share.
 * Analytics receives share_click with tool slug + channel only, never values.
 */
const QT_SCENARIOS = {"kuwait-end-of-service": [["kuwait-end-of-service-salary-500-10-years", "كم مكافأة نهاية الخدمة في الكويت إذا راتبي 500 دينار وخدمتي 10 سنوات؟"], ["kuwait-end-of-service-salary-1000-5-years-resign", "كم مكافأة نهاية الخدمة في الكويت إذا راتبي 1000 دينار واستقلت بعد 5 سنوات؟"]], "saudi-end-of-service": [["saudi-end-of-service-salary-6000-7-years", "كم مكافأة نهاية الخدمة في السعودية إذا راتبي 6000 ريال وخدمتي 7 سنوات؟"], ["saudi-end-of-service-salary-10000-3-years-resign", "كم مكافأة نهاية الخدمة في السعودية إذا راتبي 10000 ريال واستقلت بعد 3 سنوات؟"]], "uae-end-of-service": [["uae-end-of-service-basic-8000-6-years", "كم مكافأة نهاية الخدمة في الإمارات إذا راتبي الأساسي 8000 درهم وخدمتي 6 سنوات؟"], ["uae-end-of-service-basic-5000-2-years", "كم مكافأة نهاية الخدمة في الإمارات إذا راتبي الأساسي 5000 درهم وخدمتي سنتان؟"]], "qatar-end-of-service": [["qatar-end-of-service-basic-7000-4-years", "كم مكافأة نهاية الخدمة في قطر إذا راتبي الأساسي 7000 ريال وخدمتي 4 سنوات؟"]], "car-finance": [["car-finance-90000-5-years", "كم قسط سيارة سعرها 90000 على 5 سنوات؟"], ["car-finance-60000-4-years", "كم قسط سيارة سعرها 60000 على 4 سنوات؟"]], "mortgage": [["mortgage-800000-25-years", "كم قسط تمويل عقاري لعقار سعره 800000 على 25 سنة؟"], ["mortgage-500000-20-years", "كم قسط تمويل عقاري لعقار سعره 500000 على 20 سنة؟"]], "loan-installment": [["loan-100000-5-years", "كم قسط قرض 100000 على 5 سنوات؟"]], "zakat-money": [["zakat-on-100000", "كم زكاة 100000 إذا بلغت النصاب وحال عليها الحول؟"]], "zakat-gold": [["zakat-gold-100-grams-21-karat", "كم زكاة 100 غرام ذهب عيار 21؟"]], "saudi-overtime": [["saudi-overtime-basic-6000-20-hours", "كم أجر 20 ساعة عمل إضافي إذا راتبي الأساسي 6000 ريال في السعودية؟"]], "kuwait-overtime": [["kuwait-overtime-salary-800-30-hours", "كم أجر 30 ساعة عمل إضافي إذا راتبي 800 دينار في الكويت؟"]], "rent-affordability": [["rent-affordability-income-15000-rent-4500", "هل إيجار 4500 مناسب إذا دخلي الشهري 15000؟"]], "compound-investment": [["compound-investment-1000-monthly-10-years", "كم يصبح استثمار 1000 شهريًا بعد 10 سنوات؟"]], "savings-goal": [["savings-goal-100000-3-years", "كم أدخر شهريًا لأصل إلى 100000 خلال 3 سنوات؟"]], "credit-card-payoff": [["credit-card-payoff-20000-payment-1000", "كم شهرًا أحتاج لسداد بطاقة ائتمان رصيدها 20000 بدفعة 1000 شهريًا؟"]], "debt-payoff": [["debt-payoff-50000-payment-1500", "كم شهرًا أحتاج لسداد دين 50000 بقسط 1500 شهريًا؟"]], "vat-gulf": [["vat-15-percent-on-1000", "كم ضريبة القيمة المضافة 15٪ على مبلغ 1000؟"]], "gold-value": [["gold-value-50-grams-21-karat", "كم قيمة 50 غرام ذهب عيار 21؟"]], "annual-leave-payout": [["annual-leave-payout-salary-9000-15-days", "كم بدل 15 يوم إجازة سنوية غير مستخدمة إذا راتبي 9000؟"]], "net-salary": [["net-salary-gross-12000", "كم صافي راتب أساسي 12000 مع بدلات 2000؟"]], "ecommerce-profit-per-order": [["ecommerce-profit-price-199", "كم ربح طلب متجر إلكتروني سعره 199؟"]], "profit-margin": [["profit-margin-cost-80-price-120", "كم هامش الربح إذا اشتريت بـ80 وبعت بـ120؟"]], "break-even": [["break-even-fixed-20000", "كم وحدة أبيع لأغطي تكاليف ثابتة 20000 شهريًا؟"]], "youtube-earnings-estimator": [["youtube-100000-views-earnings", "كم أرباح 100000 مشاهدة يوتيوب شهريًا؟"]], "freelancer-hourly-rate": [["freelancer-hourly-rate-income-15000", "كم سعر ساعة العمل الحر إذا أستهدف دخلًا شهريًا 15000؟"]]};
function qtSanitizeValue(field, raw) {
  if (raw == null) return null;
  const value = String(raw).slice(0, 32).trim();
  if (!value) return null;
  if (field.tagName === "SELECT") {
    return Array.from(field.options).some(o => o.value === value) ? value : null;
  }
  if (field.type === "date") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const d = new Date(value + "T00:00:00Z");
    return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value ? null : value;
  }
  if (!/^-?\d+(\.\d+)?$/.test(value)) return null;
  const num = Number(value);
  if (!Number.isFinite(num) || Math.abs(num) > 1e15) return null;
  const min = field.min === "" ? null : Number(field.min);
  const max = field.max === "" ? null : Number(field.max);
  if (min != null && Number.isFinite(min) && num < min) return null;
  if (max != null && Number.isFinite(max) && num > max) return null;
  return value;
}
function qtApplyParams(form, search) {
  const params = new URLSearchParams(search || "");
  let applied = 0;
  form.querySelectorAll("input[name],select[name]").forEach(field => {
    if (!params.has(field.name)) return;
    const clean = qtSanitizeValue(field, params.get(field.name));
    if (clean != null) { field.value = clean; applied++; }
  });
  return applied;
}
function qtBuildShareUrl(form, baseUrl) {
  const url = new URL(baseUrl);
  url.search = "";
  form.querySelectorAll("input[name],select[name]").forEach(field => {
    const clean = qtSanitizeValue(field, field.value);
    if (clean != null) url.searchParams.set(field.name, clean);
  });
  return url.toString();
}
function qtShareText(toolTitle, headline, url) {
  return toolTitle + ": " + headline + "\nاحسبها بنفسك: " + url;
}
function qtInitShare() {
  const form = document.querySelector("[data-calculator]");
  const resultCard = document.querySelector(".result");
  if (!form || !resultCard) return;
  const tool = form.dataset.calculator;
  const title = (document.querySelector("h1") || {}).textContent || document.title;
  const box = document.createElement("div");
  box.className = "qt-share";
  const heading = document.createElement("p");
  heading.className = "qt-share-title";
  heading.textContent = "شارك نتيجتك — الرابط يفتح الأداة بنفس أرقامك";
  const row = document.createElement("div");
  row.className = "qt-share-row";
  const mkBtn = (label, channel) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "qt-share-btn"; b.textContent = label;
    b.dataset.channel = channel;
    return b;
  };
  const waBtn = mkBtn("واتساب", "whatsapp");
  const nativeBtn = mkBtn("مشاركة", "native");
  const copyBtn = mkBtn("نسخ الرابط", "copy");
  row.append(waBtn, nativeBtn, copyBtn);
  const status = document.createElement("p");
  status.className = "qt-share-status"; status.setAttribute("aria-live", "polite");
  box.append(heading, row, status);
  resultCard.appendChild(box);
  const headline = () => {
    const first = document.querySelector("[data-result-rows] .row");
    return first ? first.textContent.replace(/\s+/g, " ").trim() : "";
  };
  const track = channel => document.dispatchEvent(
    new CustomEvent("qt:share-click", { detail: { tool, channel } }));
  waBtn.addEventListener("click", () => {
    track("whatsapp");
    const url = qtBuildShareUrl(form, location.href);
    window.open("https://wa.me/?text=" + encodeURIComponent(qtShareText(title, headline(), url)), "_blank", "noopener");
  });
  nativeBtn.addEventListener("click", async () => {
    track("native");
    const url = qtBuildShareUrl(form, location.href);
    const text = qtShareText(title, headline(), url);
    if (navigator.share) {
      try { await navigator.share({ title, text, url }); } catch (e) { /* user cancelled */ }
    } else {
      try { await navigator.clipboard.writeText(text); status.textContent = "نُسخ نص المشاركة والرابط ✅"; }
      catch (e) { status.textContent = url; }
    }
  });
  copyBtn.addEventListener("click", async () => {
    track("copy");
    const url = qtBuildShareUrl(form, location.href);
    try { await navigator.clipboard.writeText(url); status.textContent = "نُسخ الرابط ✅"; }
    catch (e) { status.textContent = url; }
  });
  const scenarios = QT_SCENARIOS[tool];
  const related = document.querySelector(".related");
  if (scenarios && related) {
    const base = location.pathname.includes("/ar/tools/") ? "/ar/tools/scenarios/" : "../scenarios/";
    scenarios.forEach(([slug, label]) => {
      const a = document.createElement("a");
      a.href = base + slug; a.textContent = label;
      related.appendChild(a);
    });
  }
}
if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", qtInitShare);

/* ---- QuickTiny HR pack sales banner (HR/payroll tools only) ---- */
const QT_HR_PACK_URL = "https://payhip.com/b/dzT72";
const QT_HR_PACK_TOOLS = new Set([
  "saudi-end-of-service","uae-end-of-service","kuwait-end-of-service",
  "qatar-end-of-service","oman-end-of-service","bahrain-end-of-service",
  "saudi-overtime","kuwait-overtime","uae-overtime",
  "annual-leave-payout","annual-leave-accrual","sick-leave-pay",
  "net-salary","saudi-gosi-net-salary","salary-converter",
  "employee-total-cost","notice-period-last-day","probation-end-date"
]);
function qtInitHrPack() {
  const form = document.querySelector("[data-calculator]");
  if (!form) return;
  const tool = form.dataset.calculator;
  if (!QT_HR_PACK_TOOLS.has(tool)) return;
  if (document.querySelector(".qt-hr-pack")) return;
  const box = document.createElement("aside");
  box.className = "qt-hr-pack";
  const text = document.createElement("p");
  text.className = "qt-hr-pack-text";
  text.textContent = "تدير رواتب شركة؟ حزمة HR خليجية جاهزة — رواتب ونهاية خدمة 6 دول وإجازات في ملف Excel واحد بمعادلات جاهزة. $29 دفعة واحدة";
  const btn = document.createElement("a");
  btn.className = "qt-hr-pack-btn";
  btn.href = QT_HR_PACK_URL;
  btn.target = "_blank";
  btn.rel = "noopener";
  btn.dataset.qtHrPack = tool;
  btn.textContent = "احصل على الحزمة";
  box.append(text, btn);
  const layout = document.querySelector(".layout");
  if (layout && layout.parentNode) layout.after(box);
  else (document.querySelector("main") || document.body).appendChild(box);
}
if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", qtInitHrPack);
if (typeof module !== "undefined" && module.exports) {
  module.exports = Object.assign(module.exports || {}, { qtSanitizeValue, qtApplyParams, qtBuildShareUrl, qtShareText, QT_SCENARIOS, QT_HR_PACK_TOOLS, QT_HR_PACK_URL });
}

/* ---- UX quick wins 2026-12-23 ---- */
function qtNorm(s){return String(s||"").toLowerCase().replace(/[ً-ٰٟ]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");}
function qtInitHeader(){
  const header=document.querySelector("header");
  if(!header||header.classList.contains("qt-topbar"))return;
  header.className="qt-topbar";
  header.innerHTML='<div class="wrap qt-topbar-in"><a class="brand" href="/ar/tools">Quick<span>Tiny</span></a><nav class="qt-topnav" aria-label="التنقل"><a href="/ar">الرئيسية العربية</a><a href="/ar/tools">كل الأدوات</a><a href="/" lang="en">English</a></nav></div>';
  document.querySelectorAll(".related a").forEach(a=>{
    if(/كل الأدوات (الأربعين|العشرين|الستين)/.test(a.textContent))a.textContent="كل الأدوات";
  });
}
function qtInitToolsSearch(){
  const input=document.getElementById("qtToolSearch");
  if(!input)return;
  const cards=Array.from(document.querySelectorAll(".tool-card"));
  const sections=Array.from(document.querySelectorAll("main section")).filter(s=>s.querySelector(".tool-card"));
  const chipsBox=document.getElementById("qtChips");
  const status=document.getElementById("qtSearchStatus");
  let active="";let favOnly=false;
  const cats=["الكل","المفضلة ★",...new Set(sections.map(s=>(s.querySelector("h2")||{}).textContent).filter(Boolean))];
  cats.forEach((cat,i)=>{
    const b=document.createElement("button");b.type="button";b.className="qt-chip";b.textContent=cat;
    b.setAttribute("aria-pressed",i===0?"true":"false");
    b.addEventListener("click",()=>{active=i<2?"":cat;favOnly=i===1;
      chipsBox.querySelectorAll(".qt-chip").forEach(c=>c.setAttribute("aria-pressed",c===b?"true":"false"));apply();});
    chipsBox.appendChild(b);
  });
  function apply(){
    const q=qtNorm(input.value.trim());let shown=0;
    sections.forEach(sec=>{
      const title=(sec.querySelector("h2")||{}).textContent||"";
      let secShown=0;
      sec.querySelectorAll(".tool-card").forEach(card=>{
        const ok=(!active||title===active)&&(!favOnly||card.dataset.qtFav==="1")&&(!q||qtSearchMatch(card.textContent,q));
        card.style.display=ok?"":"none";if(ok){shown++;secShown++;}
      });
      sec.style.display=secShown?"":"none";
    });
    status.textContent=(q||active||favOnly)?("ظهرت "+shown+" أداة"):"";
  }
  input.addEventListener("input",apply);
  window.qtRefreshToolsSearch=apply;
}
function qtHeadline(){
  const first=document.querySelector("[data-result-rows] .row");
  return first?first.textContent.replace(/\s+/g," ").trim():"";
}
function qtInitCopyResult(){
  const form=document.querySelector("[data-calculator]");const row=document.querySelector(".qt-share-row");
  if(!form||!row||row.querySelector('[data-channel="copy-result"]'))return;
  const b=document.createElement("button");b.type="button";b.className="qt-share-btn";
  b.dataset.channel="copy-result";b.textContent="نسخ النتيجة";
  b.addEventListener("click",async()=>{
    const title=(document.querySelector("h1")||{}).textContent||document.title;
    const text=title+": "+qtHeadline();
    try{await navigator.clipboard.writeText(text);b.textContent="نُسخت ✅";setTimeout(()=>b.textContent="نسخ النتيجة",2000);}
    catch(e){b.textContent=text;}
  });
  row.appendChild(b);
}
function qtInitStickyResult(){
  const form=document.querySelector("[data-calculator]");const result=document.querySelector(".result");
  if(!form||!result||document.querySelector(".qt-sticky-result"))return;
  const bar=document.createElement("div");bar.className="qt-sticky-result";
  const txt=document.createElement("span");txt.className="qt-sticky-result-text";
  const btn=document.createElement("button");btn.type="button";btn.textContent="مشاركة";
  btn.addEventListener("click",()=>{
    const url=qtBuildShareUrl(form,location.href);
    const title=(document.querySelector("h1")||{}).textContent||document.title;
    const text=qtShareText(title,qtHeadline(),url);
    document.dispatchEvent(new CustomEvent("qt:share-click",{detail:{tool:form.dataset.calculator,channel:"sticky"}}));
    if(navigator.share){navigator.share({title,text,url}).catch(()=>{});}
    else window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank","noopener");
  });
  bar.append(txt,btn);document.body.appendChild(bar);document.body.classList.add("qt-has-sticky");
  let resultVisible=true;
  const update=()=>{txt.textContent=qtHeadline();bar.classList.toggle("qt-show",!resultVisible&&!!txt.textContent);};
  if("IntersectionObserver" in window){
    new IntersectionObserver(es=>{resultVisible=es[0].isIntersecting;update();}).observe(result);
  }
  form.addEventListener("input",()=>setTimeout(update,0));
  form.addEventListener("change",()=>setTimeout(update,0));
  setTimeout(update,300);
}
function qtInitPaidBadge(){
  document.querySelectorAll(".qt-hr-pack").forEach(box=>{
    if(box.querySelector(".qt-paid-badge"))return;
    const s=document.createElement("span");s.className="qt-paid-badge";s.textContent="منتج مدفوع · $29";
    box.prepend(s);
  });
}

/* ---- theme C «نعناعي مشرق»: favorites, reveal, result emphasis ---- */
function qtInitFavorites(){
  if(!document.getElementById("qtToolSearch"))return;
  let favs=new Set();
  try{favs=new Set(JSON.parse(localStorage.getItem("qt-favs-v1")||"[]"));}catch(e){}
  const save=()=>{try{localStorage.setItem("qt-favs-v1",JSON.stringify([...favs]));}catch(e){}};
  document.querySelectorAll(".tool-card").forEach(card=>{
    const link=card.querySelector('a[href^="/ar/tools/"]');
    if(!link)return;
    const key=new URL(link.href,location.origin).pathname;
    const paint=btn=>{const on=favs.has(key);card.dataset.qtFav=on?"1":"0";btn.textContent=on?"★":"☆";btn.setAttribute("aria-pressed",on?"true":"false");btn.setAttribute("aria-label",on?"إزالة من المفضلة":"إضافة إلى المفضلة");btn.title=on?"في المفضلة":"أضف للمفضلة";};
    const btn=document.createElement("button");
    btn.type="button";btn.className="qt-fav-btn";paint(btn);
    btn.addEventListener("click",()=>{
      if(favs.has(key))favs.delete(key);else favs.add(key);
      save();paint(btn);
      if(window.qtRefreshToolsSearch)window.qtRefreshToolsSearch();
    });
    card.appendChild(btn);
  });
}
function qtInitReveal(){
  if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  if(!("IntersectionObserver" in window))return;
  const els=document.querySelectorAll(".hero,.tool-card,.qt-hr-pack,.result,.sections .card");
  if(!els.length)return;
  document.documentElement.classList.add("qt-reveal");
  const io=new IntersectionObserver(entries=>{
    entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add("qt-in");io.unobserve(en.target);}});
  },{threshold:.08,rootMargin:"0px 0px -4% 0px"});
  els.forEach((el,i)=>{
    el.classList.add("qt-rv");
    if(el.classList.contains("tool-card"))el.style.transitionDelay=((i%6)*45)+"ms";
    io.observe(el);
  });
}
function qtInitResultPop(){
  const output=document.querySelector("[data-result-rows]");
  if(!output||!("MutationObserver" in window))return;
  if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  let timer=null,first=true;
  new MutationObserver(()=>{
    if(first){first=false;return;}
    clearTimeout(timer);
    timer=setTimeout(()=>{
      const strong=output.querySelector(".row strong");
      if(!strong)return;
      strong.classList.remove("qt-pop");void strong.offsetWidth;strong.classList.add("qt-pop");
    },60);
  }).observe(output,{childList:true});
}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",()=>{
  qtInitHeader();qtInitFavorites();qtInitToolsSearch();qtInitCopyResult();qtInitStickyResult();qtInitPaidBadge();qtInitReveal();qtInitResultPop();
});

/* ---- Phase 2: country, journey, what-if, PNG card, bottom nav, dark, PWA ---- */
const QT_COUNTRIES={
 kw:{name:"الكويت",cur:"د.ك",tools:["kuwait-end-of-service","kuwait-overtime"]},
 sa:{name:"السعودية",cur:"ر.س",tools:["saudi-end-of-service","saudi-overtime","saudi-gosi-net-salary","saudi-real-estate-tax"]},
 ae:{name:"الإمارات",cur:"د.إ",tools:["uae-end-of-service","uae-overtime"]},
 qa:{name:"قطر",cur:"ر.ق",tools:["qatar-end-of-service"]},
 om:{name:"عُمان",cur:"ر.ع",tools:["oman-end-of-service"]},
 bh:{name:"البحرين",cur:"د.ب",tools:["bahrain-end-of-service"]}
};
function qtCountry(){try{const c=localStorage.getItem("qt-country");return QT_COUNTRIES[c]?c:"kw";}catch(e){return "kw";}}
function qtSetCountry(c){try{localStorage.setItem("qt-country",c);}catch(e){}}
function qtSlugOf(href){try{return new URL(href,location.origin).pathname.split("/").filter(Boolean).pop()||"";}catch(e){return "";}}
function qtInitCountry(){
 const code=qtCountry(),info=QT_COUNTRIES[code];
 const bar=document.getElementById("qtCountryBar");
 if(bar){
  bar.innerHTML="";
  Object.entries(QT_COUNTRIES).forEach(([c,d])=>{
   const b=document.createElement("button");b.type="button";b.className="qt-country-btn";b.textContent=d.name;
   b.setAttribute("aria-pressed",c===code?"true":"false");
   b.addEventListener("click",()=>{qtSetCountry(c);location.reload();});
   bar.appendChild(b);
  });
  const hint=document.getElementById("qtCountryHint");
  if(hint)hint.textContent="أدوات "+info.name+" مميزة أولًا، والعملة المرجعية "+info.cur+". اختيارك محفوظ على جهازك.";
  document.querySelectorAll(".tool-card").forEach(card=>{
   const link=card.querySelector('a[href^="/ar/tools/"]');if(!link)return;
   const slug=qtSlugOf(link.href);
   if(info.tools.includes(slug)){
    card.classList.add("qt-country-match");
    if(!card.querySelector(".qt-country-badge")){
     const s=document.createElement("span");s.className="qt-country-badge";s.textContent="لدولتك · "+info.cur;card.appendChild(s);
    }
    const grid=card.parentElement;if(grid)grid.prepend(card);
   }
  });
  const eos=document.getElementById("qtJourneyEos");
  if(eos){eos.href="/ar/tools/"+info.tools[0];eos.textContent="نهاية الخدمة في "+info.name+" ←";}
 }
 const form=document.querySelector("[data-calculator]");
 if(form&&!document.querySelector(".qt-country-context")){
  const slug=form.dataset.calculator;
  const pageCountry=Object.entries(QT_COUNTRIES).find(([,d])=>d.tools.includes(slug));
  const box=document.createElement("div");box.className="qt-country-context";box.setAttribute("role","note");
  if(pageCountry&&pageCountry[0]!==code){
   box.innerHTML="دولتك المختارة <strong>"+info.name+" ("+info.cur+")</strong>، وهذه الأداة خاصة بـ<strong>"+pageCountry[1].name+"</strong>. <a href=\"/ar/tools/"+info.tools[0]+"\">افتح أداة نهاية الخدمة لدولتك ←</a>";
  }else{
   box.innerHTML="سياق دولتك: <strong>"+info.name+"</strong> · العملة المرجعية <strong>"+info.cur+"</strong>. غيّرها من <a href=\"/ar/tools\">فهرس الأدوات</a>.";
  }
  const layout=document.querySelector(".layout");
  if(layout)layout.before(box);
 }
}
function qtInitJourney(){
 const sec=document.getElementById("qtJourney");if(!sec)return;
 const fill=sec.querySelector(".qt-journey-fill");
 const steps=sec.querySelectorAll(".qt-journey-step");
 if("IntersectionObserver" in window){
  const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)e.target.classList.add("qt-in");});},{threshold:.35});
  steps.forEach(s=>io.observe(s));
 }else steps.forEach(s=>s.classList.add("qt-in"));
 const onScroll=()=>{
  const r=sec.getBoundingClientRect(),vh=innerHeight||800;
  const p=Math.min(1,Math.max(0,(vh-r.top)/(r.height+vh*.4)));
  if(fill)fill.style.transform="scaleX("+p+")";
 };
 addEventListener("scroll",onScroll,{passive:true});onScroll();
}
function qtParseHeadline(){
 const strong=document.querySelector("[data-result-rows] .row strong");
 const label=document.querySelector("[data-result-rows] .row span");
 if(!strong)return null;
 const raw=strong.textContent.replace(/,/g,"").trim();
 const m=raw.match(/-?\d+(?:\.\d+)?/);
 return{label:label?label.textContent.trim():"النتيجة",text:strong.textContent.trim(),value:m?parseFloat(m[0]):NaN};
}
function qtFmtDelta(d){
 const sign=d>0?"+":"";
 return sign+d.toLocaleString("en-US",{maximumFractionDigits:2});
}
function qtInitWhatIf(){
 const form=document.querySelector("[data-calculator]");const share=document.querySelector(".qt-share");
 if(!form||!share||document.querySelector(".qt-whatif"))return;
 const box=document.createElement("div");box.className="qt-whatif";
 box.innerHTML='<p class="qt-whatif-title">ماذا لو؟ قارن سيناريوهين</p><div class="qt-whatif-row"><button type="button" class="qt-share-btn" data-qt-save-a>احفظ الحالي كسيناريو أ</button><button type="button" class="qt-share-btn" data-qt-clear-a hidden>مسح المقارنة</button></div><p class="qt-whatif-out" aria-live="polite"></p>';
 share.appendChild(box);
 const out=box.querySelector(".qt-whatif-out"),save=box.querySelector("[data-qt-save-a]"),clear=box.querySelector("[data-qt-clear-a]");
 let a=null;
 const render=()=>{
  const b=qtParseHeadline();
  if(!a||!b){out.textContent=a?"":"احفظ نتيجة، ثم غيّر الأرقام لترى الفرق مباشرة.";return;}
  let delta="";
  if(isFinite(a.value)&&isFinite(b.value)){
   const d=b.value-a.value;
   const pct=a.value?(" ("+qtFmtDelta(d/Math.abs(a.value)*100)+"%)"):"";
   delta=" · الفرق: <strong>"+qtFmtDelta(d)+pct+"</strong>";
  }
  out.innerHTML="أ: <strong>"+a.text+"</strong><br>ب (الحالي): <strong>"+b.text+"</strong>"+delta;
 };
 save.addEventListener("click",()=>{a=qtParseHeadline();clear.hidden=false;save.textContent="تحديث سيناريو أ";render();});
 clear.addEventListener("click",()=>{a=null;clear.hidden=true;save.textContent="احفظ الحالي كسيناريو أ";render();});
 form.addEventListener("input",()=>setTimeout(render,0));
 form.addEventListener("change",()=>setTimeout(render,0));
 render();
}
function qtWrapText(ctx,text,x,y,maxW,lh,maxLines){
 const words=text.split(/\s+/);let line="",lines=0;
 for(const w of words){
  const test=line?line+" "+w:w;
  if(ctx.measureText(test).width>maxW&&line){ctx.fillText(line,x,y);y+=lh;line=w;lines++;if(lines>=maxLines)return y;}
  else line=test;
 }
 if(line)ctx.fillText(line,x,y);
 return y+lh;
}
function qtInitPngCard(){
 const form=document.querySelector("[data-calculator]");const row=document.querySelector(".qt-share-row");
 if(!form||!row||row.querySelector('[data-channel="png-card"]'))return;
 const b=document.createElement("button");b.type="button";b.className="qt-share-btn";
 b.dataset.channel="png-card";b.textContent="تنزيل بطاقة النتيجة";
 b.addEventListener("click",()=>{
  const title=(document.querySelector("h1")||{}).textContent||document.title;
  const head=qtParseHeadline();
  const rows=Array.from(document.querySelectorAll("[data-result-rows] .row")).slice(0,4)
   .map(r=>r.textContent.replace(/\s+/g," ").trim());
  const cv=document.createElement("canvas");cv.width=1080;cv.height=1350;
  const x=cv.getContext("2d");
  x.fillStyle="#EFFAF3";x.fillRect(0,0,1080,1350);
  x.fillStyle="#D7F4E5";x.beginPath();x.arc(950,90,300,0,7);x.fill();
  x.fillStyle="#FFE3D9";x.beginPath();x.arc(70,1240,260,0,7);x.fill();
  x.fillStyle="#06392C";x.font="900 54px 'IBM Plex Sans Arabic',sans-serif";x.textAlign="right";x.direction="rtl";
  x.fillText("QuickTiny",1000,110);
  x.fillStyle="#FF7A59";x.fillRect(880,132,120,10);
  x.fillStyle="#0B2B21";x.font="700 52px 'IBM Plex Sans Arabic',sans-serif";
  let y=qtWrapText(x,title,1000,240,920,72,3);
  x.fillStyle="#06392C";x.beginPath();x.roundRect(80,y+30,920,360,44);x.fill();
  x.fillStyle="#A7E8C8";x.font="700 36px 'IBM Plex Sans Arabic',sans-serif";
  x.fillText(head?head.label:"النتيجة",940,y+120);
  x.fillStyle="#FFFFFF";x.font="900 92px 'IBM Plex Sans Arabic',sans-serif";
  qtWrapText(x,head?head.text:"",940,y+240,860,110,2);
  x.fillStyle="#4C6E60";x.font="400 34px 'IBM Plex Sans Arabic',sans-serif";
  let ry=y+500;
  rows.slice(1).forEach(r=>{ry=qtWrapText(x,r,1000,ry,920,52,2)+14;});
  x.fillStyle="#046C4E";x.font="700 34px 'IBM Plex Sans Arabic',sans-serif";
  x.fillText("احسبها بنفسك مجانًا",1000,1240);
  x.fillStyle="#7FA294";x.font="400 30px sans-serif";x.direction="ltr";x.textAlign="left";
  x.fillText("quicktinyv2.vercel.app/ar/tools",80,1300);
  document.dispatchEvent(new CustomEvent("qt:share-click",{detail:{tool:form.dataset.calculator,channel:"png-card"}}));
  cv.toBlob(blob=>{
   if(!blob)return;
   const a=document.createElement("a");a.href=URL.createObjectURL(blob);
   a.download="quicktiny-"+form.dataset.calculator+".png";a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),4000);
   b.textContent="تم التنزيل ✓";setTimeout(()=>b.textContent="تنزيل بطاقة النتيجة",2200);
  },"image/png");
 });
 row.appendChild(b);
}
function qtInitDark(){
 let theme=null;
 try{theme=localStorage.getItem("qt-tools-theme");}catch(e){}
 if(theme!=="dark"&&theme!=="light"){
  theme=(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";
 }
 const apply=t=>{
  document.documentElement.dataset.qtTheme=t;
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=t==="dark"?"#06231B":"#EFFAF3";
 };
 apply(theme);
 const nav=document.querySelector(".qt-topnav");
 if(nav&&!nav.querySelector(".qt-dark-btn")){
  const b=document.createElement("button");b.type="button";b.className="qt-dark-btn";
  const paint=()=>{b.textContent=document.documentElement.dataset.qtTheme==="dark"?"☀ فاتح":"☾ ليلي";
   b.setAttribute("aria-pressed",document.documentElement.dataset.qtTheme==="dark"?"true":"false");};
  paint();
  b.addEventListener("click",()=>{
   const next=document.documentElement.dataset.qtTheme==="dark"?"light":"dark";
   try{localStorage.setItem("qt-tools-theme",next);}catch(e){}
   apply(next);paint();
  });
  nav.appendChild(b);
 }
}
function qtInitBottomNav(){
 if(document.querySelector(".qt-bottom-nav"))return;
 const onIndex=!!document.getElementById("qtToolSearch");
 const nav=document.createElement("nav");nav.className="qt-bottom-nav";nav.setAttribute("aria-label","التنقل السريع");
 nav.innerHTML='<a href="/ar"><span aria-hidden="true">⌂</span>الرئيسية</a><a href="/ar/tools"'+(onIndex?' aria-current="page"':"")+'><span aria-hidden="true">▦</span>الأدوات</a><button type="button" data-qt-nav-search><span aria-hidden="true">⌕</span>بحث</button><button type="button" data-qt-nav-fav><span aria-hidden="true">★</span>المفضلة</button>';
 document.body.appendChild(nav);document.body.classList.add("qt-has-bottom-nav");
 nav.querySelector("[data-qt-nav-search]").addEventListener("click",()=>{
  const input=document.getElementById("qtToolSearch");
  if(input){input.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(()=>input.focus(),350);}
  else location.href="/ar/tools#qtToolSearch";
 });
 nav.querySelector("[data-qt-nav-fav]").addEventListener("click",()=>{
  if(onIndex)qtActivateFavChip();else location.href="/ar/tools?fav=1";
 });
 if(onIndex&&new URLSearchParams(location.search).get("fav")==="1")setTimeout(qtActivateFavChip,50);
 if(onIndex&&location.hash==="#qtToolSearch"){
  const input=document.getElementById("qtToolSearch");
  if(input)setTimeout(()=>{input.scrollIntoView({block:"center"});input.focus();},300);
 }
}
function qtActivateFavChip(){
 const chips=document.querySelectorAll("#qtChips .qt-chip");
 chips.forEach(c=>{if(c.textContent.includes("المفضلة"))c.click();});
 const input=document.getElementById("qtToolSearch");
 if(input)input.scrollIntoView({behavior:"smooth",block:"center"});
}
let qtInstallPrompt=null;
if(typeof window!=="undefined")addEventListener("beforeinstallprompt",e=>{e.preventDefault();qtInstallPrompt=e;qtShowInstallHint();});
function qtShowInstallHint(){
 if(!document.getElementById("qtToolSearch"))return;
 try{if(localStorage.getItem("qt-install-dismissed")==="1")return;}catch(e){}
 if(document.querySelector(".qt-install-hint"))return;
 const isIos=/iphone|ipad|ipod/i.test(navigator.userAgent);
 if(!qtInstallPrompt&&!isIos)return;
 if(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)return;
 const box=document.createElement("div");box.className="qt-install-hint";box.setAttribute("role","note");
 box.innerHTML="<span>ثبّت QuickTiny على جوالك للوصول السريع للأدوات.</span>"+
  (qtInstallPrompt?'<button type="button" class="qt-install-btn">تثبيت</button>':"<span class=\"qt-install-ios\">من زر المشاركة اختر «إضافة إلى الشاشة الرئيسية»</span>")+
  '<button type="button" class="qt-install-x" aria-label="إغلاق">×</button>';
 const search=document.querySelector(".qt-tools-search");
 if(search)search.after(box);else document.querySelector("main").prepend(box);
 const btn=box.querySelector(".qt-install-btn");
 if(btn)btn.addEventListener("click",async()=>{qtInstallPrompt.prompt();await qtInstallPrompt.userChoice;box.remove();});
 box.querySelector(".qt-install-x").addEventListener("click",()=>{
  try{localStorage.setItem("qt-install-dismissed","1");}catch(e){}box.remove();
 });
}
function qtInitPwa(){
 if(!document.querySelector('link[rel="manifest"]')){
  const l=document.createElement("link");l.rel="manifest";l.href="/manifest.webmanifest";document.head.appendChild(l);
 }
 if(!document.querySelector('meta[name="theme-color"]')){
  const m=document.createElement("meta");m.name="theme-color";m.content="#EFFAF3";document.head.appendChild(m);
 }
 if("serviceWorker" in navigator&&location.protocol==="https:"){
  navigator.serviceWorker.register("/ar/tools/sw.js",{scope:"/ar/tools/"}).catch(()=>{});
 }
 qtShowInstallHint();
}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",()=>{
 qtInitDark();qtInitCountry();qtInitJourney();qtInitWhatIf();qtInitPngCard();qtInitBottomNav();qtInitPwa();
});

/* ---- Phase 3: palette, recent/history, finder, synonyms, print, embed ---- */
const QT_CATALOG=[["net-salary", "حاسبة صافي الراتب"], ["rent-affordability", "قدرة تحمل الإيجار"], ["debt-payoff", "خطة سداد الديون"], ["emergency-fund", "صندوق الطوارئ"], ["kuwait-end-of-service", "نهاية الخدمة في الكويت"], ["saudi-end-of-service", "حاسبة مكافأة نهاية الخدمة في السعودية"], ["uae-end-of-service", "حاسبة مكافأة نهاية الخدمة في الإمارات"], ["qatar-end-of-service", "حاسبة مكافأة نهاية الخدمة في قطر"], ["oman-end-of-service", "حاسبة مكافأة نهاية الخدمة في عُمان"], ["bahrain-end-of-service", "حاسبة مكافأة نهاية الخدمة في البحرين لغير البحرينيين"], ["saudi-overtime", "حاسبة العمل الإضافي في السعودية"], ["annual-leave-payout", "حاسبة بدل الإجازة السنوية غير المستخدمة"], ["saudi-gosi-net-salary", "حاسبة خصم التأمينات الاجتماعية وصافي الراتب في السعودية"], ["salary-converter", "حاسبة تحويل الراتب بالساعة واليوم والشهر والسنة"], ["notice-period-last-day", "حاسبة فترة الإشعار وآخر يوم عمل"], ["kuwait-overtime", "حاسبة العمل الإضافي في الكويت"], ["uae-overtime", "حاسبة العمل الإضافي في الإمارات"], ["annual-leave-accrual", "حاسبة أيام الإجازة السنوية المستحقة"], ["sick-leave-pay", "حاسبة بدل الإجازة المرضية"], ["probation-end-date", "حاسبة نهاية فترة التجربة"], ["loan-installment", "حاسبة قسط القرض الشخصي"], ["car-finance", "حاسبة تمويل السيارة والتكلفة الكاملة"], ["mortgage", "حاسبة التمويل العقاري والقسط الشهري"], ["debt-burden-ratio", "حاسبة نسبة الاستقطاع وأقصى قسط شهري"], ["credit-card-payoff", "حاسبة سداد بطاقة الائتمان"], ["loan-early-settlement", "حاسبة السداد المبكر للقرض وتوفير الفائدة"], ["lease-vs-buy-car", "حاسبة تأجير السيارة مقابل شرائها"], ["compound-investment", "حاسبة الاستثمار والنمو المركب"], ["savings-goal", "حاسبة هدف الادخار والمبلغ الشهري المطلوب"], ["roi-calculator", "حاسبة العائد على الاستثمار ROI"], ["dividend-yield", "حاسبة عائد توزيعات الأرباح"], ["stock-average-cost", "حاسبة متوسط تكلفة السهم"], ["discount-calculator", "حاسبة الخصم والسعر بعد الخصم"], ["bill-split", "حاسبة تقسيم الفاتورة والإكرامية"], ["fuel-trip-cost", "حاسبة تكلفة وقود الرحلة"], ["car-depreciation", "حاسبة إهلاك قيمة السيارة"], ["inflation-purchasing-power", "حاسبة التضخم والقوة الشرائية"], ["currency-converter", "حاسبة تحويل العملات بسعر تدخله"], ["saudi-real-estate-tax", "حاسبة ضريبة التصرفات العقارية في السعودية"], ["rental-yield", "حاسبة العائد الإيجاري للعقار"], ["property-flip-profit", "حاسبة ربح شراء وتجديد وبيع العقار"], ["rent-vs-buy-home", "حاسبة الإيجار مقابل شراء منزل"], ["zakat-money", "حاسبة زكاة المال والنصاب"], ["zakat-gold", "حاسبة زكاة الذهب حسب العيار"], ["gold-value", "حاسبة قيمة الذهب حسب العيار والمصنعية"], ["vat-gulf", "حاسبة ضريبة القيمة المضافة في الخليج"], ["profit-margin", "حاسبة هامش الربح ونسبة الزيادة"], ["break-even", "حاسبة نقطة التعادل للمشاريع"], ["invoice-total", "حاسبة إجمالي الفاتورة مع الخصم والضريبة"], ["ecommerce-profit-per-order", "حاسبة ربح الطلب في التجارة الإلكترونية"], ["volumetric-shipping-weight", "حاسبة الوزن الحجمي وتكلفة الشحن"], ["import-landed-cost", "حاسبة تكلفة الاستيراد الكاملة للوحدة"], ["freelancer-hourly-rate", "حاسبة سعر ساعة العمل الحر"], ["project-pricing", "حاسبة تسعير المشروع أو الخدمة"], ["employee-total-cost", "حاسبة تكلفة الموظف الكاملة على الشركة"], ["inventory-reorder-point", "حاسبة نقطة إعادة طلب المخزون"], ["youtube-earnings-estimator", "حاسبة تقدير أرباح يوتيوب حسب RPM"], ["ad-metrics-cpm-cpc-ctr", "حاسبة CPM وCPC وCTR وتكلفة التحويل"], ["roas-ad-profit", "حاسبة ROAS وربح الإعلان"], ["cac-ltv", "حاسبة تكلفة اكتساب العميل والقيمة الدائمة CAC وLTV"]];
const QT_SYNONYMS=[
 ["مكافاه","نهايه خدمه","نهاية خدمة","مخالصه","مخالصة","حقوقي","تصفيه","تصفية"],
 ["قسط","تمويل","سلفه","سلفة","دين","مديونيه"],
 ["راتب","معاش","مرتب","صافي","خصم","استقطاع"],
 ["ايجار","إيجار","شقه","شقة","سكن","بيت","منزل"],
 ["سياره","سيارة","عربيه","مركبه"],
 ["ذهب","عيار","مصنعيه","مصنعية"],
 ["زكاه","زكاة","نصاب"],
 ["ضريبه","ضريبة","فات","قيمه مضافه"],
 ["اجازه","إجازة","عطله","مرضيه","مرضية"],
 ["ادخار","توفير","تحويش","صندوق طوارئ"],
 ["استثمار","اسهم","أسهم","توزيعات","عائد"],
 ["خصم","تخفيض","تنزيلات","عرض"],
 ["شحن","وزن حجمي","استيراد","جمارك"],
 ["عمل اضافي","اوفر تايم","overtime","ساعات زياده"],
 ["استقاله","استقالة","انهاء","إنهاء","فتره اشعار","فترة إشعار"],
 ["تأمينات","تامينات","gosi","ساند"],
 ["بطاقه","بطاقة","فيزا","ائتمان"],
 ["مشروع","تسعير","عمل حر","فريلانسر","سعر الساعه"]
];
function qtExpandQuery(q){
 const nq=qtNorm(q);const terms=new Set([nq]);
 QT_SYNONYMS.forEach(group=>{
  const ng=group.map(qtNorm);
  if(ng.some(t=>nq.includes(t)||t.includes(nq)&&nq.length>2))ng.forEach(t=>terms.add(t));
 });
 return [...terms].filter(Boolean);
}
function qtSearchMatch(text,q){
 if(!q)return true;
 const nt=qtNorm(text);
 return qtExpandQuery(q).some(t=>nt.includes(t));
}
function qtStoreGet(k,d){try{const v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v;}catch(e){return d;}}
function qtStoreSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function qtToolTitle(slug){const f=QT_CATALOG.find(t=>t[0]===slug);return f?f[1]:slug;}
function qtRecordRecent(){
 const form=document.querySelector("[data-calculator]");if(!form)return;
 const slug=form.dataset.calculator;
 let list=qtStoreGet("qt-recent-tools",[]).filter(s=>s!==slug);
 list.unshift(slug);qtStoreSet("qt-recent-tools",list.slice(0,8));
}
function qtInitRecent(){
 if(!document.getElementById("qtToolSearch"))return;
 const recent=qtStoreGet("qt-recent-tools",[]).filter(s=>QT_CATALOG.some(t=>t[0]===s));
 if(!recent.length||document.querySelector(".qt-recent"))return;
 const sec=document.createElement("section");sec.className="qt-recent";sec.setAttribute("aria-label","أدوات استخدمتها مؤخرًا");
 sec.innerHTML="<h2>استخدمتها مؤخرًا</h2><div class=\"qt-recent-row\">"+
  recent.map(s=>'<a class="qt-recent-chip" href="/ar/tools/'+s+'">'+qtToolTitle(s)+"</a>").join("")+"</div>";
 const anchor=document.querySelector(".qt-country")||document.querySelector(".qt-tools-search");
 if(anchor)anchor.after(sec);
}
function qtInitHistory(){
 const form=document.querySelector("[data-calculator]");const share=document.querySelector(".qt-share");
 if(!form||!share||document.querySelector(".qt-history"))return;
 const slug=form.dataset.calculator,key="qt-history-"+slug;
 const box=document.createElement("div");box.className="qt-history";
 box.innerHTML='<div class="qt-history-head"><p class="qt-whatif-title">آخر حساباتك على هذه الأداة</p><button type="button" class="qt-share-btn" data-qt-history-clear>مسح السجل</button></div><ul class="qt-history-list"></ul><p class="qt-history-note">محفوظة على جهازك فقط، ولا تُرسل لأي خادم.</p>';
 share.appendChild(box);
 const listEl=box.querySelector(".qt-history-list");
 const render=()=>{
  const items=qtStoreGet(key,[]);
  listEl.innerHTML=items.length?items.map(i=>"<li><strong>"+i.head+"</strong><span>"+i.when+"</span></li>").join(""):"<li>غيّر أي رقم وستُحفظ النتيجة هنا تلقائيًا.</li>";
 };
 box.querySelector("[data-qt-history-clear]").addEventListener("click",()=>{qtStoreSet(key,[]);render();});
 let timer=null;
 const save=()=>{
  const head=qtHeadline();if(!head)return;
  const items=qtStoreGet(key,[]);
  if(items[0]&&items[0].head===head)return;
  items.unshift({head,when:new Date().toLocaleString("ar",{dateStyle:"medium",timeStyle:"short"})});
  qtStoreSet(key,items.slice(0,5));render();
 };
 form.addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(save,900);});
 form.addEventListener("change",()=>{clearTimeout(timer);timer=setTimeout(save,400);});
 render();
}
function qtEsc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function qtHighlight(title,q){
 if(!q)return qtEsc(title);
 const nt=qtNorm(title);
 for(const t of qtExpandQuery(q)){
  const i=nt.indexOf(t);
  if(i>=0&&t.length>1)return qtEsc(title.slice(0,i))+"<mark>"+qtEsc(title.slice(i,i+t.length))+"</mark>"+qtEsc(title.slice(i+t.length));
 }
 return qtEsc(title);
}
let qtPaletteOpen=null;
function qtInitPalette(){
 if(document.querySelector(".qt-palette-btn"))return;
 const nav=document.querySelector(".qt-topnav");
 if(nav){
  const b=document.createElement("button");b.type="button";b.className="qt-palette-btn";
  b.innerHTML="بحث سريع <kbd>/</kbd>";b.setAttribute("aria-haspopup","dialog");
  b.addEventListener("click",()=>qtOpenPalette());nav.prepend(b);
 }
 const overlay=document.createElement("div");overlay.className="qt-palette-overlay";overlay.hidden=true;
 overlay.innerHTML='<div class="qt-palette" role="dialog" aria-modal="true" aria-label="بحث سريع عن أداة">'+
  '<div class="qt-palette-head"><input type="search" class="qt-palette-input" placeholder="ابحث بالعربي أو بالعامية… مثال: مخالصة، قسط سيارة" aria-label="ابحث عن أداة" autocomplete="off"><button type="button" class="qt-palette-x" aria-label="إغلاق البحث">×</button></div>'+
  '<div class="qt-palette-list" role="listbox" aria-label="نتائج البحث"></div>'+
  '<p class="qt-palette-hint">↑ ↓ للتنقل · Enter للفتح · Esc للإغلاق</p></div>';
 document.body.appendChild(overlay);
 const input=overlay.querySelector(".qt-palette-input"),list=overlay.querySelector(".qt-palette-list");
 let items=[],active=0,lastFocus=null;
 const favs=()=>qtStoreGet("qt-favs-v1",[]).map(p=>String(p).split("/").filter(Boolean).pop());
 const render=()=>{
  const q=input.value.trim();let groups=[];
  if(!q){
   const f=favs().filter(s=>QT_CATALOG.some(t=>t[0]===s));
   const r=qtStoreGet("qt-recent-tools",[]).filter(s=>QT_CATALOG.some(t=>t[0]===s));
   if(f.length)groups.push(["المفضلة",f]);
   if(r.length)groups.push(["استخدمتها مؤخرًا",r]);
   groups.push(["كل الأدوات",QT_CATALOG.map(t=>t[0])]);
  }else{
   groups=[["النتائج",QT_CATALOG.filter(t=>qtSearchMatch(t[1]+" "+t[0].replace(/-/g," "),q)).map(t=>t[0])]];
  }
  items=[];let htmlOut="";
  groups.forEach(([label,slugs])=>{
   const uniq=[...new Set(slugs)].filter(s=>!items.includes(s));
   if(!uniq.length)return;
   htmlOut+='<p class="qt-palette-group">'+label+"</p>";
   uniq.forEach(s=>{
    const idx=items.length;items.push(s);
    htmlOut+='<a role="option" id="qt-pal-'+idx+'" aria-selected="'+(idx===active)+'" class="qt-palette-item'+(idx===active?" qt-active":"")+'" href="/ar/tools/'+s+'">'+qtHighlight(qtToolTitle(s),q)+"</a>";
   });
  });
  list.innerHTML=htmlOut||'<p class="qt-palette-empty">ما لقينا أداة بهالاسم. جرّب كلمة ثانية مثل: راتب، قسط، ذهب.</p>';
  input.setAttribute("aria-activedescendant",items.length?"qt-pal-"+active:"");
 };
 const setActive=i=>{
  if(!items.length)return;
  active=(i+items.length)%items.length;render();
  const el=document.getElementById("qt-pal-"+active);if(el)el.scrollIntoView({block:"nearest"});
 };
 const close=()=>{overlay.hidden=true;document.body.classList.remove("qt-palette-lock");if(lastFocus)lastFocus.focus();};
 qtPaletteOpen=()=>{
  lastFocus=document.activeElement;overlay.hidden=false;document.body.classList.add("qt-palette-lock");
  input.value="";active=0;render();setTimeout(()=>input.focus(),30);
 };
 overlay.querySelector(".qt-palette-x").addEventListener("click",close);
 overlay.addEventListener("click",e=>{if(e.target===overlay)close();});
 input.addEventListener("input",()=>{active=0;render();});
 input.addEventListener("keydown",e=>{
  if(e.key==="ArrowDown"){e.preventDefault();setActive(active+1);}
  else if(e.key==="ArrowUp"){e.preventDefault();setActive(active-1);}
  else if(e.key==="Enter"&&items[active]){e.preventDefault();location.href="/ar/tools/"+items[active];}
  else if(e.key==="Escape"){e.preventDefault();close();}
 });
 document.addEventListener("keydown",e=>{
  const tag=(document.activeElement||{}).tagName;
  if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(tag||"")){e.preventDefault();qtOpenPalette();}
  if(e.key==="Escape"&&!overlay.hidden)close();
 });
 const navSearch=document.querySelector("[data-qt-nav-search]");
 if(navSearch)navSearch.addEventListener("click",e=>{e.stopImmediatePropagation();e.preventDefault();qtOpenPalette();},true);
}
function qtOpenPalette(){if(qtPaletteOpen)qtPaletteOpen();}
const QT_FINDER=[
 {label:"راتبي وحقوقي",icon:"◈",next:[
   {label:"نهاية الخدمة / المخالصة",country:true},
   {label:"صافي الراتب بعد الخصم",slug:"net-salary"},
   {label:"إجازاتي وبدلاتها",slug:"annual-leave-payout"},
   {label:"العمل الإضافي",countryOvertime:true}]},
 {label:"قسط أو دين",icon:"◎",next:[
   {label:"قسط قرض شخصي",slug:"loan-installment"},
   {label:"تمويل سيارة",slug:"car-finance"},
   {label:"تمويل عقاري",slug:"mortgage"},
   {label:"أقدر أتحمل قسط إضافي؟",slug:"debt-burden-ratio"}]},
 {label:"ادخار واستثمار",icon:"⬢",next:[
   {label:"هدف ادخار",slug:"savings-goal"},
   {label:"صندوق طوارئ",slug:"emergency-fund"},
   {label:"نمو استثمار شهري",slug:"compound-investment"},
   {label:"زكاة مالي أو ذهبي",slug:"zakat-money"}]},
 {label:"شغلي ومشروعي",icon:"⬣",next:[
   {label:"هامش الربح",slug:"profit-margin"},
   {label:"نقطة التعادل",slug:"break-even"},
   {label:"ربح طلب متجر",slug:"ecommerce-profit-per-order"},
   {label:"سعر ساعة العمل الحر",slug:"freelancer-hourly-rate"}]}
];
function qtInitFinder(){
 if(!document.getElementById("qtToolSearch")||document.querySelector(".qt-finder"))return;
 const sec=document.createElement("section");sec.className="qt-finder";sec.setAttribute("aria-label","مرشد اختيار الأداة");
 sec.innerHTML='<h2>شو بدك تحسب؟</h2><p>ثلاث لمسات ونوصلك للأداة الصح.</p><div class="qt-finder-body"></div>';
 const anchor=document.querySelector(".qt-country")||document.querySelector(".qt-tools-search");
 if(anchor)anchor.before(sec);else document.querySelector("main").prepend(sec);
 const body=sec.querySelector(".qt-finder-body");
 const step1=()=>{
  body.innerHTML='<div class="qt-finder-grid" role="group" aria-label="اختر الموضوع">'+
   QT_FINDER.map((c,i)=>'<button type="button" class="qt-finder-card" data-i="'+i+'"><span aria-hidden="true">'+c.icon+"</span>"+c.label+"</button>").join("")+"</div>";
  body.querySelectorAll("[data-i]").forEach(b=>b.addEventListener("click",()=>step2(QT_FINDER[+b.dataset.i])));
 };
 const step2=cat=>{
  body.innerHTML='<button type="button" class="qt-finder-back">← رجوع</button><div class="qt-finder-grid" role="group" aria-label="اختر الحالة">'+
   cat.next.map((n,i)=>'<button type="button" class="qt-finder-card" data-i="'+i+'">'+n.label+"</button>").join("")+"</div>";
  body.querySelector(".qt-finder-back").addEventListener("click",step1);
  body.querySelectorAll("[data-i]").forEach(b=>b.addEventListener("click",()=>{
   const n=cat.next[+b.dataset.i];
   if(n.slug){location.href="/ar/tools/"+n.slug;return;}
   step3(n);
  }));
 };
 const step3=n=>{
  body.innerHTML='<button type="button" class="qt-finder-back">← رجوع</button><p class="qt-finder-q">بأي دولة؟</p><div class="qt-finder-grid" role="group" aria-label="اختر الدولة">'+
   Object.entries(QT_COUNTRIES).map(([c,d])=>'<button type="button" class="qt-finder-card" data-c="'+c+'">'+d.name+"</button>").join("")+"</div>";
  body.querySelector(".qt-finder-back").addEventListener("click",step1);
  body.querySelectorAll("[data-c]").forEach(b=>b.addEventListener("click",()=>{
   const c=b.dataset.c;qtSetCountry(c);
   const slug=n.countryOvertime?(QT_COUNTRIES[c].tools.find(s=>s.includes("overtime"))||QT_COUNTRIES[c].tools[0]):QT_COUNTRIES[c].tools[0];
   location.href="/ar/tools/"+slug;
  }));
 };
 step1();
}
function qtInitPrint(){
 const form=document.querySelector("[data-calculator]");const row=document.querySelector(".qt-share-row");
 if(!form||!row||row.querySelector('[data-channel="print"]'))return;
 const b=document.createElement("button");b.type="button";b.className="qt-share-btn";
 b.dataset.channel="print";b.textContent="طباعة / حفظ PDF";
 b.addEventListener("click",()=>window.print());
 row.appendChild(b);
}
function qtInitEmbed(){
 if(!document.getElementById("qtToolSearch")||document.querySelector(".qt-embed"))return;
 const sec=document.createElement("section");sec.className="qt-embed";sec.setAttribute("aria-label","تضمين أداة في موقعك");
 sec.innerHTML='<h2>عندك مدونة أو موقع؟ ضمّن أي حاسبة مجانًا</h2><p>انسخ الكود والصقه بصفحتك، وبيظهر لزوارك زر يفتح الحاسبة عندنا مع رابط لموقعك يفيدك بالزيارات.</p>'+
  '<label class="qt-embed-label" for="qtEmbedTool">اختر الأداة</label><select id="qtEmbedTool" class="qt-embed-select">'+
  QT_CATALOG.map(t=>'<option value="'+t[0]+'">'+qtEsc(t[1])+"</option>").join("")+"</select>"+
  '<label class="qt-embed-label" for="qtEmbedCode">كود التضمين</label><textarea id="qtEmbedCode" class="qt-embed-code" rows="4" readonly dir="ltr"></textarea>'+
  '<button type="button" class="qt-install-btn" data-qt-embed-copy>نسخ الكود</button> <span class="qt-embed-status" aria-live="polite"></span>';
 const main=document.querySelector("main");if(main)main.appendChild(sec);
 const sel=sec.querySelector("#qtEmbedTool"),code=sec.querySelector("#qtEmbedCode"),status=sec.querySelector(".qt-embed-status");
 const render=()=>{
  const slug=sel.value,title=qtToolTitle(slug);
  code.value='<div style="border:1.5px solid #D2EBDB;border-radius:20px;padding:20px;font-family:sans-serif;text-align:center;background:#EFFAF3">\n'+
   '  <p style="margin:0 0 12px;font-weight:700;color:#0B2B21">'+title+'</p>\n'+
   '  <a href="https://quicktinyv2.vercel.app/ar/tools/'+slug+'" target="_blank" rel="noopener" style="display:inline-block;background:#059669;color:#fff;padding:12px 26px;border-radius:999px;text-decoration:none;font-weight:700">احسبها مجانًا في QuickTiny</a>\n</div>';
 };
 sel.addEventListener("change",render);render();
 sec.querySelector("[data-qt-embed-copy]").addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(code.value);status.textContent="نُسخ الكود ✓";}
  catch(e){code.select();status.textContent="حدد الكود وانسخه يدويًا.";}
 });
}
function qtInitPerfA11y(){
 document.querySelectorAll("img:not([loading])").forEach((img,i)=>{
  if(i>0){img.loading="lazy";img.decoding="async";}
 });
 document.querySelectorAll("iframe:not([loading])").forEach(f=>{f.loading="lazy";});
}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",()=>{
 qtRecordRecent();qtInitPalette();qtInitFinder();qtInitRecent();qtInitHistory();qtInitPrint();qtInitEmbed();qtInitPerfA11y();
});

/* QuickTiny unify layer loader 2026-12-24 */
(function(){if(window.__qtUnifyLoad)return;window.__qtUnifyLoad=1;
var l=document.createElement("link");l.rel="stylesheet";l.href="/assets/qt-unify.css?v=color603010-20261224";document.head.appendChild(l);
var s=document.createElement("script");s.src="/assets/qt-unify.js?v=color603010-20261224";s.defer=true;document.body?document.body.appendChild(s):document.addEventListener("DOMContentLoaded",function(){document.body.appendChild(s)});})();
