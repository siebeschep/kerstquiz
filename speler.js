const app=$('#app'); const koek=()=>(document.cookie.match(/(?:^|; )kq_token=([0-9a-f-]{36})/)||[])[1]||null, onthou=t=>{bewaard.zet('kq_token',t);document.cookie=`kq_token=${t||''};path=/kerstquiz;max-age=${t?604800:0};SameSite=Lax`};
let token=bewaard.lees('kq_token')||koek(), st=null, sleutel='', fouten=0, lus=null, rest=null, restOp=0;
let oefen=null, anders=0, concept='', bewerk=true, wacht=null, bezig=false, gelukt=null, tik=null;
bewaard.zet('kq_groot',null);
sneeuw(16);
function achter(n){const u=`url(img/${n?'bg'+n:'dorp'}.webp?v=3)`;const a=$('#achter');if(a.dataset.u!==u){a.dataset.u=u;a.style.backgroundImage=u;a.style.backgroundPositionX=n?'36%':'6%'}}
function kop(){const r=st&&st.ronde;return h('header',{class:'kop'},r?h('img',{src:`img/ronde${r}.webp`,alt:''}):null,h('b',{},oefen!=null?`Oefening ${oefen+1} van ${OEF.length}`:r?`Ronde ${r}: ${st.thema}`:(st?st.naam:'')))}
// zelfde slinger als in de PowerPoint: vorm, kleuren en snoer wisselen per ronde
const VORM=['lamp','lantaarn','gster','koek','klok','vlok','bol','pakje','want','boompje','sok'],HOOG={lamp:.55,lantaarn:.61,koek:.575,klok:.57,vlok:.606,pakje:.635,want:.65,boompje:.67,sok:.55};
const FIG=['rendier','pinguin','elf','uil','koekman','vos','ijsbeer','kat','notenkraker','konijn','roodborst','eekhoorn'],fig=(n,k)=>`img/fig_${FIG[(n*5+(k-1)*7)%12]}.webp`;
function lampjes(){const K=['geel','rood','groen','blauw','rood'],n=st.ronde-1,vorm=VORM[n%11],snoer=['#2B4A36','#3A2A24','#C9A24B','#8E2226'][n%4];
 return h('div',{class:'lampjes '+vorm,style:`--snoer:${snoer};--zak:${(((HOOG[vorm]||.625)-.5)*5.9).toFixed(2)}rem`,role:'img','aria-label':`Vraag ${st.k} van 5`},[1,2,3,4,5].map(i=>{const k=i<=st.k?K[(i-1+n)%5]:'uit';return h('span',{class:(i===st.k?'nu ':'')+k,style:`background-image:url(img/${vorm}_${k}.webp?v=2)`},i)}))}
function toon(midden,...k){if(st&&st.ronde){const z=i=>i?i:'';app.style.setProperty('--strook',`url(img/strook${z((st.ronde+st.k)%4)}.webp)`);app.style.setProperty('--kaart',`url(img/kaart${z((st.ronde*2+st.k)%4)}.webp)`)}
 app.replaceChildren(st?kop():h('header',{class:'kop'}),...(st&&['open','dicht','antwoord'].includes(st.fase)?[lampjes()]:[]),h('main',{class:'binnen'+(midden?' midden':'')},...k),oefen!=null?oefenVoet():'');scrollTo(0,0)}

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
function bewaar(tekst,klaar){if(oefen!=null){st.klaar=klaar&&!!tekst;st.mijn=tekst;status();oefenKnop();return}wacht={nr:st.nr,tekst,klaar};stuur()}
async function stuur(){if(bezig||!wacht)return;bezig=true;const w=wacht;wacht=null;
 try{const r=await rpc('kq_antwoord',{p_token:token,p_nr:w.nr,p_tekst:w.tekst,p_klaar:w.klaar});bezig=false;
  if(r.ok){live.sein('kq-ps');if(!wacht)gelukt=w}else if(r.fout==='dicht'&&st&&st.nr===w.nr&&st.fase==='open')haal()}
 catch{bezig=false;if(!wacht)wacht=w;setTimeout(stuur,1200)}
 status();if(wacht&&!bezig)setTimeout(stuur,60)}
