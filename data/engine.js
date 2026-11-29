/* Deterministic answer validation; does not evaluate Python or JavaScript input. */
globalThis.TGN221Engine=(()=>{
const compact=s=>String(s??'').trim().replace(/"([^"\\]*(?:\\.[^"\\]*)*)"|'([^'\\]*(?:\\.[^'\\]*)*)'|\s+/g,(m,a,b)=>a!==undefined||b!==undefined?"'"+(a??b)+"'":'');
function parts(q,answer){if(!q.fields)return {};try{const value=JSON.parse(String(answer||'{}'));if(!value||Array.isArray(value)||typeof value!=='object')return {};return Object.fromEntries(q.fields.map(f=>[f.key,typeof value[f.key]==='string'?value[f.key].slice(0,500):'']));}catch{return {};}}
function fieldCorrect(q,f,value,all){const got=compact(value);if(!got)return false;
 if(q.id==='past-complete-1'&&['point1','point2'].includes(f.key))return ['a1','a2'].includes(got)&&compact(all.point1)!==compact(all.point2)&&['a1','a2'].includes(compact(all.point1))&&['a1','a2'].includes(compact(all.point2));
 if(q.id==='past-debug-3'&&f.key==='fix')return /^(?:d\[(?:0|1|2|-1|-2|-3)\]|print\(d\[(?:0|1|2|-1|-2|-3)\]\))$/.test(got)||/^(?:0|1|2|-1|-2|-3)$/.test(got);
 if(q.id==='past-complete-2'&&['a','b','c'].includes(f.key))return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(got)&&Number(got)===Number(f.answer);
 return [f.answer,...(f.aliases||[])].some(x=>compact(x)===got);
}
function earned(q,a){if(!q.fields)return String(a??'').trim()===q.answer?q.marks:0;const all=parts(q,a);return q.fields.reduce((sum,f)=>sum+(fieldCorrect(q,f,all[f.key],all)?f.marks:0),0);}
const round=n=>Math.round(n*1e8)/1e8;
function correct(q,a){return Math.abs(earned(q,a)-q.marks)<1e-7;}
function answered(q,a){if(!q.fields)return typeof a==='string'&&a.trim().length>0;const all=parts(q,a);return q.fields.every(f=>String(all[f.key]||'').trim());}
function display(q,a){if(!q.fields)return String(a??'');const all=parts(q,a);return q.fields.map(f=>f.label+': '+(all[f.key]||'—')).join('\n');}
function score(qs,answers={}){let total=0,points=0,correctCount=0,unanswered=0;const topics={};for(const q of qs){const e=earned(q,answers[q.id]);total+=q.marks;points+=e;if(correct(q,answers[q.id]))correctCount++;else if(!answered(q,answers[q.id]))unanswered++;const t=topics[q.topic]??={earned:0,total:0};t.total+=q.marks;t.earned+=e;}for(const t of Object.values(topics)){t.earned=round(t.earned);t.total=round(t.total);}return {earned:round(points),total:round(total),correct:correctCount,incorrect:qs.length-correctCount-unanswered,unanswered,percent:total?Math.round(points/total*100):0,topics};}
return {compact,parts,fieldCorrect,earned,correct,answered,display,score};
})();
if(typeof module!=='undefined')module.exports=globalThis.TGN221Engine;
