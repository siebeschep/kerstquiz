const app=$('#app'); const koek=()=>(document.cookie.match(/(?:^|; )kq_token=([0-9a-f-]{36})/)||[])[1]||null, onthou=t=>{bewaard.zet('kq_token',t);document.cookie=`kq_token=${t||''};path=/kerstquiz;max-age=${t?604800:0};SameSite=Lax`};
let token=bewaard.lees('kq_token')||koek(), st=null, sleutel='', fouten=0, lus=null, rest=null, restOp=0;
let anders=0, concept='', bewerk=true, wacht=null, bezig=false, gelukt=null, tik=null;
bewaard.zet('kq_groot',null);
sneeuw(16);
function achter(n){const u=`url(img/${n?'bg'+n:'dorp'}.webp?v=3)`;const a=$('#achter');if(a.dataset.u!==u){a.dataset.u=u;a.style.backgroundImage=u;a.style.backgroundPositionX=n?'36%':'6%'}}
function kop(){const r=st&&st.ronde;return h('header',{class:'kop'},r?h('img',{src:`img/ronde${r}.webp`,alt:''}):null,h('b',{},r?`Ronde ${r}: ${st.thema}`:(st?st.naam:'')))}
// zelfde slinger als in de PowerPoint: vorm, kleuren en snoer wisselen per ronde
function lampjes(){const K=['geel','rood','groen','blauw','rood'],n=st.ronde-1,vorm=['lamp','lantaarn','gster','bol'][n%4],snoer=['#2B4A36','#3A2A24','#C9A24B','#8E2226'][n%4];
 return h('div',{class:'lampjes '+vorm,style:`--snoer:${snoer}`,role:'img','aria-label':`Vraag ${st.k} van 5`},[1,2,3,4,5].map(i=>{const k=i<=st.k?K[(i-1+n)%5]:'uit';return h('span',{class:(i===st.k?'nu ':'')+k,style:`background-image:url(img/${vorm}_${k}.webp?v=2)`},i)}))}
function toon(midden,...k){app.replaceChildren(st?kop():h('header',{class:'kop'}),...(st&&['open','dicht','antwoord'].includes(st.fase)?[lampjes()]:[]),h('main',{class:'binnen'+(midden?' midden':'')},...k));scrollTo(0,0)}

// ---- aanmelden
function start(melding,naam){st=null;sleutel='start';achter(0);let f;
 const inp=h('input',{class:'veld',id:'naam',maxlength:24,autocomplete:'given-name',autocapitalize:'words',spellcheck:'false',enterkeyhint:'go',placeholder:'Je voornaam',value:naam||''});
 const kn=h('button',{class:'knop'},'Meedoen');
 f=h('form',{onsubmit:e=>{e.preventDefault();doe(inp.value.trim(),false)}},h('label',{for:'naam'},'Wat is je voornaam?'),inp,melding?h('div',{class:'fout',role:'alert'},melding):null,kn);
 toon(true,h('h1',{},'Kerstquiz 2026'),f);
 async function doe(n,verder){if(!n){start('Typ eerst je voornaam.');return}kn.disabled=true;kn.textContent='Even geduld…';
  try{const r=await rpc('kq_meedoen',{p_naam:n,p_verder:verder});
   if(r.token){token=r.token;onthou(token);wakker();haal()}
   else if(r.fout==='nieuw')toon(true,h('h1',{},'De quiz is al bezig'),h('p',{},'Speelde je daarnet al mee? Geef dan dezelfde naam in als toen, dan heb je al je punten nog.'),h('button',{class:'knop',onclick:()=>start(null,'')},'Ik speelde al mee'),h('button',{class:'knop stil',onclick:()=>doe(n,true)},`${n} is een nieuwe speler`));
   else if(r.fout==='bestaat')toon(true,h('h1',{},`Er doet al een ${r.naam} mee.`),h('p',{},'Ben jij dat zelf? Dan ga je verder met al je punten.'),h('button',{class:'knop',onclick:()=>doe(n,true)},`Ja, ik ben ${r.naam}`),h('button',{class:'knop stil',onclick:()=>start('Zet er een letter bij, bijvoorbeeld '+r.naam+' V.',r.naam+' ')},'Nee, ik ben iemand anders'));
   else start(r.fout==='vol'?'Er doen al te veel mensen mee. Vraag het aan de presentator.':'Dat lukte niet. Probeer nog eens.',n)
  }catch{start('Geen verbinding. Kijk of je internet hebt en probeer opnieuw.',n)}}}

// ---- bewaren: altijd de laatste versie, blijft proberen tot het lukt
function bewaar(tekst,klaar){wacht={nr:st.nr,tekst,klaar};stuur()}
async function stuur(){if(bezig||!wacht)return;bezig=true;const w=wacht;wacht=null;
 try{const r=await rpc('kq_antwoord',{p_token:token,p_nr:w.nr,p_tekst:w.tekst,p_klaar:w.klaar});bezig=false;
  if(r.ok){live.sein('kq-ps');if(!wacht)gelukt=w}else if(r.fout==='dicht'&&st&&st.nr===w.nr&&st.fase==='open')haal()}
 catch{bezig=false;if(!wacht)wacht=w;setTimeout(stuur,1200)}
 status();if(wacht&&!bezig)setTimeout(stuur,60)}
