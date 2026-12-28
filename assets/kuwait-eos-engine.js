"use strict";
(function(root){
var DIVISOR_ASSUMPTION=26,VERSION=1;
var REVIEW={fixed_early:1,art41a:1,out_scope:1,commission_review:1};
function num(v){if(v===""||v===null||v===undefined)return NaN;var x=Number(v);return Number.isFinite(x)?x:NaN}
function calculateKuwaitEOS(input){
 input=input||{};var errors=[];
 if(input.commissionReview)return{ok:false,review:true,reason:"commission_review",version:VERSION,divisor:DIVISOR_ASSUMPTION};
 if(REVIEW[input.reason])return{ok:false,review:true,reason:input.reason,version:VERSION,divisor:DIVISOR_ASSUMPTION};
 var wage;
 if(input.wageMode==="breakdown"){
   var keys=["basic","allowances","periodic","cashBenefits","variableAvg"],sum=0;
   for(var i=0;i<keys.length;i++){var c=num(input.components&&input.components[keys[i]]);if(!Number.isFinite(c)||c<0)errors.push(keys[i]);else sum+=c}
   wage=sum;
   if(input.totalWage!==undefined&&input.totalWage!==null&&input.totalWage!==""){var tw=num(input.totalWage);if(!Number.isFinite(tw)||Math.abs(tw-sum)>0.005)errors.push("wageMismatch")}
 }else if(input.wageMode==="total"||!input.wageMode){wage=num(input.totalWage)}
 else errors.push("wageMode");
 if(!Number.isFinite(wage)||wage<=0)errors.push("wage");
 var years=num(input.years),months=num(input.months);
 if(!Number.isInteger(years)||years<0)errors.push("years");
 if(!Number.isInteger(months)||months<0||months>11)errors.push("months");
 var debts=(input.debts===""||input.debts===undefined||input.debts===null)?0:num(input.debts);
 if(!Number.isFinite(debts)||debts<0)errors.push("debts");
 var reason=input.reason||"full";
 if(["full","resign","fixed_expiry","art48","art41b"].indexOf(reason)<0)errors.push("reason");
 if(errors.length)return{ok:false,review:false,errors:errors,version:VERSION,divisor:DIVISOR_ASSUMPTION};
 var Y=years+months/12;
 var base=(wage/DIVISOR_ASSUMPTION)*15*Math.min(Y,5)+wage*Math.max(Y-5,0);
 var capped=Math.min(base,18*wage),capApplied=base>18*wage;
 var factor=1;
 if(reason==="resign")factor=Y<3?0:Y<5?0.5:Y<10?2/3:1;
 var gross=capped*factor,net=Math.max(gross-debts,0),excess=Math.max(debts-gross,0);
 return{ok:true,version:VERSION,divisor:DIVISOR_ASSUMPTION,wage:wage,years:years,months:months,durationYears:Y,reason:reason,base:base,capped:capped,capApplied:capApplied,factor:factor,gross:gross,debts:debts,net:net,debtExcess:excess};
}
function encodeInputs(input){
 var p=new URLSearchParams();p.set("v",String(VERSION));
 p.set("wm",input.wageMode||"total");
 if(input.wageMode==="breakdown"){["basic","allowances","periodic","cashBenefits","variableAvg"].forEach(function(k){p.set(k,String(input.components[k]))});if(input.totalWage!==undefined&&input.totalWage!==null&&input.totalWage!=="")p.set("w",String(input.totalWage))}
 else p.set("w",String(input.totalWage));
 p.set("y",String(input.years));p.set("m",String(input.months));p.set("r",input.reason||"full");
 if(input.debts!==""&&input.debts!==undefined&&input.debts!==null)p.set("d",String(input.debts));
 if(input.commissionReview)p.set("cr","1");
 return p.toString();
}
function decodeInputs(search){
 var p=new URLSearchParams(search||"");
 if(!p.has("v"))return null;
 if(p.get("v")!==String(VERSION))return{unknownVersion:true};
 var input={wageMode:p.get("wm")||"total",years:p.get("y"),months:p.get("m"),reason:p.get("r")||"full",debts:p.has("d")?p.get("d"):"",commissionReview:p.get("cr")==="1"};
 if(input.wageMode==="breakdown"){input.components={};["basic","allowances","periodic","cashBenefits","variableAvg"].forEach(function(k){input.components[k]=p.get(k)})}
 input.totalWage=p.get("w");
 return input;
}
function breakdownTotal(components){var keys=["basic","allowances","periodic","cashBenefits","variableAvg"],sum=0;for(var i=0;i<keys.length;i++){var c=num(components&&components[keys[i]]);if(!Number.isFinite(c)||c<0)return NaN;sum+=c}return sum}
function wrapText(text,maxWidth,measure){var words=String(text).split(/\s+/).filter(Boolean),lines=[],cur="";function pushLong(w){while(measure(w)>maxWidth&&w.length>1){var lo=1,hi=w.length;while(lo<hi){var mid=Math.ceil((lo+hi)/2);if(measure(w.slice(0,mid))<=maxWidth)lo=mid;else hi=mid-1}lines.push(w.slice(0,lo));w=w.slice(lo)}return w}words.forEach(function(w){if(measure(w)>maxWidth){if(cur){lines.push(cur);cur=""}w=pushLong(w)}var t=cur?cur+" "+w:w;if(measure(t)>maxWidth&&cur){lines.push(cur);cur=w}else cur=t});if(cur)lines.push(cur);return lines.length?lines:[""]}
function isComparisonApplicable(reason){return reason==="full"||reason==="resign"}
var api={calculateKuwaitEOS:calculateKuwaitEOS,breakdownTotal:breakdownTotal,wrapText:wrapText,encodeInputs:encodeInputs,decodeInputs:decodeInputs,isComparisonApplicable:isComparisonApplicable,DIVISOR_ASSUMPTION:DIVISOR_ASSUMPTION,VERSION:VERSION};
root.KuwaitEOS=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