function status(){const s=$('#status');if(!s||!st||st.fase!=='open')return;const mijn=wacht||bezig;const keuze=TIK.includes(st.soort),nodig=st.soort==='meer'?st.extra.aantal:st.soort==='volgorde'?st.opties.length:0,al=nodig?delen(concept).length:0;
 if(vol){vol=false;s.hidden=false;s.className='status let';s.textContent=`Je koos er al ${nodig}. Tik eerst op eentje dat weg mag.`;return}
 if(nodig&&al<nodig){s.hidden=!al;s.className='status';s.textContent=st.soort==='meer'?`Kies er nog ${nodig-al}.`:`Tik nu op nummer ${al+1}.`;return}
 if(keuze){s.hidden=concept==='';s.className='status'+(mijn?'':' ok');s.textContent=mijn?'Even versturen…':'Je antwoord is binnen. Veranderen mag nog.'}
 else{s.hidden=bewerk;s.className='status'+(mijn?'':' ok');s.textContent=mijn?'Even versturen…':'Je antwoord is binnen.'}}

// ---- vraag
const TIK=['keuze','waar','beeld','meer','volgorde'],SEP={meer:' + ',volgorde:' → '}; let vol=false;
const delen=t=>t?t.split(SEP[st.soort]):[];
// een antwoord netjes tonen: volgorde als genummerd lijstje, meerdere antwoorden met "en"
const mooi=t=>st.soort==='volgorde'?h('span',{class:'rijtje'},t.split(' → ').map((x,i)=>h('span',{},`${i+1}. ${x}`))):st.soort==='meer'?t.split(' + ').join(', ').replace(/, ([^,]*)$/,' en $1'):t;
function vraagKeuze(){const o=st.opties,s=st.soort,g=s==='waar',b=s==='beeld',V=['bal','klok','pakje'][(st.ronde+st.k)%3];
 const doos=h('div',{class:(g?'ballen v'+V:b?'platen':'groep vier')+(concept?' andere':''),role:'group','aria-label':'Antwoorden'},o.map((t,i)=>{
  const at={type:'button','aria-pressed':String(concept===t),onclick:()=>{concept=t;doos.classList.add('andere');[...doos.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));navigator.vibrate?.(30);bewaar(t,true);status()}};
  if(b)return h('button',{class:'plaat',...at},h('i',{class:i===3?'donker':'',style:`background-image:url(img/${BAL[i]}.webp)`},'ABCD'[i]),h('img',{src:`img/${st.extra.beelden[i]}.webp`,alt:''}),h('span',{},t));
  return g?h('button',{class:'grotebal',style:`background-image:url(img/${V==='bal'?(i?'effen0':'effen3'):`groot_${V}_${i?'rood':'groen'}`}.webp)`,...at},t):h('button',{class:'optie',...at},h('i',{class:i===3?'donker':'',style:`background-image:url(img/${BAL[i]}.webp)`},'ABCD'[i]),h('span',{},t))}));
 return doos}
// meerdere antwoorden aanduiden, of alles in de juiste volgorde aantikken
function vraagMeer(){const o=st.opties,vlg=st.soort==='volgorde',max=vlg?o.length:st.extra.aantal,uit=h('div',{class:'groep'});
 const zet=L=>{if(!vlg)L.sort((a,b)=>o.indexOf(a)-o.indexOf(b));concept=L.join(SEP[st.soort]);navigator.vibrate?.(30);bewaar(concept,L.length===max);teken();status()};
 function teken(){const L=delen(concept);
  uit.replaceChildren(h('p',{class:'hulp'},vlg?'Tik ze aan in de juiste volgorde.':`Kies er ${max}.`),
   h('div',{class:'groep '+(o.length>4?'zes':vlg?'':'vier')+(L.length===max&&!vlg?' andere':'')},o.map((t,i)=>{const p=L.indexOf(t),aan=p>=0;return h('button',{type:'button',class:'optie'+(vlg?' vlg':''),'aria-pressed':String(aan),'aria-label':vlg&&aan?`${t}, nummer ${p+1}`:null,onclick:()=>{if(aan)zet(L.filter(x=>x!==t));else if(L.length<max)zet([...L,t]);else{vol=true;status()}}},
     vlg?h('i',{class:'donker'+(aan?'':' leeg'),style:aan?'background-image:url(img/effen1.webp)':''},aan?p+1:''):h('i',{class:i%4===3?'donker':'',style:`background-image:url(img/${BAL[i%4]}.webp)`},'ABCDEF'[i]),h('span',{},t))})),
   vlg&&L.length?h('button',{class:'knop stil',type:'button',onclick:()=>zet([])},'Opnieuw beginnen'):'')}
 teken();return uit}