function status(){const s=$('#status');if(!s||!st||st.fase!=='open')return;const mijn=wacht||bezig;const keuze=['keuze','waar'].includes(st.soort);
 if(keuze){s.hidden=concept==='';s.className='status'+(mijn?'':' ok');s.textContent=mijn?'Even versturen…':'Je antwoord is binnen. Veranderen mag nog.'}
 else{s.hidden=bewerk;s.className='status'+(mijn?'':' ok');s.textContent=mijn?'Even versturen…':'Je antwoord is binnen.'}}

// ---- vraag
function vraagKeuze(){const o=st.opties,g=st.soort==='waar';
 const doos=h('div',{class:(g?'ballen':'groep vier')+(concept?' andere':''),role:'group','aria-label':'Antwoorden'},o.map((t,i)=>{
  const at={type:'button','aria-pressed':String(concept===t),onclick:()=>{concept=t;doos.classList.add('andere');[...doos.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));navigator.vibrate?.(30);bewaar(t,true);status()}};
  return g?h('button',{class:'grotebal',style:`background-image:url(img/${i?'effen0':'effen3'}.webp)`,...at},t):h('button',{class:'optie',...at},h('i',{class:i===3?'donker':'',style:`background-image:url(img/${BAL[i]}.webp)`},'ABCD'[i]),h('span',{},t))}));
 return doos}
function vraagOpen(){const d=h('div',{class:'groep'}),getal=['nummer','gok'].includes(st.soort);
 function teken(focus){if(bewerk){const inp=h('input',{class:'veld','aria-label':'Je antwoord',maxlength:80,autocomplete:'off',autocorrect:'off',spellcheck:'false',enterkeyhint:'send',inputmode:getal?'decimal':'text',placeholder:getal?'Typ een getal':'Typ je antwoord',value:concept,oninput:()=>{concept=inp.value;if(!tik)tik=setTimeout(()=>{tik=null;if(bewerk)bewaar(concept,false)},200)}});
   d.replaceChildren(h('form',{onsubmit:e=>{e.preventDefault();concept=inp.value.trim();if(!concept){inp.focus();return}clearTimeout(tik);tik=null;bewerk=false;inp.blur();bewaar(concept,true);teken();status()}},inp,h('button',{class:'knop'},'Verstuur')));if(focus)inp.focus()}
  else d.replaceChildren(h('div',{class:'briefje'},h('small',{},'Jouw antwoord'),concept),h('button',{class:'knop stil',type:'button',onclick:()=>{bewerk=true;teken(true);status()}},'Antwoord veranderen'))}
 teken();return d}
function klok(){const k=$('#klok');if(!k||rest==null)return;const s=Math.max(0,Math.ceil(rest-(performance.now()-restOp)/1000));k.lastChild.textContent=s;k.firstChild.firstChild.style.width=Math.min(100,s/(st.seconden||60)*100)+'%';k.classList.toggle('bijna',s<=10)}
setInterval(klok,250);

