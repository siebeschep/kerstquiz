// klein gereedschap voor beide schermen
const $=s=>document.querySelector(s);
function h(tag,attr,...kids){const e=document.createElement(tag);for(const k in attr||{}){const v=attr[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='style')e.style.cssText=v;else if(k==='value')e.value=v;else e.setAttribute(k,v===true?'':v)}for(const c of kids.flat(9))if(c!=null&&c!==false)e.append(c);return e}
async function rpc(naam,args){const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(QUIZ.url+'/rest/v1/rpc/'+naam,{method:'POST',signal:c.signal,cache:'no-store',headers:{'content-type':'application/json',apikey:QUIZ.key},body:JSON.stringify(args)});if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(t)}}
const bewaard={lees(k){try{return localStorage.getItem(k)}catch{return null}},zet(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
function sneeuw(n){const d=h('div',{class:'sneeuw','aria-hidden':'true'});for(let i=0;i<n;i++){const g=3+Math.random()*6;d.append(h('i',{style:`left:${Math.random()*100}%;width:${g}px;height:${g}px;animation-duration:${12+Math.random()*14}s;animation-delay:-${Math.random()*26}s;opacity:${.4+Math.random()*.5}`}))}document.body.prepend(d)}
let slot=null;async function wakker(){try{if(document.visibilityState==='visible'&&(!slot||slot.released))slot=await navigator.wakeLock?.request('screen')}catch{}}
document.addEventListener('visibilitychange',wakker);document.addEventListener('click',wakker);
const BAL=['effen0','effen3','effen2','effen1'];