function vraagOpen(){const d=h('div',{class:'groep'}),getal=['nummer','gok'].includes(st.soort);
 function teken(focus){if(bewerk){const inp=h('input',{class:'veld','aria-label':'Je antwoord',maxlength:80,autocomplete:'off',autocorrect:'off',spellcheck:'false',enterkeyhint:'send',inputmode:getal?'decimal':'text',placeholder:st.soort==='gok'&&st.extra?.tot?`Tussen ${st.extra.van} en ${st.extra.tot}`:getal?'Typ een getal':'Typ je antwoord',value:concept,oninput:()=>{concept=inp.value;if(!tik)tik=setTimeout(()=>{tik=null;if(bewerk)bewaar(concept,false)},200)}});
   d.replaceChildren(h('form',{onsubmit:e=>{e.preventDefault();concept=inp.value.trim();if(!concept){inp.focus();return}clearTimeout(tik);tik=null;bewerk=false;inp.blur();bewaar(concept,true);teken();status()}},inp,h('button',{class:'knop'},'Verstuur')));if(focus)inp.focus()}
  else d.replaceChildren(h('div',{class:'briefje'},h('small',{},'Jouw antwoord'),concept),h('button',{class:'knop stil',type:'button',onclick:()=>{bewerk=true;teken(true);status()}},'Antwoord veranderen'))}
 teken();return d}
function klok(){const k=$('#klok');if(!k||rest==null)return;const s=Math.max(0,Math.ceil(rest-(performance.now()-restOp)/1000));k.lastChild.textContent=s;k.firstChild.firstChild.style.width=Math.min(100,s/(st.seconden||60)*100)+'%';k.classList.toggle('bijna',s<=10)}
setInterval(klok,250);

