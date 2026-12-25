/* QuickTiny English calculators — mirror of live /ar/tools/assets/calculators.js (fetched 2026-12-24).
   Same formulas; English result labels and UI. Scenario links omitted until EN scenario pages exist. */
"use strict";
const n=(v,d=0)=>{const x=Number(v);return Number.isFinite(x)?x:d};
const money=v=>Math.max(0,n(v));
const pct=v=>n(v)/100;
function amortizing(principal,annualRate,months){principal=money(principal);months=Math.max(1,Math.round(n(months,1)));const r=pct(annualRate)/12;const payment=r===0?principal/months:principal*r/(1-Math.pow(1+r,-months));return{payment,total:payment*months,cost:payment*months-principal,months}}
const Calculators={
"saudi-end-of-service":v=>{const salary=money(v.salary),years=money(v.years);const base=salary*(.5*Math.min(years,5)+Math.max(years-5,0));let factor=1;if(v.reason==="resign")factor=years<2?0:years<=5?1/3:years<10?2/3:1;return[["Estimated end-of-service gratuity",base*factor,"money"],["Gratuity before the resignation percentage",base,"money"],["Entitlement percentage applied",factor*100,"percent"]]},
"uae-end-of-service":v=>{const basic=money(v.basic),years=money(v.years);const days=years<1?0:21*Math.min(years,5)+30*Math.max(years-5,0);const raw=basic/30*days;const cap=basic*24;return[["Estimated end-of-service gratuity",Math.min(raw,cap),"money"],["Days of wage due",days,"number"],["Basic daily wage",basic/30,"money"],["Cap (two years' wage)",cap,"money"]]},
"kuwait-end-of-service":v=>{const salary=money(v.salary),years=money(v.years),divisor=Math.max(1,n(v.divisor,26));const raw=salary/divisor*(15*Math.min(years,5)+divisor*Math.max(years-5,0));const capped=Math.min(raw,salary*18);let factor=1;if(v.reason==="resign")factor=years<3?0:years<5?.5:years<10?2/3:1;return[["Estimated end-of-service gratuity",capped*factor,"money"],["Gratuity before the resignation percentage",capped,"money"],["Entitlement percentage applied",factor*100,"percent"],["Cap (18 months' wage)",salary*18,"money"]]},
"saudi-overtime":v=>{const basic=money(v.basic),hours=money(v.hours),monthlyHours=Math.max(1,n(v.monthlyHours,208));const hourly=basic/monthlyHours;return[["Overtime pay",hourly*1.5*hours,"money"],["Basic hourly wage",hourly,"money"],["Overtime hourly rate",hourly*1.5,"money"]]},
"annual-leave-payout":v=>{const salary=money(v.salary),days=money(v.days),divisor=Math.max(1,n(v.divisor,30));return[["Estimated leave payout",salary/divisor*days,"money"],["Daily wage used",salary/divisor,"money"]]},
"net-salary":v=>{const gross=money(v.gross)+money(v.allowances);const deductions=gross*pct(v.deductionRate)+money(v.fixedDeductions);return[["Estimated net salary",gross-deductions,"money"],["Gross salary before deductions",gross,"money"],["Total deductions",deductions,"money"]]},
"loan-installment":v=>{const p=money(v.principal),months=Math.max(1,Math.round(n(v.years,1)*12));let payment,total;if(v.type==="flat"){total=p*(1+pct(v.rate)*n(v.years));payment=total/months}else{const a=amortizing(p,v.rate,months);payment=a.payment;total=a.total}return[["Monthly instalment",payment,"money"],["Total amount repaid",total,"money"],["Finance cost",total-p,"money"],["Number of instalments",months,"number"]]},
"car-finance":v=>{const price=money(v.price),down=money(v.down),fees=money(v.fees),financed=Math.max(0,price-down);const a=amortizing(financed,v.rate,n(v.years)*12);return[["Monthly instalment",a.payment,"money"],["Amount financed",financed,"money"],["Total car cost",down+fees+a.total,"money"],["Finance cost and fees",a.cost+fees,"money"]]},
"mortgage":v=>{const price=money(v.price),down=price*pct(v.downRate),financed=Math.max(0,price-down);const a=amortizing(financed,v.rate,n(v.years)*12);return[["Monthly instalment",a.payment,"money"],["Down payment",down,"money"],["Amount financed",financed,"money"],["Total finance cost",a.cost,"money"],["Total you will pay",down+a.total,"money"]]},
"debt-payoff":v=>{let balance=money(v.balance);const payment=money(v.payment),r=pct(v.rate)/12;if(payment<=balance*r)return[["Result",0,"text:The instalment does not cover the monthly interest; increase the instalment or lower the rate"],["Current monthly interest",balance*r,"money"]];let months=0,interest=0;while(balance>0.005&&months<1200){const i=balance*r;interest+=i;balance+=i-Math.min(payment,balance+i);months++}return[["Months until payoff",months,"number"],["Total interest",interest,"money"],["Total paid",money(v.balance)+interest,"money"],["Period in years (approx.)",months/12,"number"]]},
"zakat-money":v=>{const net=Math.max(0,money(v.cash)+money(v.assets)-money(v.debts));const nisab=money(v.goldPrice)*Math.max(0,n(v.nisabGrams,85));const due=net>=nisab&&nisab>0?net*pct(v.rate):0;return[["Estimated zakat",due,"money"],["Net zakatable money",net,"money"],["Nisab value used",nisab,"money"],["Has it reached the nisab?",0,net>=nisab&&nisab>0?"text:Yes":"text:No"]]},
"zakat-gold":v=>{const grams=money(v.grams),karat=Math.min(24,money(v.karat)),pure=grams*karat/24,value=pure*money(v.goldPrice),nisab=Math.max(0,n(v.nisabGrams,85));const due=pure>=nisab?value*pct(v.rate):0;return[["Estimated gold zakat",due,"money"],["Pure 24-karat weight",pure,"grams"],["Gold value",value,"money"],["Has it reached the nisab?",0,pure>=nisab?"text:Yes":"text:No"]]},
"vat-gulf":v=>{const amount=money(v.amount),rate=pct(v.rate);let net,tax,total;if(v.mode==="remove"){total=amount;net=amount/(1+rate);tax=total-net}else{net=amount;tax=amount*rate;total=amount+tax}return[["Total including tax",total,"money"],["Amount before tax",net,"money"],["VAT amount",tax,"money"]]},
"saudi-real-estate-tax":v=>{const price=money(v.price),tax=price*pct(v.rate),support=Math.min(tax,money(v.support));return[["Real estate transaction tax after the support entered",tax-support,"money"],["Tax before support",tax,"money"],["Support applied in the calculation",support,"money"],["Property price + net tax",price+tax-support,"money"]]},
"rent-affordability":v=>{const income=money(v.income),rent=money(v.rent),debts=money(v.debts),limit=income*pct(v.limitRate);return[["Rent as a share of income",income?rent/income*100:0,"percent"],["Rent guideline limit",limit,"money"],["Remaining after rent and commitments",income-rent-debts,"money"],["Total monthly commitments",rent+debts,"money"]]},
"compound-investment":v=>{const initial=money(v.initial),monthly=money(v.monthly),months=Math.max(0,Math.round(n(v.years)*12)),r=pct(v.rate)/12;const fvInitial=initial*Math.pow(1+r,months);const fvMonthly=r===0?monthly*months:monthly*((Math.pow(1+r,months)-1)/r)*(1+r);const contributed=initial+monthly*months;return[["Estimated future value",fvInitial+fvMonthly,"money"],["Total amounts invested",contributed,"money"],["Estimated growth",fvInitial+fvMonthly-contributed,"money"]]},
"profit-margin":v=>{const cost=money(v.cost),price=money(v.price),profit=price-cost;return[["Profit per unit",profit,"money"],["Profit margin on selling price",price?profit/price*100:0,"percent"],["Markup on cost",cost?profit/cost*100:0,"percent"]]},
"break-even":v=>{const fixed=money(v.fixed),price=money(v.price),variable=money(v.variable),contribution=price-variable;if(contribution<=0)return[["Result",0,"text:The selling price does not exceed variable cost; there is no break-even point"],["Unit contribution",contribution,"money"]];const units=Math.ceil(fixed/contribution);return[["Break-even units",units,"number"],["Break-even revenue",units*price,"money"],["Contribution per unit",contribution,"money"]]},
"invoice-total":v=>{const subtotal=money(v.subtotal),discount=subtotal*pct(v.discountRate),taxable=Math.max(0,subtotal-discount),tax=taxable*pct(v.vatRate),shipping=money(v.shipping);return[["Invoice total",taxable+tax+shipping,"money"],["Discount amount",discount,"money"],["Taxable amount",taxable,"money"],["Tax amount",tax,"money"]]},
"gold-value":v=>{const grams=money(v.grams),karat=Math.min(24,money(v.karat)),pure=grams*karat/24,value=pure*money(v.goldPrice),fees=grams*money(v.makingFee);return[["Estimated total value",value+fees,"money"],["Gold value without making charge",value,"money"],["Making charge entered",fees,"money"],["Pure 24-karat weight",pure,"grams"]]},
"qatar-end-of-service":v=>{const basic=money(v.basic),years=money(v.years),days=Math.max(0,n(v.daysPerYear,21));const amount=years<1?0:basic/30*days*years;return[["Estimated end-of-service gratuity",amount,"money"],["Basic daily wage",basic/30,"money"],["Days of wage due",years<1?0:days*years,"number"],["Have you completed a full year?",0,years>=1?"text:Yes":"text:No"]]},
"oman-end-of-service":v=>{const basic=money(v.basic),after=money(v.yearsAfter),before=money(v.yearsBefore);const beforeMonths=.5*Math.min(before,3)+Math.max(before-3,0);return[["Estimated end-of-service gratuity",basic*(after+beforeMonths),"money"],["Service portion from 31 July 2023",basic*after,"money"],["Service portion before the current law",basic*beforeMonths,"money"],["Total months of basic wage",after+beforeMonths,"number"]]},
"bahrain-end-of-service":v=>{const wage=money(v.basic)+money(v.social),years=money(v.years),months=.5*Math.min(years,3)+Math.max(years-3,0);return[["Estimated end-of-service gratuity",wage*months,"money"],["Approved wage (basic + social allowance)",wage,"money"],["Months of wage due",months,"number"]]},
"saudi-gosi-net-salary":v=>{const basic=money(v.basic),housing=money(v.housing),other=money(v.other),cap=Math.max(0,n(v.cap,45000));const contributory=Math.min(basic+housing,cap||basic+housing);const pension=contributory*pct(v.pensionRate),saned=contributory*pct(v.sanedRate),deduction=pension+saned;const gross=basic+housing+other;return[["Estimated net salary",gross-deduction-money(v.fixed),"money"],["Contributory wage",contributory,"money"],["Pension branch deduction",pension,"money"],["SANED deduction",saned,"money"],["Total subscriber social-insurance deduction",deduction,"money"],["Gross salary before deductions",gross,"money"]]},
"debt-burden-ratio":v=>{const income=money(v.income),installments=money(v.installments),max=income*pct(v.limitRate);return[["Current deduction ratio",income?installments/income*100:0,"percent"],["Maximum total instalments within your limit",max,"money"],["Remaining capacity for another instalment",Math.max(0,max-installments),"money"],["Income remaining after current instalments",income-installments,"money"]]},
"credit-card-payoff":v=>{let balance=money(v.balance);const payment=money(v.payment),r=pct(v.rate)/12;if(payment<=balance*r)return[["Result",0,"text:The payment does not exceed the month's interest; the balance will not fall"],["Current month's interest",balance*r,"money"]];let months=0,interest=0;while(balance>0.005&&months<1200){const i=balance*r;interest+=i;balance+=i-Math.min(payment,balance+i);months++}return[["Months until payoff",months,"number"],["Total interest",interest,"money"],["Total paid",money(v.balance)+interest,"money"],["Period in years (approx.)",months/12,"number"]]},
"savings-goal":v=>{const target=money(v.target),current=money(v.current),monthly=money(v.monthly),r=pct(v.rate)/12,years=Math.max(0,n(v.years));let balance=current,months=0;while(balance<target&&months<1200){balance=balance*(1+r)+monthly;months++}const targetMonths=Math.max(1,Math.round(years*12));const futureCurrent=current*Math.pow(1+r,targetMonths);const needed=Math.max(0,target-futureCurrent);const required=r===0?needed/targetMonths:needed*r/(Math.pow(1+r,targetMonths)-1);let dateText="—";const start=v.startDate?new Date(v.startDate+"T00:00:00"):new Date();if(!isNaN(start)&&months<1200){const d=new Date(start);d.setMonth(d.getMonth()+months);dateText=d.toISOString().slice(0,10)}return[["Months to reach it at current deposit",months>=1200?0:months,"number"],["Estimated target date",0,"text:"+dateText],["Monthly deposit required for the target period",required,"money"],["Current gap to the goal",Math.max(0,target-current),"money"]]},
"emergency-fund":v=>{const target=money(v.expenses)*money(v.monthsCover),gap=Math.max(0,target-money(v.current)),monthly=money(v.monthly);return[["Emergency fund target",target,"money"],["Remaining gap",gap,"money"],["Months to build at current saving",monthly?Math.ceil(gap/monthly):0,"number"],["Fund completion percentage",target?Math.min(100,money(v.current)/target*100):0,"percent"]]},
"roi-calculator":v=>{const cost=money(v.cost),finalValue=money(v.finalValue),years=Math.max(0,n(v.years)),profit=finalValue-cost;const annual=cost&&years? (Math.pow(finalValue/cost,1/years)-1)*100:0;return[["Net profit",profit,"money"],["Return on investment (ROI)",cost?profit/cost*100:0,"percent"],["Compound annual return",annual,"percent"],["Capital multiple",cost?finalValue/cost:0,"number"]]},
"rental-yield":v=>{const price=money(v.price),effectiveRent=money(v.annualRent)*(1-pct(v.vacancyRate)),net=effectiveRent-money(v.expenses);return[["Net rental yield",price?net/price*100:0,"percent"],["Gross rental yield",price?money(v.annualRent)/price*100:0,"percent"],["Net annual income",net,"money"],["Effective rent after vacancies",effectiveRent,"money"],["Payback period in years",net>0?price/net:0,"number"]]},
"property-flip-profit":v=>{const buy=money(v.buy),sell=money(v.sell),fees=(buy+sell)*pct(v.feesRate),total=buy+money(v.renovation)+fees+money(v.holding),profit=sell-total;return[["Estimated resale profit",profit,"money"],["Total cost",total,"money"],["Calculated fees",fees,"money"],["Return on total cost",total?profit/total*100:0,"percent"],["Profit margin on selling price",sell?profit/sell*100:0,"percent"]]},
"ecommerce-profit-per-order":v=>{const price=money(v.price),keptRevenue=price*(1-pct(v.returnsRate)),fees=keptRevenue*pct(v.feesRate),ad=money(v.adCost);const profit=keptRevenue-money(v.productCost)-money(v.shipping)-money(v.packaging)-ad-fees;return[["Expected order profit",profit,"money"],["Profit margin on selling price",price?profit/price*100:0,"percent"],["Expected revenue after returns",keptRevenue,"money"],["Platform and payment fees",fees,"money"],["Maximum break-even ad cost",profit+ad,"money"]]},
"volumetric-shipping-weight":v=>{const volumetric=money(v.length)*money(v.width)*money(v.height)/Math.max(1,n(v.divisor,5000));const chargeable=Math.max(money(v.actualWeight),volumetric);const cost=Math.max(money(v.minimum),chargeable*money(v.ratePerKg));return[["Estimated shipping cost",cost,"money"],["Volumetric weight (kg)",volumetric,"number"],["Chargeable weight (kg)",chargeable,"number"]]},
"import-landed-cost":v=>{const cif=money(v.goods)+money(v.shipping)+money(v.insurance),customs=cif*pct(v.customsRate),vat=(cif+customs)*pct(v.vatRate),total=cif+customs+vat+money(v.clearance),qty=Math.max(1,n(v.quantity,1));return[["Full shipment cost",total,"money"],["Unit cost",total/qty,"money"],["CIF value",cif,"money"],["Customs",customs,"money"],["VAT",vat,"money"]]},
"salary-converter":v=>{const amount=money(v.amount),hours=Math.max(1,n(v.hoursPerWeek,40)),days=Math.max(1,n(v.daysPerWeek,5)),weeks=Math.max(1,n(v.weeksPerYear,52));let annual=amount;if(v.period==="hourly")annual=amount*hours*weeks;else if(v.period==="daily")annual=amount*days*weeks;else if(v.period==="weekly")annual=amount*weeks;else if(v.period==="monthly")annual=amount*12;return[["Monthly salary",annual/12,"money"],["Annual salary",annual,"money"],["Weekly salary",annual/weeks,"money"],["Daily wage",annual/(days*weeks),"money"],["Hourly wage",annual/(hours*weeks),"money"]]},
"notice-period-last-day":v=>{const start=new Date((v.startDate||"")+"T00:00:00");if(isNaN(start))return[["Result",0,"text:Enter a valid start date"]];const amount=Math.max(0,n(v.noticeAmount));const end=new Date(start);if(v.noticeUnit==="months"){end.setMonth(end.getMonth()+Math.round(amount));end.setDate(end.getDate()-1)}else{end.setDate(end.getDate()+Math.round(amount)-1)}const days=Math.round((end-start)/86400000)+1;return[["Estimated last working day",0,"text:"+end.toISOString().slice(0,10)],["Notice period days including both ends",days,"number"]]},
"youtube-earnings-estimator":v=>{const views=money(v.views),low=views/1000*money(v.rpmLow),high=views/1000*money(v.rpmHigh);return[["Estimated monthly earnings (low end)",low,"money"],["Estimated monthly earnings (high end)",high,"money"],["Estimated annual earnings (low end)",low*12,"money"],["Estimated annual earnings (high end)",high*12,"money"]]},
"ad-metrics-cpm-cpc-ctr":v=>{const spend=money(v.spend),impressions=money(v.impressions),clicks=money(v.clicks),conversions=money(v.conversions);return[["CPM (cost per 1,000 impressions)",impressions?spend/impressions*1000:0,"money"],["CPC (cost per click)",clicks?spend/clicks:0,"money"],["CTR (click-through rate)",impressions?clicks/impressions*100:0,"percent"],["CPA (cost per conversion)",conversions?spend/conversions:0,"money"],["Conversion rate from clicks",clicks?conversions/clicks*100:0,"percent"]]},
"roas-ad-profit":v=>{const spend=money(v.spend),revenue=money(v.revenue),profit=revenue-spend-money(v.otherCosts),margin=pct(v.contributionMargin);return[["ROAS (return on ad spend)",spend?revenue/spend:0,"number"],["Estimated campaign profit",profit,"money"],["Profit margin on revenue",revenue?profit/revenue*100:0,"percent"],["Approximate break-even ROAS",margin?1/margin:0,"number"]]},
"cac-ltv":v=>{const cac=money(v.customers)?money(v.cost)/money(v.customers):0;const ltvRevenue=money(v.aov)*money(v.ordersPerYear)*money(v.retentionYears);const ltvGross=ltvRevenue*pct(v.marginRate);const monthlyGross=money(v.aov)*money(v.ordersPerYear)*pct(v.marginRate)/12;return[["Customer acquisition cost (CAC)",cac,"money"],["Customer lifetime value from gross profit (LTV)",ltvGross,"money"],["Customer lifetime value from revenue",ltvRevenue,"money"],["LTV-to-CAC ratio",cac?ltvGross/cac:0,"number"],["CAC payback period in months",monthlyGross?cac/monthlyGross:0,"number"]]},
"kuwait-overtime":v=>{const s=money(v.salary),h=money(v.hours),mh=Math.max(1,n(v.monthlyHours,208)),m=Math.max(0,n(v.multiplier,1.25));const hourly=s/mh;return[["Overtime pay",hourly*m*h,"money"],["Basic hourly wage",hourly,"money"],["Overtime hourly rate",hourly*m,"money"]]},
"uae-overtime":v=>{const s=money(v.salary),h=money(v.hours),mh=Math.max(1,n(v.monthlyHours,208)),m=Math.max(0,n(v.multiplier,1.25));const hourly=s/mh;return[["Overtime pay",hourly*m*h,"money"],["Basic hourly wage",hourly,"money"],["Overtime hourly rate",hourly*m,"money"]]},
"annual-leave-accrual":v=>{const accrued=money(v.annualDays)/12*money(v.months);return[["Accrued leave days",accrued,"number"],["Remaining balance",accrued-money(v.used),"number"],["Monthly accrual in days",money(v.annualDays)/12,"number"]]},
"sick-leave-pay":v=>{const daily=money(v.salary)/Math.max(1,n(v.divisor,30));const full=daily*money(v.days);return[["Estimated sick leave pay",full*pct(v.payRate),"money"],["Full wage for the days",full,"money"],["Daily wage used",daily,"money"],["Unpaid amount",full*(1-pct(v.payRate)),"money"]]},
"probation-end-date":v=>{const start=new Date((v.startDate||"")+"T00:00:00");if(isNaN(start))return[["Result",0,"text:Enter a valid start date"]];const amount=Math.max(0,n(v.amount));const end=new Date(start);if(v.unit==="months"){end.setMonth(end.getMonth()+Math.round(amount));end.setDate(end.getDate()-1)}else{end.setDate(end.getDate()+Math.round(amount)-1)}const days=Math.round((end-start)/86400000)+1;return[["Probation end date",0,"text:"+end.toISOString().slice(0,10)],["Period in days including both ends",days,"number"]]},
"loan-early-settlement":v=>{const balance=money(v.balance),months=Math.max(1,Math.round(n(v.monthsLeft,1)));const a=amortizing(balance,v.rate,months);const fee=balance*pct(v.feeRate);const settle=balance+fee;return[["Estimated saving from early settlement",a.total-settle,"money"],["Early settlement amount now",settle,"money"],["Early-settlement fees",fee,"money"],["Total instalments if you finish the loan",a.total,"money"],["Estimated current monthly instalment",a.payment,"money"]]},
"rent-vs-buy-home":v=>{const years=Math.max(1,n(v.years,1)),price=money(v.price),down=price*pct(v.downRate),financed=Math.max(0,price-down);const a=amortizing(financed,v.rate,Math.max(1,n(v.termYears,1))*12);const paidMonths=Math.min(years*12,a.months);const r=pct(v.rate)/12;const remaining=r===0?Math.max(0,financed-a.payment*paidMonths):Math.max(0,financed*Math.pow(1+r,paidMonths)-a.payment*((Math.pow(1+r,paidMonths)-1)/r));const rentCost=money(v.rent)*12*years;const buyCost=down+a.payment*paidMonths+money(v.annualCosts)*years+remaining-money(v.resaleValue);return[["Renting cost over the period",rentCost,"money"],["Net buying cost over the period",buyCost,"money"],["Difference (positive means buying is cheaper)",rentCost-buyCost,"money"],["Estimated monthly instalment",a.payment,"money"],["Remaining finance balance at sale",remaining,"money"]]},
"lease-vs-buy-car":v=>{const months=Math.max(1,Math.round(n(v.months,1))),price=money(v.price),down=money(v.down),financed=Math.max(0,price-down);const a=amortizing(financed,v.rate,months);const leaseCost=money(v.leaseUpfront)+money(v.leaseMonthly)*months;const buyCost=down+a.total-money(v.resaleValue);return[["Full leasing cost",leaseCost,"money"],["Net buying cost after resale",buyCost,"money"],["Difference (positive means buying is cheaper)",leaseCost-buyCost,"money"],["Estimated monthly buying instalment",a.payment,"money"]]},
"dividend-yield":v=>{const income=money(v.shares)*money(v.dividendPerShare);return[["Annual dividend income",income,"money"],["Dividend yield",money(v.price)?money(v.dividendPerShare)/money(v.price)*100:0,"percent"],["Average monthly income",income/12,"money"],["Current share value",money(v.shares)*money(v.price),"money"]]},
"stock-average-cost":v=>{const totalShares=money(v.shares1)+money(v.shares2);const totalCost=money(v.shares1)*money(v.price1)+money(v.shares2)*money(v.price2)+money(v.fees);return[["Average share cost (break-even price)",totalShares?totalCost/totalShares:0,"money"],["Total shares",totalShares,"number"],["Total amount invested",totalCost,"money"]]},
"freelancer-hourly-rate":v=>{const gross=(money(v.targetIncome)+money(v.expenses))/Math.max(.01,1-pct(v.taxRate));const hours=Math.max(1,n(v.billableHours,1));return[["Required hourly rate",gross/hours,"money"],["Required monthly revenue before tax and fees",gross,"money"],["Day rate (8 billable hours)",gross/hours*8,"money"]]},
"project-pricing":v=>{const cost=money(v.hours)*money(v.hourlyRate)+money(v.directCosts);const price=cost/Math.max(.01,1-pct(v.marginRate));const vat=price*pct(v.vatRate);return[["Total price including tax",price+vat,"money"],["Price before tax",price,"money"],["Project cost",cost,"money"],["Target profit",price-cost,"money"],["Tax amount",vat,"money"]]},
"discount-calculator":v=>{const price=money(v.price),discount=price*pct(v.discountRate),after=price-discount,vat=after*pct(v.vatRate);return[["Final price",after+vat,"money"],["Price after discount before tax",after,"money"],["Saving amount",discount,"money"],["VAT amount",vat,"money"]]},
"bill-split":v=>{const bill=money(v.bill),tip=bill*pct(v.tipRate),vat=bill*pct(v.vatRate),total=bill+tip+vat,people=Math.max(1,Math.round(n(v.people,1)));return[["Each person's share",total/people,"money"],["Total with tip and tax",total,"money"],["Tip amount",tip,"money"],["VAT amount",vat,"money"]]},
"fuel-trip-cost":v=>{const liters=money(v.distance)/100*money(v.consumption);const cost=liters*money(v.fuelPrice);return[["Estimated fuel cost",cost,"money"],["Litres needed",liters,"number"],["Cost per kilometre",money(v.distance)?cost/money(v.distance):0,"money"]]},
"car-depreciation":v=>{const price=money(v.price),years=Math.max(0,n(v.years)),value=price*Math.pow(Math.max(0,1-pct(v.depreciationRate)),years);return[["Estimated value after the period",value,"money"],["Total loss in value",price-value,"money"],["Average annual decline",years?(price-value)/years:0,"money"],["Share of price remaining",price?value/price*100:0,"percent"]]},
"employee-total-cost":v=>{const base=money(v.salary)+money(v.allowances);const insurance=base*pct(v.insuranceRate);const monthly=base+insurance+money(v.benefits)+money(v.annualBonus)/12;return[["Full monthly employee cost",monthly,"money"],["Full annual cost",monthly*12,"money"],["Monthly employer social insurance",insurance,"money"],["Excess over total monthly salary",monthly-base,"money"],["Full cost as a share of salary",base?monthly/base*100:0,"percent"]]},
"inventory-reorder-point":v=>{const rop=money(v.dailySales)*money(v.leadDays)+money(v.safetyStock);const eoq=money(v.holdingCost)?Math.sqrt(2*money(v.annualDemand)*money(v.orderCost)/money(v.holdingCost)):0;return[["Reorder point in units",rop,"number"],["Approximate economic order quantity",eoq,"number"],["Orders per year at the economic quantity",eoq?money(v.annualDemand)/eoq:0,"number"],["Lead-time sales in units",money(v.dailySales)*money(v.leadDays),"number"]]},
"inflation-purchasing-power":v=>{const amount=money(v.amount),years=Math.max(0,n(v.years)),factor=Math.pow(1+pct(v.inflationRate),years);return[["Purchasing power after the period in today's terms",factor?amount/factor:0,"money"],["Amount needed in future for the same purchasing power",amount*factor,"money"],["Purchasing-power decline",factor?(1-1/factor)*100:0,"percent"]]},
"currency-converter":v=>{const gross=money(v.amount)*Math.max(0,n(v.rate));const fees=gross*pct(v.feeRate);return[["Net amount after fees",gross-fees,"money"],["Converted amount before fees",gross,"money"],["Fees and spread amount",fees,"money"],["Effective exchange rate after fees",money(v.amount)?(gross-fees)/money(v.amount):0,"number"]]}
};
function formatValue(value,type,currency){if(type&&type.startsWith("text:"))return type.slice(5);const formatted=new Intl.NumberFormat("en-US",{maximumFractionDigits:2}).format(n(value));if(type==="money")return formatted+" "+currency;if(type==="percent")return formatted+"%";if(type==="grams")return formatted+" g";return formatted}
function initCalculator(){const form=document.querySelector("[data-calculator]");if(!form)return;const tool=form.dataset.calculator;const output=document.querySelector("[data-result-rows]");const currency=form.dataset.currency||"";const run=()=>{const values={};new FormData(form).forEach((value,key)=>values[key]=value);const rows=Calculators[tool](values);output.innerHTML=rows.map(([label,value,type])=>`<div class="row"><span>${label}</span><strong>${formatValue(value,type,currency)}</strong></div>`).join("")};let measured=false;const interact=()=>{run();if(!measured){measured=true;document.dispatchEvent(new CustomEvent("qt:tool-calculate",{detail:{tool}}))}};form.addEventListener("input",interact);form.addEventListener("change",interact);qtApplyParams(form,typeof location!=="undefined"?location.search:"");run()}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",initCalculator);
if(typeof module!=="undefined"&&module.exports)module.exports={Calculators,amortizing};

