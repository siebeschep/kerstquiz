// klein gereedschap voor beide schermen
const $=s=>document.querySelector(s);
function h(tag,attr,...kids){const e=document.createElement(tag);for(const k in attr||{}){const v=attr[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='style')e.style.cssText=v;else if(k==='value')e.value=v;else e.setAttribute(k,v===true?'':v)}for(const c of kids.flat(9))if(c!=null&&c!==false)e.append(c);return e}
async function rpc(naam,args){const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(QUIZ.url+'/rest/v1/rpc/'+naam,{method:'POST',signal:c.signal,cache:'no-store',headers:{'content-type':'application/json',apikey:QUIZ.key},body:JSON.stringify(args)});if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(t)}}
const bewaard={lees(k){try{return localStorage.getItem(k)}catch{return null}},zet(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
// eigen link van de presentator (…#code): onthouden en meteen uit de adresbalk halen, zodat je nooit iets moet intypen
function codeUitLink(){const c=decodeURIComponent(location.hash.slice(1)).trim();if(c){bewaard.zet('kq_code',c);history.replaceState(null,'',location.pathname+location.search)}return bewaard.lees('kq_code')}
function sneeuw(n){const d=h('div',{class:'sneeuw','aria-hidden':'true'});for(let i=0;i<n;i++){const g=3+Math.random()*6;d.append(h('i',{style:`left:${Math.random()*100}%;width:${g}px;height:${g}px;animation-duration:${12+Math.random()*14}s;animation-delay:-${Math.random()*26}s;opacity:${.4+Math.random()*.5}`}))}document.body.prepend(d)}
// scherm wakker houden. Safari geeft dit pas na een echte tik op de pagina (ook na elke herlaadbeurt), daarom weet houdtWakker() of het echt gelukt is.
// Kan de gsm het niet zelf, dan speelt een onzichtbaar stil filmpje; dat mag niet "loop" zijn, want dan telt het niet mee op een iPhone.
let slot=null,vraagt=0,film=null,mislukt=0;
const houdtWakker=()=>!!(slot&&!slot.released)||!!(film&&!film.paused);
function speelFilm(){if(!film){film=document.createElement('video');film.src='img/wakker.mp4';film.playsInline=true;film.setAttribute('playsinline','');film.setAttribute('aria-hidden','true');film.tabIndex=-1;film.style.cssText='position:fixed;right:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none';
  film.addEventListener('timeupdate',()=>{if(film.currentTime>8)film.currentTime=Math.random()});film.addEventListener('ended',()=>{film.currentTime=0;film.play().catch(()=>{})});document.body.append(film)}
 try{navigator.audioSession.type='ambient'}catch{} // muziek op de gsm gewoon laten doorspelen
 if(film.paused)return film.play().catch(()=>{})}
async function wakker(e){if(document.visibilityState!=='visible')return;const tik=['click','touchend','keydown'].includes(e?.type),nu=Date.now();
 if(slot&&!slot.released||(vraagt&&nu-vraagt<4000&&!tik))return;vraagt=nu;
 if(!navigator.wakeLock){if(tik)await speelFilm();vraagt=0;return}
 try{const s=await Promise.race([navigator.wakeLock.request('screen'),new Promise((_,n)=>setTimeout(()=>n(0),3000))]);neem(s)}
 catch{if(tik&&!houdtWakker()){mislukt++;await speelFilm()}}
 vraagt=0}
function neem(s){const oud=slot;slot=s;s.addEventListener('release',()=>{if(slot===s){slot=null;setTimeout(wakker,300)}});if(oud&&oud!==s&&!oud.released)oud.release().catch(()=>{});film?.pause()}
// elke minuut vernieuwen, voor het geval de gsm het stilletjes loslaat
setInterval(async()=>{if(document.visibilityState==='visible'&&slot&&!slot.released)try{neem(await navigator.wakeLock.request('screen'))}catch{}},60000);
for(const e of['click','touchend','keydown'])document.addEventListener(e,wakker,{passive:true,capture:true});document.addEventListener('visibilitychange',wakker);
for(const e of['pageshow','focus','load'])addEventListener(e,wakker);setInterval(wakker,3000);wakker();
// een antwoord uit meerdere stukken naast het juiste leggen: per stuk juist of fout
function stukVoorStuk(soort,goed,mijn){mijn=mijn||'';
 if(soort==='koppel'||soort==='zak'){const M=Object.fromEntries(mijn.split(' + ').filter(Boolean).map(x=>x.split(' = ')));return goed.split(' + ').map(x=>{const[l,j]=x.split(' = ');return{l,t:M[l]||'',j,ok:M[l]===j}})}
 if(soort==='volgorde'||soort==='vlag'){const M=mijn.split(' → ');return goed.split(' → ').map((j,i)=>({l:String(i+1),t:M[i]==='?'?'':M[i]||'',j,ok:M[i]===j}))}
 if(soort==='meer'){const G=goed.split(' + ');return mijn.split(' + ').filter(Boolean).map(t=>({l:'',t,j:'',ok:G.includes(t)}))}
 return null}
const VERF={Rood:'#C8322F',Wit:'#F8F6EF',Groen:'#2C8A4A',Blauw:'#2B57A5',Geel:'#F2C53D',Zwart:'#26242A'};
// een kleine vlag in de gekozen kleuren
const vlagje=(t,x)=>h('div',{class:'vlag klein'+(x.staand?'':' liggend'),role:'img','aria-label':t.replace(/ → /g,', ')},t.split(' → ').map((k,i)=>h('i',{style:`flex:${x.banen[i]};background:${VERF[k]||'#e9e4d8'}`})));
const BAL=['effen0','effen3','effen2','effen1'];
// één verzoek tegelijk; komt er intussen een nieuwe vraag, dan volgt er precies één extra
function enkel(f){let nu=null,na=null;const uit=()=>{if(!nu){nu=f().finally(()=>{nu=null});return nu}return na??=nu.then(()=>{na=null;return uit()})};return uit}
// live seintjes ("er is iets veranderd"), zonder inhoud. Valt dit weg, dan blijft het gewone ophalen werken.
const live={aan:false,ws:null,
 luister(kanaal,cb){let klop;const open=()=>{let w;try{w=new WebSocket(QUIZ.url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(QUIZ.key)+'&vsn=1.0.0')}catch{return}
   live.ws=w;const t='realtime:'+kanaal;let ref=1;w.onopen=()=>{w.send(JSON.stringify({topic:t,event:'phx_join',ref:'1',join_ref:'1',payload:{config:{broadcast:{ack:false,self:false},presence:{key:''},postgres_changes:[],private:false}}}));clearInterval(klop);klop=setInterval(()=>w.readyState===1&&w.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++ref)})),25000)};
   w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(m.topic===t&&m.event==='phx_reply'&&m.ref==='1')live.aan=m.payload?.status==='ok';if(m.event==='broadcast')cb()};
   w.onclose=()=>{live.aan=false;clearInterval(klop);setTimeout(open,2500+Math.random()*1500)};w.onerror=()=>w.close()};open()},
 sein(kanaal){fetch(QUIZ.url+'/realtime/v1/api/broadcast',{method:'POST',keepalive:true,headers:{'content-type':'application/json',apikey:QUIZ.key},body:JSON.stringify({messages:[{topic:kanaal,event:'nieuw',payload:{}}]})}).catch(()=>{})}};