function teken(){
 const f=st.fase;
 if(f==='lobby'){achter(0);toon(true,h('img',{class:'zweef',src:`img/fig_${FIG[[...st.naam].reduce((a,c)=>a+c.charCodeAt(0),0)%12]}.webp`,alt:''}),h('h1',{},`Dag ${st.naam}!`),h('p',{},'Je doet mee. De eerste vraag verschijnt hier vanzelf.'),h('button',{class:'knop',onclick:()=>oefening(0)},'Even oefenen'))}
 else if(f==='ronde'){achter(st.ronde);for(const k of['geel','rood','groen','blauw','uit'])new Image().src=`img/${VORM[(st.ronde-1)%11]}_${k}.webp?v=2`;toon(true,h('img',{class:'zweef ploep',src:`img/ronde${st.ronde}.webp`,alt:''}),h('h1',{},`Ronde ${st.ronde}`),h('h1',{style:'color:var(--goud)'},st.thema),st.seconden?h('p',{},'Je hebt 60 seconden per vraag.'):null,st.max===40?h('p',{},'Deze ronde telt dubbel!'):null,st.max===60?h('p',{},'Gok een getal. Wie er het dichtst bij zit, krijgt ook punten.'):null)}
 else if(f==='open'){achter(st.ronde);navigator.vibrate?.(80);
  toon(false,h('h1',{},st.vraag),st.extra?.hint?h('p',{class:'hulp'},st.extra.hint):null,st.seconden?h('div',{class:'klok',id:'klok',role:'timer'},h('div',{},h('i')),h('span')):null,SEP[st.soort]?vraagMeer():TIK.includes(st.soort)?vraagKeuze():vraagOpen(),h('div',{class:'status',id:'status',role:'status',hidden:true}));klok();status()}
 else if(f==='dicht'){achter(st.ronde);const a=st.mijn;toon(false,h('h1',{},st.vraag),a?h('div',{class:'briefje'},h('small',{},'Jouw antwoord'),mooi(a)):h('p',{},'Je hebt niets ingevuld. Volgende keer beter!'),h('div',{class:'status'},'Antwoorden zijn gesloten. Kijk naar het grote scherm.'))}
 else if(f==='antwoord'){achter(st.ronde);const j=st.juist,ant=[mooi(st.antwoord),st.uitleg?` (${st.uitleg})`:null];
  toon(true,h('div',{class:'samen'},h('img',{class:'ploep',src:fig(st.ronde,st.k),alt:''}),j||st.dichtbij?h('img',{class:'ploep ster',src:'img/ster.webp',alt:''}):null),h('h1',{},j?'Juist!':st.dichtbij?(st.soort==='gok'?'Heel dichtbij!':'Deels juist!'):st.mijn?'Helaas, niet juist':'Je had niets ingevuld'),
   st.dichtbij&&st.soort!=='gok'?h('p',{},'Je krijgt de helft van de punten.'):null,st.mijn&&!j?h('p',{},'Jij antwoordde: ',st.soort==='volgorde'?st.mijn.split(' → ').join(', '):mooi(st.mijn)):null,h('div',{class:'briefje'},h('small',{},'Het juiste antwoord'),...ant));
  if(j&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const r=h('div',{class:'regen'});for(let i=0;i<14;i++)r.append(h('img',{src:'img/ster.webp',alt:'',style:`left:${Math.random()*96}%;animation-delay:${Math.random()*.9}s`}));document.body.append(r);setTimeout(()=>r.remove(),4500)}}
 else if(f==='pauze'){achter(0);toon(true,h('img',{class:'zweef',src:'img/fig_koekman.webp',alt:''}),h('h1',{},'Pauze!'),h('p',{},'Smakelijk! Straks gaan we verder met deel 2.'),h('p',{},'Je mag je gsm wegleggen: je punten blijven bewaard. Open daarna gewoon deze pagina opnieuw.'))}
 else if(f==='einde'){achter(0);toon(true,h('img',{class:'zweef',src:'img/ster.webp',alt:''}),h('h1',{},'De quiz is gedaan!'),h('p',{},'Wie wint er? Kijk naar het grote scherm.'))}
 else if(f==='uitslag'){achter(0);const p=st.plaats;toon(true,h('img',{class:'ploep',style:'width:9rem',src:'img/ster.webp',alt:''}),h('h1',{},p===1?`Gewonnen! Proficiat, ${st.naam}!`:`Je bent ${p}${p===1||p===8||p>=20?'ste':'de'}, ${st.naam}!`),h('div',{class:'briefje'},h('small',{},'Jouw punten'),st.punten),h('p',{},`Je had ${st.aantal_juist} van de 55 vragen juist.`),h('p',{},'Bedankt om mee te spelen en zalig Kerstmis!'))}
}
const haal=enkel(async function(){clearTimeout(lus);if(!token){start();return}let wachttijd=1000;
 try{const r=await rpc('kq_speler',{p_token:token});fouten=0;$('#net').hidden=true;
  if(r.fout){token=null;onthou(null);start();return}
  if(oefen!=null){if(r.fase==='lobby'){lus=setTimeout(haal,wachttijd);return}oefen=null;st=null;sleutel=''}
  const oud=st;st=r;
  if(oud&&oud.nr===r.nr&&r.fase==='open'&&oud.fase==='open'&&r.aangepast!==oud.aangepast){ // de presentator heeft dit antwoord veranderd: dat wint altijd
   clearTimeout(tik);tik=null;wacht=null;anders=0;concept=r.mijn||'';bewerk=!r.mijn;sleutel=''}rest=r.rest;restOp=performance.now();
  const s=[r.fase,r.nr,r.naam,r.fase==='antwoord'?r.juist+'|'+r.dichtbij+'|'+r.mijn:r.fase==='dicht'?r.mijn:r.fase==='uitslag'?r.plaats+'|'+r.punten:''].join('§');
  if(s!==sleutel){
   if(r.fase==='open'&&(!oud||oud.nr!==r.nr||oud.fase!=='open')){if(!oud||oud.nr!==r.nr||oud.fase!=='open'){concept=r.mijn||'';bewerk=!r.klaar;gelukt=null}}
   if(oud&&oud.fase==='open'&&r.fase==='dicht'&&bewerk&&concept.trim()&&concept.trim()!==r.mijn&&oud.nr===r.nr&&r.aangepast===oud.aangepast){clearTimeout(tik);tik=null;wacht={nr:r.nr,tekst:concept.trim(),klaar:true};stuur()}
   sleutel=s;teken()}
  else if(r.fase==='open'&&!wacht&&!bezig&&r.klaar&&r.mijn!==concept&&(TIK.includes(r.soort)||!bewerk)){if(++anders>1){anders=0;concept=r.mijn;teken()}}else anders=0; // presentator paste het aan
 }catch{if(++fouten>=3)$('#net').hidden=false;wachttijd=2000}
 lus=setTimeout(haal,document.hidden?6000:wachttijd+Math.random()*250)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&token)haal()});