/* ---- QuickTiny share engine: pre-filled share links + result share card ----
 * Privacy: inputs travel only inside the link the user chooses to share.
 * Analytics receives share_click with tool slug + channel only, never values.
 */
const QT_SCENARIOS = {}; /* EN scenario pages not built yet; Arabic scenarios live under /tools/scenarios/ */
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
  return toolTitle + ": " + headline + "\nCalculate it yourself: " + url;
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
  heading.textContent = "Share your result — the link opens the tool with your numbers";
  const row = document.createElement("div");
  row.className = "qt-share-row";
  const mkBtn = (label, channel) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "qt-share-btn"; b.textContent = label;
    b.dataset.channel = channel;
    return b;
  };
  const waBtn = mkBtn("WhatsApp", "whatsapp");
  const nativeBtn = mkBtn("Share", "native");
  const copyBtn = mkBtn("Copy link", "copy");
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
      try { await navigator.clipboard.writeText(text); status.textContent = "Share text and link copied ✅"; }
      catch (e) { status.textContent = url; }
    }
  });
  copyBtn.addEventListener("click", async () => {
    track("copy");
    const url = qtBuildShareUrl(form, location.href);
    try { await navigator.clipboard.writeText(url); status.textContent = "Link copied ✅"; }
    catch (e) { status.textContent = url; }
  });
  const scenarios = QT_SCENARIOS[tool];
  const related = document.querySelector(".related");
  if (scenarios && related) {
    const base = location.pathname.includes("/tools/") ? "/tools/scenarios/" : "../scenarios/";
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
  text.textContent = "Running company payroll? A ready Gulf HR pack — salaries, end-of-service for 6 countries and leave in one Excel file with ready formulas. $29 one-time";
  const btn = document.createElement("a");
  btn.className = "qt-hr-pack-btn";
  btn.href = QT_HR_PACK_URL;
  btn.target = "_blank";
  btn.rel = "noopener";
  btn.dataset.qtHrPack = tool;
  btn.textContent = "Get the pack";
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
function qtNorm(s){return String(s||"").toLowerCase().replace(/[ً-ٰٟ]/g,"").replace(/[أإآ]/g,"a").replace(/ة/g,"h").replace(/ى/g,"y");}
function qtInitHeader(){
  const header=document.querySelector("header");
  if(!header||header.classList.contains("qt-topbar"))return;
  header.className="qt-topbar";
  header.innerHTML='<div class="wrap qt-topbar-in"><a class="brand" href="/tools">Quick<span>Tiny</span></a><nav class="qt-topnav" aria-label="Navigation"><a href="/">Home</a><a href="/tools">All tools</a><a href="/tools" lang="ar">العربية</a></nav></div>';
  document.querySelectorAll(".related a").forEach(a=>{
    if(/All tools/.test(a.textContent))a.textContent="All tools";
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
  const cats=["All","Favorites ★",...new Set(sections.map(s=>(s.querySelector("h2")||{}).textContent).filter(Boolean))];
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
    status.textContent=(q||active||favOnly)?("Showing "+shown+" tools"):"";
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
  b.dataset.channel="copy-result";b.textContent="Copy result";
  b.addEventListener("click",async()=>{
    const title=(document.querySelector("h1")||{}).textContent||document.title;
    const text=title+": "+qtHeadline();
    try{await navigator.clipboard.writeText(text);b.textContent="Copied ✅";setTimeout(()=>b.textContent="Copy result",2000);}
    catch(e){b.textContent=text;}
  });
  row.appendChild(b);
}
function qtInitStickyResult(){
  const form=document.querySelector("[data-calculator]");const result=document.querySelector(".result");
  if(!form||!result||document.querySelector(".qt-sticky-result"))return;
  const bar=document.createElement("div");bar.className="qt-sticky-result";
  const txt=document.createElement("span");txt.className="qt-sticky-result-text";
  const btn=document.createElement("button");btn.type="button";btn.textContent="Share";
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
    const s=document.createElement("span");s.className="qt-paid-badge";s.textContent="Paid product · $29";
    box.prepend(s);
  });
}

/* ---- theme C bright mint: favorites, reveal, result emphasis ---- */
function qtInitFavorites(){
  if(!document.getElementById("qtToolSearch"))return;
  let favs=new Set();
  try{favs=new Set(JSON.parse(localStorage.getItem("qt-favs-v1")||"[]"));}catch(e){}
  const save=()=>{try{localStorage.setItem("qt-favs-v1",JSON.stringify([...favs]));}catch(e){}};
  document.querySelectorAll(".tool-card").forEach(card=>{
    const link=card.querySelector('a[href^="/tools/"]');
    if(!link)return;
    const key=new URL(link.href,location.origin).pathname;
    const paint=btn=>{const on=favs.has(key);card.dataset.qtFav=on?"1":"0";btn.textContent=on?"★":"☆";btn.setAttribute("aria-pressed",on?"true":"false");btn.setAttribute("aria-label",on?"Remove from favorites":"Add to favorites");btn.title=on?"In favorites":"Add to favorites";};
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
 kw:{name:"Kuwait",cur:"KWD",tools:["kuwait-end-of-service", "Kuwait End-of-Service Calculator"]},
 sa:{name:"Saudi Arabia",cur:"SAR",tools:["saudi-end-of-service","saudi-overtime","saudi-gosi-net-salary","saudi-real-estate-tax"]},
 ae:{name:"UAE",cur:"AED",tools:["uae-end-of-service", "UAE End-of-Service Calculator"]},
 qa:{name:"Qatar",cur:"QAR",tools:["qatar-end-of-service"]},
 om:{name:"Oman",cur:"OMR",tools:["oman-end-of-service"]},
 bh:{name:"Bahrain",cur:"BHD",tools:["bahrain-end-of-service"]}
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
  if(hint)hint.textContent=""+info.name+" tools are highlighted first, reference currency "+info.cur+". Your choice is saved on your device.";
  document.querySelectorAll(".tool-card").forEach(card=>{
   const link=card.querySelector('a[href^="/tools/"]');if(!link)return;
   const slug=qtSlugOf(link.href);
   if(info.tools.includes(slug)){
    card.classList.add("qt-country-match");
    if(!card.querySelector(".qt-country-badge")){
     const s=document.createElement("span");s.className="qt-country-badge";s.textContent="For your country · "+info.cur;card.appendChild(s);
    }
    const grid=card.parentElement;if(grid)grid.prepend(card);
   }
  });
  const eos=document.getElementById("qtJourneyEos");
  if(eos){eos.href="/tools/"+info.tools[0];eos.textContent="End of service in "+info.name+" ←";}
 }
 const form=document.querySelector("[data-calculator]");
 if(form&&!document.querySelector(".qt-country-context")){
  const slug=form.dataset.calculator;
  const pageCountry=Object.entries(QT_COUNTRIES).find(([,d])=>d.tools.includes(slug));
  const box=document.createElement("div");box.className="qt-country-context";box.setAttribute("role","note");
  if(pageCountry&&pageCountry[0]!==code){
   box.innerHTML="Your selected country is <strong>"+info.name+" ("+info.cur+")</strong>, and this tool is specific to <strong>"+pageCountry[1].name+"</strong>. <a href=\"/tools/"+info.tools[0]+"\">Open the end-of-service tool for your country →</a>";
  }else{
   box.innerHTML="Your country context: <strong>"+info.name+"</strong> · Reference currency <strong>"+info.cur+"</strong>. Change it from the <a href=\"/ar/tools\">tools index</a>.";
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
 return{label:label?label.textContent.trim():"Result",text:strong.textContent.trim(),value:m?parseFloat(m[0]):NaN};
}
function qtFmtDelta(d){
 const sign=d>0?"+":"";
 return sign+d.toLocaleString("en-US",{maximumFractionDigits:2});
}
function qtInitWhatIf(){
 const form=document.querySelector("[data-calculator]");const share=document.querySelector(".qt-share");
 if(!form||!share||document.querySelector(".qt-whatif"))return;
 const box=document.createElement("div");box.className="qt-whatif";
 box.innerHTML='<p class="qt-whatif-title">What if? Compare two scenarios</p><div class="qt-whatif-row"><button type="button" class="qt-share-btn" data-qt-save-a>Save current as scenario A</button><button type="button" class="qt-share-btn" data-qt-clear-a hidden>Clear comparison</button></div><p class="qt-whatif-out" aria-live="polite"></p>';
 share.appendChild(box);
 const out=box.querySelector(".qt-whatif-out"),save=box.querySelector("[data-qt-save-a]"),clear=box.querySelector("[data-qt-clear-a]");
 let a=null;
 const render=()=>{
  const b=qtParseHeadline();
  if(!a||!b){out.textContent=a?"":"Save a result, then change the numbers to see the difference live.";return;}
  let delta="";
  if(isFinite(a.value)&&isFinite(b.value)){
   const d=b.value-a.value;
   const pct=a.value?(" ("+qtFmtDelta(d/Math.abs(a.value)*100)+"%)"):"";
   delta=" · Difference: <strong>"+qtFmtDelta(d)+pct+"</strong>";
  }
  out.innerHTML="A: <strong>"+a.text+"</strong><br>B (current): <strong>"+b.text+"</strong>"+delta;
 };
 save.addEventListener("click",()=>{a=qtParseHeadline();clear.hidden=false;save.textContent="Update scenario A";render();});
 clear.addEventListener("click",()=>{a=null;clear.hidden=true;save.textContent="Save current as scenario A";render();});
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
 b.dataset.channel="png-card";b.textContent="Download result card";
 b.addEventListener("click",()=>{
  const title=(document.querySelector("h1")||{}).textContent||document.title;
  const head=qtParseHeadline();
  const rows=Array.from(document.querySelectorAll("[data-result-rows] .row")).slice(0,4)
   .map(r=>r.textContent.replace(/\s+/g," ").trim());
  const cv=document.createElement("canvas");cv.width=1080;cv.height=1350;
  const x=cv.getContext("2d");
  x.fillStyle="#F7F7F2";x.fillRect(0,0,1080,1350);
  x.fillStyle="#E9E9E0";x.beginPath();x.arc(950,90,300,0,7);x.fill();
  x.fillStyle="#F2FFC4";x.beginPath();x.arc(70,1240,260,0,7);x.fill();
  x.fillStyle="#17141F";x.font="900 54px system-ui,sans-serif";x.textAlign="left";x.direction="ltr";
  x.fillText("QuickTiny",80,110);
  x.fillStyle="#D8FF3E";x.fillRect(80,132,120,10);
  x.fillStyle="#17141F";x.font="700 52px system-ui,sans-serif";
  let y=qtWrapText(x,title,80,240,920,72,3);
  x.fillStyle="#17141F";x.beginPath();x.roundRect(80,y+30,920,360,44);x.fill();
  x.fillStyle="#E9FF9E";x.font="700 36px system-ui,sans-serif";
  x.fillText(head?head.label:"Result",140,y+120);
  x.fillStyle="#FFFFFF";x.font="900 92px system-ui,sans-serif";
  qtWrapText(x,head?head.text:"",140,y+240,860,110,2);
  x.fillStyle="#5C5866";x.font="400 34px system-ui,sans-serif";
  let ry=y+500;
  rows.slice(1).forEach(r=>{ry=qtWrapText(x,r,80,ry,920,52,2)+14;});
  x.fillStyle="#17141F";x.font="700 34px system-ui,sans-serif";
  x.fillText("Calculate it yourself, free",80,1240);
  x.fillStyle="#8A8694";x.font="400 30px sans-serif";x.direction="ltr";x.textAlign="left";
  x.fillText("quicktinyv2.vercel.app/tools",80,1300);
  document.dispatchEvent(new CustomEvent("qt:share-click",{detail:{tool:form.dataset.calculator,channel:"png-card"}}));
  cv.toBlob(blob=>{
   if(!blob)return;
   const a=document.createElement("a");a.href=URL.createObjectURL(blob);
   a.download="quicktiny-"+form.dataset.calculator+".png";a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),4000);
   b.textContent="Downloaded ✓";setTimeout(()=>b.textContent="Download result card",2200);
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
  if(meta)meta.content=t==="dark"?"#121017":"#F7F7F2";
 };
 apply(theme);
 const nav=document.querySelector(".qt-topnav");
 if(nav&&!nav.querySelector(".qt-dark-btn")){
  const b=document.createElement("button");b.type="button";b.className="qt-dark-btn";
  const paint=()=>{b.textContent=document.documentElement.dataset.qtTheme==="dark"?"☀ Light":"☾ Dark";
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
 const nav=document.createElement("nav");nav.className="qt-bottom-nav";nav.setAttribute("aria-label","Quick navigation");
 nav.innerHTML='<a href="/"><span aria-hidden="true">⌂</span>Home</a><a href="/tools"'+(onIndex?' aria-current="page"':"")+'><span aria-hidden="true">▦</span>Tools</a><button type="button" data-qt-nav-search><span aria-hidden="true">⌕</span>Search</button><button type="button" data-qt-nav-fav><span aria-hidden="true">★</span>Favorites</button>';
 document.body.appendChild(nav);document.body.classList.add("qt-has-bottom-nav");
 nav.querySelector("[data-qt-nav-search]").addEventListener("click",()=>{
  const input=document.getElementById("qtToolSearch");
  if(input){input.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(()=>input.focus(),350);}
  else location.href="/tools#qtToolSearch";
 });
 nav.querySelector("[data-qt-nav-fav]").addEventListener("click",()=>{
  if(onIndex)qtActivateFavChip();else location.href="/tools?fav=1";
 });
 if(onIndex&&new URLSearchParams(location.search).get("fav")==="1")setTimeout(qtActivateFavChip,50);
 if(onIndex&&location.hash==="#qtToolSearch"){
  const input=document.getElementById("qtToolSearch");
  if(input)setTimeout(()=>{input.scrollIntoView({block:"center"});input.focus();},300);
 }
}
function qtActivateFavChip(){
 const chips=document.querySelectorAll("#qtChips .qt-chip");
 chips.forEach(c=>{if(c.textContent.includes("Favorites"))c.click();});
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
 box.innerHTML="<span>Install QuickTiny on your phone for quick access to the tools.</span>"+
  (qtInstallPrompt?'<button type="button" class="qt-install-btn">Install</button>':"<span class=\"qt-install-ios\">From the share button, choose “Add to Home Screen”</span>")+
  '<button type="button" class="qt-install-x" aria-label="Close">×</button>';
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
  const m=document.createElement("meta");m.name="theme-color";m.content="#F7F7F2";document.head.appendChild(m);
 }
 if("serviceWorker" in navigator&&location.protocol==="https:"){
  /* no service worker registered from English pages yet */
 }
 qtShowInstallHint();
}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",()=>{
 qtInitDark();qtInitCountry();qtInitJourney();qtInitWhatIf();qtInitPngCard();qtInitBottomNav();qtInitPwa();
});

/* ---- Phase 3: palette, recent/history, finder, synonyms, print, embed ---- */
const QT_CATALOG=[["net-salary", "Net Salary Calculator"], ["rent-affordability", "Rent Affordability Calculator"], ["debt-payoff", "Debt Payoff Calculator"], ["emergency-fund", "Emergency Fund Calculator"], ["kuwait-end-of-service", "Kuwait End-of-Service Calculator"], ["saudi-end-of-service", "Saudi End-of-Service Calculator"], ["uae-end-of-service", "UAE End-of-Service Calculator"], ["qatar-end-of-service", "Qatar End-of-Service Calculator"], ["oman-end-of-service", "Oman End-of-Service Calculator"], ["bahrain-end-of-service", "Bahrain End-of-Service Calculator for Non-Bahrainis"], ["saudi-overtime", "Saudi Overtime Calculator"], ["annual-leave-payout", "Unused Annual Leave Payout Calculator"], ["saudi-gosi-net-salary", "Saudi GOSI Deduction & Net Salary Calculator"], ["salary-converter", "Salary Converter: Hourly, Daily, Monthly & Yearly"], ["notice-period-last-day", "Notice Period & Last Working Day Calculator"], ["kuwait-overtime", "Kuwait Overtime Calculator"], ["uae-overtime", "UAE Overtime Calculator"], ["annual-leave-accrual", "Annual Leave Accrual Calculator"], ["sick-leave-pay", "Sick Leave Pay Calculator"], ["probation-end-date", "Probation Period End Date Calculator"], ["loan-installment", "Personal Loan Instalment Calculator"], ["car-finance", "Car Finance & Total Cost Calculator"], ["mortgage", "Mortgage & Monthly Instalment Calculator"], ["debt-burden-ratio", "Debt Burden Ratio & Maximum Instalment Calculator"], ["credit-card-payoff", "Credit Card Payoff Calculator"], ["loan-early-settlement", "Early Loan Settlement & Interest Saving Calculator"], ["lease-vs-buy-car", "Lease vs Buy a Car Calculator"], ["compound-investment", "Compound Investment Growth Calculator"], ["savings-goal", "Savings Goal & Monthly Amount Calculator"], ["roi-calculator", "ROI Calculator"], ["dividend-yield", "Dividend Yield Calculator"], ["stock-average-cost", "Stock Average Cost Calculator"], ["discount-calculator", "Discount & Sale Price Calculator"], ["bill-split", "Bill Split & Tip Calculator"], ["fuel-trip-cost", "Fuel Trip Cost Calculator"], ["car-depreciation", "Car Depreciation Calculator"], ["inflation-purchasing-power", "Inflation & Purchasing Power Calculator"], ["currency-converter", "Currency Converter (Your Own Rate)"], ["saudi-real-estate-tax", "Saudi Real Estate Transaction Tax Calculator"], ["rental-yield", "Rental Yield Calculator"], ["property-flip-profit", "Property Flip Profit Calculator"], ["rent-vs-buy-home", "Rent vs Buy a Home Calculator"], ["zakat-money", "Money Zakat & Nisab Calculator"], ["zakat-gold", "Gold Zakat Calculator by Karat"], ["gold-value", "Gold Value Calculator by Karat & Making Charge"], ["vat-gulf", "Gulf VAT Calculator"], ["profit-margin", "Profit Margin & Markup Calculator"], ["break-even", "Break-Even Point Calculator"], ["invoice-total", "Invoice Total with Discount & Tax Calculator"], ["ecommerce-profit-per-order", "E-commerce Profit per Order Calculator"], ["volumetric-shipping-weight", "Volumetric Weight & Shipping Cost Calculator"], ["import-landed-cost", "Import Landed Cost per Unit Calculator"], ["freelancer-hourly-rate", "Freelancer Hourly Rate Calculator"], ["project-pricing", "Project & Service Pricing Calculator"], ["employee-total-cost", "Total Employee Cost Calculator"], ["inventory-reorder-point", "Inventory Reorder Point Calculator"], ["youtube-earnings-estimator", "YouTube Earnings Estimator by RPM"], ["ad-metrics-cpm-cpc-ctr", "CPM, CPC, CTR & CPA Calculator"], ["roas-ad-profit", "ROAS & Ad Profit Calculator"], ["cac-ltv", "CAC & LTV Calculator"]];
const QT_SYNONYMS=[
 ["gratuity","end of service","settlement","severance","rights","final pay"],
 ["instalment","installment","finance","loan","debt","payment"],
 ["salary","wage","net pay","deduction","payroll"],
 ["rent","apartment","housing","home","house"],
 ["car","vehicle","auto"],
 ["gold","karat","making charge"],
 ["zakat","nisab"],
 ["tax","vat","value added"],
 ["leave","vacation","holiday","sick leave"],
 ["saving","savings","emergency fund"],
 ["investment","shares","stocks","dividends","return","yield"],
 ["discount","sale","offer","coupon"],
 ["shipping","volumetric weight","import","customs"],
 ["overtime","extra hours"],
 ["resignation","resign","termination","notice period"],
 ["social insurance","gosi","saned","pension"],
 ["card","visa","credit"],
 ["project","pricing","freelance","freelancer","hourly rate"]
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
 const sec=document.createElement("section");sec.className="qt-recent";sec.setAttribute("aria-label","Tools you used recently");
 sec.innerHTML="<h2>Recently used</h2><div class=\"qt-recent-row\">"+
  recent.map(s=>'<a class="qt-recent-chip" href="/tools/'+s+'">'+qtToolTitle(s)+"</a>").join("")+"</div>";
 const anchor=document.querySelector(".qt-country")||document.querySelector(".qt-tools-search");
 if(anchor)anchor.after(sec);
}
function qtInitHistory(){
 const form=document.querySelector("[data-calculator]");const share=document.querySelector(".qt-share");
 if(!form||!share||document.querySelector(".qt-history"))return;
 const slug=form.dataset.calculator,key="qt-history-"+slug;
 const box=document.createElement("div");box.className="qt-history";
 box.innerHTML='<div class="qt-history-head"><p class="qt-whatif-title">Your recent calculations on this tool</p><button type="button" class="qt-share-btn" data-qt-history-clear>Clear history</button></div><ul class="qt-history-list"></ul><p class="qt-history-note">Saved on your device only, never sent to a server.</p>';
 share.appendChild(box);
 const listEl=box.querySelector(".qt-history-list");
 const render=()=>{
  const items=qtStoreGet(key,[]);
  listEl.innerHTML=items.length?items.map(i=>"<li><strong>"+i.head+"</strong><span>"+i.when+"</span></li>").join(""):"<li>Change any number and the result is saved here automatically.</li>";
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
  b.innerHTML="Quick search <kbd>/</kbd>";b.setAttribute("aria-haspopup","dialog");
  b.addEventListener("click",()=>qtOpenPalette());nav.prepend(b);
 }
 const overlay=document.createElement("div");overlay.className="qt-palette-overlay";overlay.hidden=true;
 overlay.innerHTML='<div class="qt-palette" role="dialog" aria-modal="true" aria-label="Quick tool search">'+
  '<div class="qt-palette-head"><input type="search" class="qt-palette-input" placeholder="Search tools… e.g. end of service, car instalment" aria-label="Search for a tool" autocomplete="off"><button type="button" class="qt-palette-x" aria-label="Close search">×</button></div>'+
  '<div class="qt-palette-list" role="listbox" aria-label="Search results"></div>'+
  '<p class="qt-palette-hint">↑ ↓ to navigate · Enter to open · Esc to close</p></div>';
 document.body.appendChild(overlay);
 const input=overlay.querySelector(".qt-palette-input"),list=overlay.querySelector(".qt-palette-list");
 let items=[],active=0,lastFocus=null;
 const favs=()=>qtStoreGet("qt-favs-v1",[]).map(p=>String(p).split("/").filter(Boolean).pop());
 const render=()=>{
  const q=input.value.trim();let groups=[];
  if(!q){
   const f=favs().filter(s=>QT_CATALOG.some(t=>t[0]===s));
   const r=qtStoreGet("qt-recent-tools",[]).filter(s=>QT_CATALOG.some(t=>t[0]===s));
   if(f.length)groups.push(["Favorites",f]);
   if(r.length)groups.push(["Recently used",r]);
   groups.push(["All tools",QT_CATALOG.map(t=>t[0])]);
  }else{
   groups=[["Results",QT_CATALOG.filter(t=>qtSearchMatch(t[1]+" "+t[0].replace(/-/g," "),q)).map(t=>t[0])]];
  }
  items=[];let htmlOut="";
  groups.forEach(([label,slugs])=>{
   const uniq=[...new Set(slugs)].filter(s=>!items.includes(s));
   if(!uniq.length)return;
   htmlOut+='<p class="qt-palette-group">'+label+"</p>";
   uniq.forEach(s=>{
    const idx=items.length;items.push(s);
    htmlOut+='<a role="option" id="qt-pal-'+idx+'" aria-selected="'+(idx===active)+'" class="qt-palette-item'+(idx===active?" qt-active":"")+'" href="/tools/'+s+'">'+qtHighlight(qtToolTitle(s),q)+"</a>";
   });
  });
  list.innerHTML=htmlOut||'<p class="qt-palette-empty">No tool found with that name. Try another word, e.g. salary, instalment, gold.</p>';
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
  else if(e.key==="Enter"&&items[active]){e.preventDefault();location.href="/tools/"+items[active];}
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
 {label:"My salary & rights",icon:"◈",next:[
   {label:"End of service / settlement",country:true},
   {label:"Net salary after deductions",slug:"net-salary"},
   {label:"My leave & allowances",slug:"annual-leave-payout"},
   {label:"Overtime",countryOvertime:true}]},
 {label:"Instalment or debt",icon:"◎",next:[
   {label:"Personal loan instalment",slug:"loan-installment"},
   {label:"Car finance",slug:"car-finance"},
   {label:"Mortgage",slug:"mortgage"},
   {label:"Can I afford another instalment?",slug:"debt-burden-ratio"}]},
 {label:"Saving & investing",icon:"⬢",next:[
   {label:"Savings goal",slug:"savings-goal"},
   {label:"Emergency fund",slug:"emergency-fund"},
   {label:"Monthly investment growth",slug:"compound-investment"},
   {label:"Zakat on my money or gold",slug:"zakat-money"}]},
 {label:"My work & business",icon:"⬣",next:[
   {label:"Profit margin",slug:"profit-margin"},
   {label:"Break-even point",slug:"break-even"},
   {label:"Store order profit",slug:"ecommerce-profit-per-order"},
   {label:"Freelancer hourly rate",slug:"freelancer-hourly-rate"}]}
];
function qtInitFinder(){
 if(!document.getElementById("qtToolSearch")||document.querySelector(".qt-finder"))return;
 const sec=document.createElement("section");sec.className="qt-finder";sec.setAttribute("aria-label","Tool finder");
 sec.innerHTML='<h2>What do you want to calculate?</h2><p>Three taps and we take you to the right tool.</p><div class="qt-finder-body"></div>';
 const anchor=document.querySelector(".qt-country")||document.querySelector(".qt-tools-search");
 if(anchor)anchor.before(sec);else document.querySelector("main").prepend(sec);
 const body=sec.querySelector(".qt-finder-body");
 const step1=()=>{
  body.innerHTML='<div class="qt-finder-grid" role="group" aria-label="Choose a topic">'+
   QT_FINDER.map((c,i)=>'<button type="button" class="qt-finder-card" data-i="'+i+'"><span aria-hidden="true">'+c.icon+"</span>"+c.label+"</button>").join("")+"</div>";
  body.querySelectorAll("[data-i]").forEach(b=>b.addEventListener("click",()=>step2(QT_FINDER[+b.dataset.i])));
 };
 const step2=cat=>{
  body.innerHTML='<button type="button" class="qt-finder-back">← Back</button><div class="qt-finder-grid" role="group" aria-label="Choose your case">'+
   cat.next.map((n,i)=>'<button type="button" class="qt-finder-card" data-i="'+i+'">'+n.label+"</button>").join("")+"</div>";
  body.querySelector(".qt-finder-back").addEventListener("click",step1);
  body.querySelectorAll("[data-i]").forEach(b=>b.addEventListener("click",()=>{
   const n=cat.next[+b.dataset.i];
   if(n.slug){location.href="/tools/"+n.slug;return;}
   step3(n);
  }));
 };
 const step3=n=>{
  body.innerHTML='<button type="button" class="qt-finder-back">← Back</button><p class="qt-finder-q">Which country?</p><div class="qt-finder-grid" role="group" aria-label="Choose a country">'+
   Object.entries(QT_COUNTRIES).map(([c,d])=>'<button type="button" class="qt-finder-card" data-c="'+c+'">'+d.name+"</button>").join("")+"</div>";
  body.querySelector(".qt-finder-back").addEventListener("click",step1);
  body.querySelectorAll("[data-c]").forEach(b=>b.addEventListener("click",()=>{
   const c=b.dataset.c;qtSetCountry(c);
   const slug=n.countryOvertime?(QT_COUNTRIES[c].tools.find(s=>s.includes("overtime"))||QT_COUNTRIES[c].tools[0]):QT_COUNTRIES[c].tools[0];
   location.href="/tools/"+slug;
  }));
 };
 step1();
}
function qtInitPrint(){
 const form=document.querySelector("[data-calculator]");const row=document.querySelector(".qt-share-row");
 if(!form||!row||row.querySelector('[data-channel="print"]'))return;
 const b=document.createElement("button");b.type="button";b.className="qt-share-btn";
 b.dataset.channel="print";b.textContent="Print / save PDF";
 b.addEventListener("click",()=>window.print());
 row.appendChild(b);
}
function qtInitEmbed(){
 if(!document.getElementById("qtToolSearch")||document.querySelector(".qt-embed"))return;
 const sec=document.createElement("section");sec.className="qt-embed";sec.setAttribute("aria-label","Embed a tool on your site");
 sec.innerHTML='<h2>Have a blog or website? Embed any calculator free</h2><p>Copy the code and paste it on your page; your visitors see a button that opens the calculator here.</p>'+
  '<label class="qt-embed-label" for="qtEmbedTool">Choose the tool</label><select id="qtEmbedTool" class="qt-embed-select">'+
  QT_CATALOG.map(t=>'<option value="'+t[0]+'">'+qtEsc(t[1])+"</option>").join("")+"</select>"+
  '<label class="qt-embed-label" for="qtEmbedCode">Embed code</label><textarea id="qtEmbedCode" class="qt-embed-code" rows="4" readonly dir="ltr"></textarea>'+
  '<button type="button" class="qt-install-btn" data-qt-embed-copy>Copy code</button> <span class="qt-embed-status" aria-live="polite"></span>';
 const main=document.querySelector("main");if(main)main.appendChild(sec);
 const sel=sec.querySelector("#qtEmbedTool"),code=sec.querySelector("#qtEmbedCode"),status=sec.querySelector(".qt-embed-status");
 const render=()=>{
  const slug=sel.value,title=qtToolTitle(slug);
  code.value='<div style="border:1.5px solid #DEDED4;border-radius:20px;padding:20px;font-family:sans-serif;text-align:center;background:#F7F7F2">\n'+
   '  <p style="margin:0 0 12px;font-weight:700;color:#17141F">'+title+'</p>\n'+
   '  <a href="https://quicktinyv2.vercel.app/tools/'+slug+'" target="_blank" rel="noopener" style="display:inline-block;background:#2A2536;color:#fff;padding:12px 26px;border-radius:999px;text-decoration:none;font-weight:700">Calculate it free on QuickTiny</a>\n</div>';
 };
 sel.addEventListener("change",render);render();
 sec.querySelector("[data-qt-embed-copy]").addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(code.value);status.textContent="Code copied ✓";}
  catch(e){code.select();status.textContent="Select the code and copy it manually.";}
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

/* qt-unify.css/js are loaded directly by each English page (/assets/qt-unify.css?v=glassall20261224) */