function teken(){
 const f=st.fase;
 if(f==='lobby'){achter(0);toon(true,h('img',{class:'zweef',src:'img/ronde7.webp',alt:''}),h('h1',{},`Dag ${st.naam}!`),h('p',{},'Je doet mee. De eerste vraag verschijnt hier vanzelf.'),h('p',{},'Laat dit scherm gewoon openstaan.'))}
 else if(f==='ronde'){achter(st.ronde);for(const k of['geel','rood','groen','blauw','uit'])new Image().src=`img/${['lamp','lantaarn','gster','bol'][(st.ronde-1)%4]}_${k}.webp?v=2`;toon(true,h('img',{class:'zweef ploep',src:`img/ronde${st.ronde}.webp`,alt:''}),h('h1',{},`Ronde ${st.ronde}`),h('h1',{style:'color:var(--goud)'},st.thema),st.seconden?h('p',{},'Je hebt 60 seconden per vraag.'):null,st.max===40?h('p',{},'Deze ronde telt dubbel!'):null,st.max===60?h('p',{},'Gok een getal. Wie er het dichtst bij zit, krijgt ook punten.'):null)}
 else if(f==='open'){achter(st.ronde);navigator.vibrate?.(80);
  toon(false,h('h1',{},st.vraag),st.seconden?h('div',{class:'klok',id:'klok',role:'timer'},h('div',{},h('i')),h('span')):null,['keuze','waar'].includes(st.soort)?vraagKeuze():vraagOpen(),h('div',{class:'status',id:'status',role:'status',hidden:true}));klok();status()}
 else if(f==='dicht'){achter(st.ronde);const a=st.mijn;toon(false,h('h1',{},st.vraag),a?h('div',{class:'briefje'},h('small',{},'Jouw antwoord'),a):h('p',{},'Je hebt niets ingevuld. Volgende keer beter!'),h('div',{class:'status'},'Antwoorden zijn gesloten. Kijk naar het grote scherm.'))}
 else if(f==='antwoord'){achter(st.ronde);const j=st.juist,ant=st.antwoord+(st.uitleg?` (${st.uitleg})`:'');
  toon(true,j||st.dichtbij?h('img',{class:'ploep',style:'width:9rem',src:'img/ster.webp',alt:''}):null,h('h1',{},j?'Juist!':st.dichtbij?'Heel dichtbij!':st.mijn?'Helaas, niet juist':'Je had niets ingevuld'),
   st.mijn&&!j?h('p',{},'Jij antwoordde: '+st.mijn):null,h('div',{class:'briefje'},h('small',{},'Het juiste antwoord'),ant));
  if(j&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const r=h('div',{class:'regen'});for(let i=0;i<14;i++)r.append(h('img',{src:'img/ster.webp',alt:'',style:`left:${Math.random()*96}%;animation-delay:${Math.random()*.9}s`}));document.body.append(r);setTimeout(()=>r.remove(),4500)}}
 else if(f==='pauze'){achter(0);toon(true,h('img',{class:'zweef',src:'img/ronde4.webp',alt:''}),h('h1',{},'Pauze!'),h('p',{},'Smakelijk! Straks gaan we verder met deel 2.'),h('p',{},'Je mag je gsm wegleggen: je punten blijven bewaard. Open daarna gewoon deze pagina opnieuw.'))}
 else if(f==='einde'){achter(0);toon(true,h('img',{class:'zweef',src:'img/ster.webp',alt:''}),h('h1',{},'De quiz is gedaan!'),h('p',{},'Wie wint er? Kijk naar het grote scherm.'))}
 else if(f==='uitslag'){achter(0);const p=st.plaats;toon(true,h('img',{class:'ploep',style:'width:9rem',src:'img/ster.webp',alt:''}),h('h1',{},p===1?`Gewonnen! Proficiat, ${st.naam}!`:`Je bent ${p}${p===1||p===8||p>=20?'ste':'de'}, ${st.naam}!`),h('div',{class:'briefje'},h('small',{},'Jouw punten'),st.punten),h('p',{},`Je had ${st.aantal_juist} van de 55 vragen juist.`),h('p',{},'Bedankt om mee te spelen en zalig Kerstmis!'))}
}
const haal=enkel(async function(){clearTimeout(lus);if(!token){start();return}let wachttijd=1000;
 try{const r=await rpc('kq_speler',{p_token:token});fouten=0;$('#net').hidden=true;
  if(r.fout){token=null;onthou(null);start('Vul je naam opnieuw in om mee te spelen.');return}
  const oud=st;st=r;
  if(oud&&oud.nr===r.nr&&r.fase==='open'&&oud.fase==='open'&&r.aangepast!==oud.aangepast){ // de presentator heeft dit antwoord veranderd: dat wint altijd
   clearTimeout(tik);tik=null;wacht=null;anders=0;concept=r.mijn||'';bewerk=!r.mijn;sleutel=''}rest=r.rest;restOp=performance.now();
  const s=[r.fase,r.nr,r.naam,r.fase==='antwoord'?r.juist+'|'+r.dichtbij+'|'+r.mijn:r.fase==='dicht'?r.mijn:r.fase==='uitslag'?r.plaats+'|'+r.punten:''].join('§');
  if(s!==sleutel){
   if(r.fase==='open'&&(!oud||oud.nr!==r.nr||oud.fase!=='open')){if(!oud||oud.nr!==r.nr||oud.fase!=='open'){concept=r.mijn||'';bewerk=!r.klaar;gelukt=null}}
   if(oud&&oud.fase==='open'&&r.fase==='dicht'&&bewerk&&concept.trim()&&concept.trim()!==r.mijn&&oud.nr===r.nr&&r.aangepast===oud.aangepast){clearTimeout(tik);tik=null;wacht={nr:r.nr,tekst:concept.trim(),klaar:true};stuur()}
   sleutel=s;teken()}
  else if(r.fase==='open'&&!wacht&&!bezig&&r.klaar&&r.mijn!==concept&&(['keuze','waar'].includes(r.soort)||!bewerk)){if(++anders>1){anders=0;concept=r.mijn;teken()}}else anders=0; // presentator paste het aan
 }catch{if(++fouten>=3)$('#net').hidden=false;wachttijd=2000}
 lus=setTimeout(haal,document.hidden?6000:wachttijd+Math.random()*250)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&token)haal()});
addEventListener('online',()=>{if(token)haal()});live.luister('kq-spelers',()=>{if(token)haal()});addEventListener('pageshow',e=>{if(e.persisted&&token)haal()});
if(token){achter(0);toon(true,h('h1',{},'Welkom terug!'),h('p',{},'Even je spel ophalen…'))}
haal();