addEventListener('online',()=>{if(token)haal()});live.luister('kq-spelers',()=>{if(token)haal()});addEventListener('pageshow',e=>{if(e.persisted&&token)haal()});
// ---- even oefenen: alleen op deze gsm, er wordt niets bewaard. Stopt vanzelf als de quiz begint.
const OEF=[{soort:'open',vraag:'Welke kleur heeft sneeuw?',antwoord:'Wit'},
 {soort:'keuze',vraag:'In welke maand valt Kerstmis?',opties:['Mei','Juli','Oktober','December'],antwoord:'December'},
 {soort:'waar',vraag:'De kerstman draagt een rood pak',opties:['Juist','Fout'],antwoord:'Juist'},
 {soort:'beeld',vraag:'Tik op het rendier',opties:['Uil','Vos','Rendier','Kat'],extra:{beelden:['fig_uil','fig_vos','fig_rendier','fig_kat']},antwoord:'Rendier'},
 {soort:'meer',vraag:'Welke 2 dingen zijn geel?',opties:['Citroen','Gras','Tomaat','Banaan'],extra:{aantal:2},antwoord:'Citroen + Banaan'},
 {soort:'volgorde',vraag:'Zet deze dieren van klein naar groot',opties:['Paard','Muis','Olifant','Kat'],antwoord:'Muis → Kat → Paard → Olifant'}];
let echteNaam='';
function oefening(i){if(oefen==null)echteNaam=st.naam;if(i>=OEF.length){oefen=null;st=null;sleutel='';haal();return}
 oefen=i;concept='';bewerk=true;wacht=null;st={naam:echteNaam,fase:'open',nr:-1-i,ronde:i+4,k:(i%5)+1,extra:{},...OEF[i]};teken()}
function oefenKijk(){const a=concept.trim(),o=OEF[oefen],j=a.toLowerCase()===o.antwoord.toLowerCase(),L=SEP[o.soort]?o.antwoord.split(SEP[o.soort]):[],m=SEP[o.soort]?a.split(SEP[o.soort]):[],n=o.soort==='meer'?m.filter(x=>L.includes(x)).length:m.filter((x,i)=>x===L[i]).length;
 Object.assign(st,{fase:'antwoord',mijn:a,juist:j,dichtbij:!j&&(o.soort==='meer'?n===L.length-1:n>=2)});teken()}
function oefenVoet(){return h('footer',{class:'voet',id:'oefvoet'},...oefenInhoud())}
function oefenInhoud(){const klaar=st.fase==='antwoord';return[klaar?h('button',{class:'knop',onclick:()=>oefening(oefen+1)},oefen+1<OEF.length?'Volgende oefening':'Klaar met oefenen'):st.klaar?h('button',{class:'knop',onclick:oefenKijk},'Was het juist?'):'',klaar&&oefen+1===OEF.length?'':h('button',{class:'knop stil',onclick:()=>oefening(99)},'Stop met oefenen')]}
function oefenKnop(){$('#oefvoet')?.replaceChildren(...oefenInhoud())}
if(token){achter(0);toon(true,h('h1',{},'Welkom terug!'),h('p',{},'Even je spel ophalen…'))}
haal();
