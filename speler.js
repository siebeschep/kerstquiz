const app=$('#app'); const koek=()=>(document.cookie.match(/(?:^|; )kq_token=([0-9a-f-]{36})/)||[])[1]||null, onthou=t=>{bewaard.zet('kq_token',t);document.cookie=`kq_token=${t||''};path=/kerstquiz;max-age=${t?604800:0};SameSite=Lax`};
let token=window.PROEF?null:bewaard.lees('kq_token')||koek(), st=null, sleutel='', fouten=0, lus=null, rest=null, restOp=0;
let oefen=null, anders=0, concept='', bewerk=true, wacht=null, bezig=false, gelukt=null, tik=null;
bewaard.zet('kq_groot',null);
sneeuw(16);
function achter(n){const u=`url(img/${n?'bg'+n:'dorp'}.webp?v=4)`;const a=$('#achter');if(a.dataset.u!==u){a.dataset.u=u;a.style.backgroundImage=u;a.style.backgroundPositionX=n?'36%':'6%'}}
function kop(){const r=st&&st.ronde;if(st?.extra?.schift)return h('header',{class:'kop'},h('img',{src:'img/ster.webp',alt:''}),h('b',{},'Schiftingsvraag'));return h('header',{class:'kop'},r?h('img',{src:`img/ronde${r}.webp`,alt:''}):null,h('b',{},oefen!=null?`Oefening ${oefen+1} van ${OEF.length}`:r?`Ronde ${r}: ${st.thema}`:(st?st.naam:'')))}
// zelfde slinger als in de PowerPoint: vorm, kleuren en snoer wisselen per ronde
const VORM=['lamp','lantaarn','gster','koek','klok','vlok','bol','pakje','want','boompje','sok','muts'],HOOG={muts:.57,lamp:.55,lantaarn:.61,koek:.575,klok:.57,vlok:.606,pakje:.635,want:.63,boompje:.62,sok:.55};
const FIG=['rendier','pinguin','elf','uil','koekman','vos','ijsbeer','kat','notenkraker','konijn','roodborst','eekhoorn'],fig=(n,k)=>`img/fig_${FIG[(n*5+(k-1)*7)%12]}.webp`;
function lampjes(){const K=['geel','rood','groen','blauw','rood'],n=st.ronde-1,vorm=VORM[n%12],snoer=['#2B4A36','#3A2A24','#C9A24B','#8E2226'][n%4];
 return h('div',{class:'lampjes '+vorm,style:`--snoer:${snoer};--zak:${(HOOG[vorm]||.625)*100}%`,role:'img','aria-label':`Vraag ${st.k} van 5`},[1,2,3,4,5].map(i=>{const k=i<=st.k?K[(i-1+n)%5]:'uit';return h('span',{class:(i===st.k?'nu ':'')+k,style:`background-image:url(img/${vorm}_${k}.webp?v=2)`},h('b',{},i))}))}
function toon(midden,...k){if(st&&st.ronde){const z=i=>i?i:'';app.style.setProperty('--strook',`url(img/strook${z((st.ronde+st.k)%4)}.webp)`);app.style.setProperty('--kaart',`url(img/kaart${z((st.ronde*2+st.k)%4)}.webp)`)}
 app.replaceChildren(st?kop():h('header',{class:'kop'}),...(st&&['open','dicht','antwoord'].includes(st.fase)&&!st.extra?.schift?[lampjes()]:[]),h('main',{class:'binnen'+(midden?' midden':'')},...k),oefen!=null?oefenVoet():'');scrollTo(0,0);pas(true)}
// past een antwoord net niet op één regel, dan iets kleinere letters; anders twee nette regels binnen het vak
function regels(){for(const e of app.querySelectorAll('.optie>span,.plaat>span')){e.style.fontSize='';const lijn=()=>e.getBoundingClientRect().height>1.7*parseFloat(getComputedStyle(e).lineHeight);if(!lijn())continue;
  let z=0;for(const f of['.94em','.88em','.83em']){e.style.fontSize=f;if(!lijn()){z=1;break}}if(!z)e.style.fontSize='.94em'}}
// ---- alles op één scherm: eerst versiering en ruimte kleiner, dan pas de tekst. Lukt het echt niet, dan wijst een pijl naar beneden.
let hoogst=0,breed=0;
// zo groot mogelijk eerst: [versie, lettergrootte, krap]. Pas als niets op 20 past, gaat het kleiner.
const S=[[0,26],[0,25],[0,24],[1,25,1],[0,23],[1,24,1],[2,25],[2,24],[0,22],[1,23,1],[2,23],[0,21],[1,22,1],[2,22],[1,21,1],[2,21],[1,20,1],[2,20],[1,19,1],[2,19],[1,18,1],[2,18],[3,24],[3,23],[3,22],[3,21],[3,20],[3,19],[3,18],[2,17],[3,17],[3,16],[3,15],[3,14]];
// steekt er ergens tekst uit zijn vak, of staat een antwoord op drie regels?
const uitgelopen=()=>{for(const e of app.querySelectorAll('.koppel,.optie>*,.knop,.grotebal,.plaat>span,.regel,h1,.hulp,.koppel>*,.vakken,.inhoud,.zak'))if(e.scrollWidth>e.clientWidth+1&&e.clientWidth)return true;for(const e of app.querySelectorAll('.optie>span,.plaat>span'))if(e.getBoundingClientRect().height>2.5*parseFloat(getComputedStyle(e).lineHeight))return true;return app.scrollWidth>app.clientWidth+1};
let sinds=-1e9,toetsH=0,letter=26;const aanraak=matchMedia('(pointer:coarse)').matches;
// het toestel schuift het beeld soms weg voor het toetsenbord: hou de vraag dan toch bovenaan in beeld
function plak(){const v=window.visualViewport,nu=+(app.dataset.schuif||0);if(!app.classList.contains('toetsen')||!v||v.scale>1.05){if(nu){app.style.transform='';app.dataset.schuif=0}return}
 const d=Math.max(0,Math.round(v.offsetTop-(app.getBoundingClientRect().top-nu)));if(Math.abs(d-nu)<2)return;app.dataset.schuif=d;app.style.transform=d?`translateY(${d}px)`:''}
function zetStap(i){app.dataset.dicht=S[i][0];app.toggleAttribute('data-krap',!!S[i][2]);app.style.setProperty('--groei','0rem');app.style.setProperty('--kx','0vh');document.documentElement.style.fontSize=S[i][1]+'px';regels()}
function pas(opnieuw){const v=window.visualViewport,R=document.documentElement;let H=v?v.height*(v.scale||1):innerHeight;
 if(breed!==innerWidth){breed=innerWidth;hoogst=0;toetsH=0}hoogst=Math.max(hoogst,H,innerHeight);
 // typen: het toetsenbord is open, of gaat zo meteen open (dan alvast plaats maken, zodat er maar één keer iets beweegt)
 const veld=!!document.activeElement?.matches?.('input.veld'),open=veld&&H<hoogst-130,typt=open||veld&&aanraak&&performance.now()-sinds<900;if(open)toetsH=H;else if(typt)H=toetsH||hoogst*.6;
 app.classList.toggle('toetsen',typt);app.classList.remove('t2','t3');
 app.style.minHeight='0';const sb=st?.fase==='open'&&!typt&&st.soort!=='zak'?$('#status'):null,leeg=sb?.hidden;if(leeg){sb.hidden=false;sb.textContent='\u00a0'}const past=()=>app.getBoundingClientRect().height<=Math.floor(H)&&!((+R.style.fontSize.slice(0,-2)||20)>16&&uitgelopen());
 let i=opnieuw?0:+(app.dataset.stap||0);
 const twee=innerWidth<760&&!!app.querySelector('.koppels'),top=app.querySelector('.zak')?21:app.querySelector('.uurwerk,.kaartje,.vlag:not(.klein)')?23:26;
 // tijdens het typen blijft zo veel mogelijk staan: eerst verdwijnt de titel, dan de slinger en de uitleg, dan pas worden de letters kleiner
 if(typt)for(const L of[1,2,3]){app.classList.toggle('t2',L>1);app.classList.toggle('t3',L>2);const min=L<3?Math.min(letter,20):0;let ja=false;for(i=0;i<S.length;i++){if(S[i][1]>letter||S[i][1]<min)continue;zetStap(i);if(past()){ja=true;break}}if(ja)break}
 else for(;i<S.length;i++){if(S[i][1]>top||twee&&S[i][0]<3)continue;zetStap(i);if(past())break}
 // is er nog plaats over, dan groeien de vakken tot het scherm mooi gevuld is
 if(i<S.length&&S[i][0]&&!typt)for(const g of[1,.8,.6,.45,.3,.15,0]){app.style.setProperty('--groei',g+'rem');if(past())break}
 // tekeningen, klok en zakken krijgen de rest
 if(i<S.length&&!typt&&app.querySelector('.zak,.uurwerk,.kaartje,.vlag:not(.klein),.tegels'))for(const g of[22,19,16,13,10,8,6,4,2,0]){app.style.setProperty('--kx',g+'vh');if(past())break}
 if(leeg){sb.hidden=true;sb.textContent=''}app.dataset.stap=Math.min(i,S.length-1);const ok=i<S.length;app.style.minHeight=typt?'0':'';$('#meer').hidden=ok||typt;if(ok&&!typt)letter=S[i][1];if(ok&&(scrollY||typt&&v?.offsetTop))scrollTo(0,0);plak();meer()}
function meer(){const m=$('#meer');if(!m.hidden&&scrollY+innerHeight>=document.documentElement.scrollHeight-24)m.style.opacity=0;else m.style.opacity=1}
addEventListener('scroll',meer,{passive:true});addEventListener('resize',()=>pas(true));window.visualViewport?.addEventListener('resize',()=>pas(true));window.visualViewport?.addEventListener('scroll',plak);addEventListener('scroll',plak,{passive:true});addEventListener('focusin',e=>{if(e.target.matches?.('input.veld')){sinds=performance.now();pas(true);setTimeout(()=>pas(true),950)}});document.fonts?.ready.then(()=>pas(true));addEventListener('focusout',()=>setTimeout(()=>pas(true),250));

// ---- aanmelden
function start(melding,naam){st=null;sleutel='start';achter(0);let f;
 const inp=h('input',{class:'veld',id:'naam',maxlength:24,autocomplete:'given-name',autocapitalize:'words',spellcheck:'false',enterkeyhint:'go',placeholder:'Je voornaam',value:naam||''});
 const kn=h('button',{class:'knop'},'Meedoen');
 f=h('form',{onsubmit:e=>{e.preventDefault();doe(inp.value.trim(),false)}},h('label',{for:'naam'},'Wat is je voornaam?'),inp,melding?h('div',{class:'fout',role:'alert'},melding):null,kn);
 toon(true,h('h1',{},'Kerstquiz 2026'),f);
 async function doe(n,verder){if(!n){start('Typ eerst je voornaam.');return}kn.disabled=true;kn.textContent='Even geduld…';
  try{const r=await rpc('kq_meedoen',{p_naam:n,p_verder:verder});
   if(r.token){token=r.token;onthou(token);gevraagdOp=-1e9;wakker();haal()}
   else if(r.fout==='nieuw')toon(true,h('h1',{},'De quiz is al bezig'),h('p',{},'Speelde je daarnet al mee? Geef dan dezelfde naam in als toen, dan heb je al je punten nog.'),h('button',{class:'knop',onclick:()=>start(null,'')},'Ik speelde al mee'),h('button',{class:'knop stil',onclick:()=>doe(n,true)},`${n} is een nieuwe speler`));
   else if(r.fout==='bestaat')toon(true,h('h1',{},`Er doet al een ${r.naam} mee.`),h('p',{},'Ben jij dat zelf? Dan ga je verder met al je punten.'),h('button',{class:'knop',onclick:()=>doe(n,true)},`Ja, ik ben ${r.naam}`),h('button',{class:'knop stil',onclick:()=>start('Zet er een letter bij, bijvoorbeeld '+r.naam+' V.',r.naam+' ')},'Nee, ik ben iemand anders'));
   else start(r.fout==='vol'?'Er doen al te veel mensen mee. Vraag het aan de presentator.':'Dat lukte niet. Probeer nog eens.',n)
  }catch{start('Geen verbinding. Kijk of je internet hebt en probeer opnieuw.',n)}}}

// ---- bewaren: altijd de laatste versie, blijft proberen tot het lukt
function bewaar(tekst,klaar){if(oefen!=null){if(st.hints&&tekst.trim().toLowerCase()!==(st.mijn||'').trim().toLowerCase())st.mijnhint=st.hint;trap();st.klaar=klaar&&!!tekst;st.mijn=tekst;status();oefenKnop();return}wacht={nr:st.nr,tekst,klaar};stuur()}
async function stuur(){if(bezig||!wacht)return;bezig=true;const w=wacht;wacht=null;
 try{const r=await rpc('kq_antwoord',{p_token:token,p_nr:w.nr,p_tekst:w.tekst,p_klaar:w.klaar});bezig=false;
  if(r.ok){live.sein('kq-ps');if(!wacht)gelukt=w}else if(r.fout==='dicht'&&st&&st.nr===w.nr&&st.fase==='open')haal()}
 catch{bezig=false;if(!wacht)wacht=w;setTimeout(stuur,1200)}
 status();trap();if(wacht&&!bezig)setTimeout(stuur,60)}
const af=()=>({vlag:()=>concept&&!concept.includes('?'),klok:()=>concept,zak:()=>delen(concept).length===st.extra.links.length,letters:()=>concept.length===st.extra.letters.length,inzet:()=>concept.includes(' · ')})[st.soort]();
function status(){status_();pas()}
function status_(){const s=$('#status');if(!s||!st||st.fase!=='open')return;const mijn=wacht||bezig;const keuze=TIK.includes(st.soort),nodig=st.soort==='meer'?st.extra.aantal:['volgorde','koppel'].includes(st.soort)?st.opties.length:0,al=nodig?delen(concept).length:0;
 if(vol){vol=false;s.hidden=false;s.className='status let';s.textContent=`Je koos er al ${nodig}. Tik eerst op eentje dat weg mag.`;return}
 if(nodig&&al<nodig){s.hidden=!al;s.className='status';s.textContent=st.soort==='meer'?`Kies er nog ${nodig-al}.`:st.soort==='koppel'?`Nog ${nodig-al} te gaan.`:`Tik nu op nummer ${al+1}.`;return}
 if(EIGEN[st.soort]&&!af()){s.hidden=true;return}
 if(st.snel){s.hidden=!vastgezet();s.className='status'+(mijn?'':' ok');s.textContent=mijn?'Even versturen…':'Je antwoord ligt vast!';return}
 if(keuze){s.hidden=concept==='';s.className='status'+(mijn?'':' ok');s.textContent=mijn?'Even versturen…':'Binnen! Veranderen mag nog.'}
 else{s.hidden=bewerk;s.className='status'+(mijn?'':' ok');s.textContent=mijn?'Even versturen…':'Je antwoord is binnen.'}}

// ---- vraag
const TIK=['keuze','waar','beeld','meer','volgorde','koppel','plaats','vlag','klok','zak','letters','inzet'],SEP={meer:' + ',volgorde:' → ',koppel:' + ',vlag:' → ',zak:' + '}; let vol=false;
const delen=t=>t?t.split(SEP[st.soort]):[];
// een antwoord netjes tonen: volgorde als genummerd lijstje, meerdere antwoorden met "en"
const mooi=t=>st.soort==='vlag'?vlagje(t,st.extra):st.soort==='inzet'?t.replace(' · ',' (')+(t.includes(' · ')?')':''):st.soort==='zak'?h('span',{class:'paren'},st.opties.map(o=>h('span',{class:'paar'},h('small',{},o),h('b',{},t.split(' + ').filter(x=>x.endsWith(' = '+o)).map(x=>x.split(' = ')[0]).join(', ')||'niets')))):st.soort==='volgorde'?h('span',{class:'rijtje'},t.split(' → ').map((x,i)=>h('span',{},`${i+1}. ${x}`))):st.soort==='koppel'?h('span',{class:'paren'},t.split(' + ').map(x=>{const[l,r]=x.split(' = ');return h('span',{class:'paar'},h('small',{},l),h('b',{},r))})):st.soort==='meer'?t.split(' + ').join(', ').replace(/, ([^,]*)$/,' en $1'):t;
const vastgezet=()=>st.snel&&!bewerk&&concept!=='';
// ---- punten die zakken: 2 seconden vol, dan in 30 seconden van 20 naar 5 (zelfde formule als de databank)
const snelPunten=t=>Math.max(Math.ceil(st.max*.25),Math.min(st.max,Math.ceil(st.max-st.max*.75*Math.max(0,t-2)/30)));
let gelopenOp=0, vastOp=null; const gelopen=()=>(st.gelopen||0)+(performance.now()-gelopenOp)/1000;
function smelt(){const k=$('#smelt');if(!k||!st.snel)return;if(vastgezet())vastOp=st.klaar&&st.sec!=null?st.sec:vastOp??gelopen();const t=vastOp??gelopen(),p=snelPunten(t);k.querySelector('b').textContent=p;k.querySelector('i').style.width=Math.max(25,Math.min(100,100-75*Math.max(0,t-2)/30))+'%'}
setInterval(smelt,100);
// ---- raadsels met onthullingen: hoe minder er al getoond is, hoe meer punten
function trap(){const k=$('#trap'),T=st.extra?.trap;if(!k||!T)return;const p=h=>T[Math.min(h||0,T.length-1)],vast=!bewerk&&concept!=='';k.replaceChildren(h('span',{},vast?'Jij speelt voor':'Nu te verdienen:'),h('b',{},p(vast?st.mijnhint??st.hint:st.hint)),h('span',{},'punten'))}
// ---- wat hoort bij wat: eerst links, dan het juiste antwoord aantikken
function vraagKoppel(){const uit=h('div',{class:'groep'}),li=st.extra.links;let nu=null;
 const lees=()=>Object.fromEntries(delen(concept).map(x=>x.split(' = ')));
 const zet=M=>{concept=li.filter(l=>M[l]).map(l=>l+' = '+M[l]).join(' + ');navigator.vibrate?.(30);bewaar(concept,li.every(l=>M[l]));maak();status()};
 function maak(){const M=lees();if(nu==null||M[nu])nu=li.find(l=>!M[l])??null;const vrij=st.opties.filter(o=>!Object.values(M).includes(o));
  uit.replaceChildren(h('div',{class:'koppels'},li.map((l,i)=>h('button',{type:'button',class:'koppel'+(l===nu?' nu':'')+(M[l]?' klaar':''),'aria-label':M[l]?`${l}: ${M[l]}. Tik om te wissen.`:l,onclick:()=>{if(M[l]){delete M[l];nu=l;zet(M)}else{nu=l;maak()}}},h('b',{},l),h('span',{},M[l]||(l===nu?'Kies hieronder':'…'))))),
   nu?h('p',{class:'hulp'},`Wat hoort bij ${nu}?`):'',nu?h('div',{class:'groep zes'},vrij.map(o=>h('button',{type:'button',class:'optie vlg',onclick:()=>{M[nu]=o;zet(M)}},h('span',{},o)))):h('button',{class:'knop stil',type:'button',onclick:()=>{nu=null;zet({})}},'Opnieuw beginnen'))}
 maak();return uit}
// ---- op een kaart of tekening tikken; plaatsen in duizendsten van de breedte
const op=(t,src,kl,alt)=>{const[x,y]=t.split(',').map(Number);return h('img',{class:kl,src,alt,style:`left:${x/10}%;top:${y/st.extra.hoog*100}%`})};
function plaat(...k){return h('div',{class:'kaartje',style:`aspect-ratio:1000/${st.extra.hoog};--r:${(1000/st.extra.hoog).toFixed(3)}`},h('img',{class:'grond',src:`img/${st.extra.plaat}.webp`,alt:'',draggable:'false'}),...k)}
function vraagPlaats(){const d=plaat();const teken=()=>{d.querySelector('.speld')?.remove();if(concept)d.append(op(concept,'img/speld.webp','speld','Jouw speld'))};
 d.addEventListener('click',e=>{const b=d.getBoundingClientRect();concept=`${Math.max(0,Math.min(1000,Math.round((e.clientX-b.left)/b.width*1000)))},${Math.max(0,Math.min(st.extra.hoog,Math.round((e.clientY-b.top)/b.height*st.extra.hoog)))}`;navigator.vibrate?.(30);teken();bewaar(concept,true);status()});
 teken();return h('div',{class:'groep'},h('p',{class:'hulp'},st.extra?.land?'Tik op het juiste land.':'Tik op de juiste plaats.'),d)}
// ---- vlag kleuren: eerst een kleur, dan een baan
function vraagVlag(){const B=st.extra.banen,R=st.extra.staand?'':' liggend';let kleur=null;const uit=h('div',{class:'groep'}),M=()=>concept?concept.split(' → '):B.map(()=>'?');
 function maak(){const m=M(),over=m.filter(x=>x==='?').length;
  uit.replaceChildren(h('p',{class:'hulp'},kleur?(over?`Tik op een baan om ze ${kleur.toLowerCase()} te kleuren.`:'Andere kleur? Tik op een baan.'):'Kies eerst een kleur onder de vlag.'),
   h('div',{class:'vlag'+R+(over?'':' vol')},m.map((k,i)=>h('button',{type:'button','aria-label':`Baan ${i+1}: ${k==='?'?'nog leeg':k.toLowerCase()}`,style:`flex:${B[i]};${VERF[k]?'background:'+VERF[k]:''}`,onclick:()=>{if(!kleur){uit.querySelector('.hulp').textContent='Kies eerst een kleur onder de vlag!';return}const z=M();z[i]=kleur;concept=z.join(' → ');navigator.vibrate?.(30);bewaar(concept,!z.includes('?'));maak();status()}}))),
   h('div',{class:'verven',role:'group','aria-label':'Kleuren'},st.opties.map(k=>h('button',{type:'button',class:'verf','aria-label':k,'aria-pressed':String(k===kleur),style:`background:${VERF[k]}`,onclick:()=>{kleur=k;maak()}}))))}
 maak();return uit}
// ---- klok zetten: draaien aan de rode wijzer of met de knoppen
function vraagKlok(){let uur=parseInt(concept)||12,hoek=uur%12*30;const uit=h('output',{},concept||'Draai!'),U=h('img',{class:'u',src:'img/p_wijzer_uur.webp',alt:'',draggable:'false',style:`transform:rotate(${hoek}deg)`}),M=h('img',{class:'m',src:'img/p_wijzer_min.webp',alt:'',draggable:'false'});
 const zet=n=>{const a=((n%12)+12)%12;let d=a*30-((hoek%360)+360)%360;if(d>180)d-=360;if(d<-180)d+=360;const nieuw=(a||12)!==uur||!concept;hoek+=d;uur=a||12;U.style.transform=`rotate(${hoek}deg)`;if(!nieuw)return;navigator.vibrate?.(15);concept=uur+' uur';uit.textContent=concept;clearTimeout(tik);tik=setTimeout(()=>{tik=null;bewaar(concept,true)},250);status()};
 const w=h('div',{class:'uurwerk'},Array.from({length:12},(_,i)=>{const t=(i+1)*Math.PI/6;return h('b',{style:`left:${50+Math.sin(t)*31.5}%;top:${49-Math.cos(t)*31}%`},i+1)}),M,U);
 const van=e=>{const b=w.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height*.49;if(Math.hypot(x,y)>b.width*.05)zet(Math.round(Math.atan2(x,-y)/(Math.PI/6)))};let sleep=false;
 w.addEventListener('pointerdown',e=>{sleep=true;try{w.setPointerCapture(e.pointerId)}catch{}van(e)});w.addEventListener('pointermove',e=>{if(sleep)van(e)});for(const n of['pointerup','pointercancel'])w.addEventListener(n,()=>{sleep=false});
 return h('div',{class:'groep'},h('p',{class:'hulp'},'Draai de rode wijzer naar het juiste uur.'),w,h('div',{class:'draai'},h('button',{type:'button',class:'stap','aria-label':'Eén uur vroeger',onclick:()=>zet(uur-1)},'−'),uit,h('button',{type:'button',class:'stap','aria-label':'Eén uur later',onclick:()=>zet(uur+1)},'+')))}
// ---- in de juiste zak: één voor één, enkel het nieuwe kaartje beweegt
function vraagZak(){const li=st.extra.links,[A,B]=st.opties,tel=h('small',{}),kaartje=h('span',{}),strook=h('div',{class:'optie dier','aria-live':'polite'},tel,kaartje),vak=[0,1].map(()=>h('div',{class:'inhoud',style:`--rijen:${Math.ceil(li.length/2)}`})),terug=h('button',{class:'knop stil',type:'button',onclick:()=>{const L=delen(concept);L.pop();concept=L.join(' + ');bewaar(concept,false);maak();status()}},'Laatste terugnemen');
 const zak=(o,i)=>h('button',{type:'button',class:'zak','aria-label':'In de zak: '+o,onclick:()=>{const n=delen(concept).length;if(n>=li.length)return;concept=[...delen(concept),li[n]+' = '+o].join(' + ');navigator.vibrate?.(30);bewaar(concept,n+1===li.length);maak(li[n]);status()}},h('img',{src:`img/p_zak_${i}.webp`,alt:'',width:300,height:338}),o);
 function maak(nieuw){const L=delen(concept).map(x=>x.split(' = ')),n=L.length;kaartje.textContent=li[n]||'';tel.textContent=`${n+1}/${li.length}`;strook.hidden=n>=li.length;[A,B].forEach((o,i)=>vak[i].replaceChildren(...L.filter(x=>x[1]===o).map(x=>h('span',{class:x[0]===nieuw?'nieuw':null},x[0]))));terug.disabled=!n}
 maak();return h('div',{class:'groep zakgroep'},strook,h('div',{class:'zakken'},zak(A,'groen'),zak(B,'rood'),...vak),terug)}
// ---- letters leggen
function vraagLetters(){const S=st.extra.letters,L=[];for(const c of concept){const i=S.findIndex((x,j)=>x===c&&!L.includes(j));if(i>=0)L.push(i)}
 const uit=h('div',{class:'groep'}),zet=()=>{concept=L.map(i=>S[i]).join('');navigator.vibrate?.(30);bewaar(concept,L.length===S.length);maak();status()};
 function maak(){uit.replaceChildren(h('p',{class:'hulp'},'Tik de letters aan in de juiste volgorde.'),h('div',{class:'vakken','aria-label':concept||'Nog leeg'},S.map((_,i)=>h('i',{class:L[i]!=null?'op':null},L[i]!=null?S[L[i]]:''))),h('div',{class:'tegels'},S.map((c,i)=>h('button',{type:'button',disabled:L.includes(i),'aria-label':c,onclick:()=>{L.push(i);zet()}},c))),h('button',{class:'knop stil',type:'button',disabled:!L.length,onclick:()=>{L.pop();zet()}},'Letter terug'))}
 maak();return uit}
// ---- punten inzetten: eerst het antwoord, dan hoe zeker je bent
function vraagInzet(){const uit=h('div',{class:'groep'}),P=st.max||20,zet=(t,klaar)=>{concept=t;navigator.vibrate?.(30);bewaar(t,klaar);maak();status()};
 function maak(){const[a,z]=concept.split(' · ');
  if(!a){uit.replaceChildren(h('p',{class:'hulp'},'Kies eerst je antwoord.'),h('div',{class:'groep vier'},st.opties.map((t,i)=>h('button',{type:'button',class:'optie',onclick:()=>zet(t,false)},h('i',{class:i===3?'donker':'',style:`background-image:url(img/${BAL[i]}.webp)`},'ABCD'[i]),h('span',{},t)))));return}
  const rg=(l,p,c)=>h('span',{class:'regel '+c},l,h('b',{},p>0?'+'+p:p<0?'−'+-p:'0')),k=(w,t,j,f)=>h('button',{type:'button',class:'optie','aria-pressed':String(z===w),'aria-label':`${t}. Juist: ${j} punten erbij. Fout: ${f?-f+' punten eraf':'er gaat niets af'}.`,onclick:()=>zet(a+' · '+w,true)},h('b',{},t),rg('Juist',j,'plus_'),rg('Fout',f,f?'min':'nul'));
  uit.replaceChildren(h('div',{class:'briefje'},h('small',{},'Jouw antwoord'),a),h('p',{class:'hulp'},'Hoe zeker ben je?'),h('div',{class:'inzet groep'+(z?' andere':'')},k('heel zeker','Heel zeker',P,-P/2),k('twijfel','Ik twijfel',P/2,0)),h('button',{class:'knop stil',type:'button',onclick:()=>zet('',false)},'Ander antwoord'))}
 maak();return uit}
const EIGEN={vlag:vraagVlag,klok:vraagKlok,zak:vraagZak,letters:vraagLetters,inzet:vraagInzet};
// ---- getal kiezen met een schuiver
function vraagSchuif(){const{van,tot}=st.extra,uit=h('div',{class:'groep'});
 const maak=()=>{if(!bewerk){uit.replaceChildren(h('div',{class:'briefje'},h('small',{},'Jouw antwoord'),concept),h('button',{class:'knop stil',type:'button',onclick:()=>{bewerk=true;maak();status()}},'Antwoord veranderen'));return}
  const w=h('div',{class:'waarde'},concept||'?'),s=h('input',{type:'range',class:'schuif',min:van,max:tot,step:1,value:concept||Math.round((van+tot)/2),'aria-label':'Kies een getal'}),kn=h('button',{class:'knop',type:'button',disabled:!concept,onclick:()=>{clearTimeout(tik);tik=null;bewerk=false;bewaar(concept,true);maak();status()}},'Verstuur');
  const nieuw=v=>{concept=String(Math.max(van,Math.min(tot,v)));w.textContent=concept;s.value=concept;kn.disabled=false;if(!tik)tik=setTimeout(()=>{tik=null;if(bewerk)bewaar(concept,false)},250)};s.addEventListener('input',()=>nieuw(+s.value));
  uit.replaceChildren(h('p',{class:'hulp'},'Schuif de ster naar jouw getal.'),w,h('div',{class:'schuifrij'},h('button',{class:'stap',type:'button','aria-label':'Eentje minder',onclick:()=>nieuw(+s.value-1)},'−'),s,h('button',{class:'stap',type:'button','aria-label':'Eentje meer',onclick:()=>nieuw(+s.value+1)},'+')),h('div',{class:'grenzen'},h('span',{},van),h('span',{},tot)),kn)};
 maak();return uit}
// na het antwoord: per stuk zien wat juist was, en wat het moest zijn
function nakijk(){const L=stukVoorStuk(st.soort,st.antwoord,st.mijn),n=L.filter(x=>x.ok).length;
 return h('div',{class:'briefje nakijk'},h('small',{},st.mijn?`${n} van de ${L.length} juist`:'Het juiste antwoord'),h('span',{class:'paren'+(st.soort==='zak'?' dubbel':'')},st.soort==='zak'?L.map(x=>h('span',{class:'paar '+(!st.mijn?'':x.ok?'ok':'mis')},h('i',{'aria-label':!st.mijn?null:x.ok?'juist':'fout'},!st.mijn?'':x.ok?'✓':'✗'),h('span',{},h('b',{},x.l),st.mijn&&x.ok?null:h(st.mijn?'em':'small',{},x.j)))):L.map(x=>h('span',{class:'paar '+(!st.mijn?'':x.ok?'ok':'mis')},h('i',{'aria-label':!st.mijn?null:x.ok?'juist':'fout'},!st.mijn?'':x.ok?'✓':'✗'),h('span',{},st.soort==='koppel'?h('small',{},x.l):null,h('b',{},(['volgorde','vlag'].includes(st.soort)?x.l+'. ':'')+x.j),!x.ok&&x.t?h('em',{},'Jij koos: '+x.t):null)))),st.uitleg?h('small',{style:'margin-top:.5rem'},`(${st.uitleg})`):null)}
function vraagKeuze(){const o=st.opties,s=st.soort,g=s==='waar',b=s==='beeld',V=['bal','klok','pakje'][(st.ronde+st.k)%3];
 const doos=h('div',{class:(g?'ballen v'+V:b?'platen':'groep vier')+(concept?' andere':''),role:'group','aria-label':'Antwoorden'},o.map((t,i)=>{
  const at={type:'button','aria-pressed':String(concept===t),disabled:vastgezet(),onclick:()=>{if(vastgezet())return;concept=t;if(st.snel){bewerk=false;[...doos.children].forEach(b=>b.disabled=true)}doos.classList.add('andere');[...doos.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));navigator.vibrate?.(30);bewaar(t,true);status()}};
  if(b)return h('button',{class:'plaat',...at},h('i',{class:i===3?'donker':'',style:`background-image:url(img/${BAL[i]}.webp)`},'ABCD'[i]),h('img',{src:`img/${st.extra.beelden[i]}.webp`,alt:''}),h('span',{},t));
  return g?h('button',{class:'grotebal'+(t.length>6?' lang':''),style:`background-image:url(img/${V==='bal'?(i?'effen0':'effen3'):`groot_${V}_${i?'rood':'groen'}`}.webp)`,...at},t):h('button',{class:'optie',...at},h('i',{class:i===3?'donker':'',style:`background-image:url(img/${BAL[i]}.webp)`},'ABCD'[i]),h('span',{},t))}));
 return doos}
// meerdere antwoorden aanduiden, of alles in de juiste volgorde aantikken
function vraagMeer(){const o=st.opties,vlg=st.soort==='volgorde',max=vlg?o.length:st.extra.aantal,uit=h('div',{class:'groep'});
 const zet=L=>{if(!vlg)L.sort((a,b)=>o.indexOf(a)-o.indexOf(b));concept=L.join(SEP[st.soort]);navigator.vibrate?.(30);bewaar(concept,L.length===max);teken();status()};
 function teken(){const L=delen(concept);
  uit.replaceChildren(h('p',{class:'hulp'},vlg?'Tik ze aan in de juiste volgorde.':st.extra.alles?`Kies er ${max}. Ze moeten allebei juist zijn.`:`Kies er ${max}.`),
   h('div',{class:'groep '+(o.length>4?'zes':vlg?'':'vier')+(L.length===max&&!vlg?' andere':'')},o.map((t,i)=>{const p=L.indexOf(t),aan=p>=0;return h('button',{type:'button',class:'optie'+(vlg?' vlg':''),'aria-pressed':String(aan),'aria-label':vlg&&aan?`${t}, nummer ${p+1}`:null,onclick:()=>{if(aan)zet(L.filter(x=>x!==t));else if(L.length<max)zet([...L,t]);else{vol=true;status()}}},
     vlg?h('i',{class:'donker'+(aan?'':' leeg'),style:aan?'background-image:url(img/effen1.webp)':''},aan?p+1:''):h('i',{class:i%4===3?'donker':'',style:`background-image:url(img/${BAL[i%4]}.webp)`},'ABCDEF'[i]),h('span',{},t))})),
   vlg?h('button',{class:'knop stil',type:'button',disabled:!L.length,onclick:()=>zet([])},'Opnieuw beginnen'):'')}
 teken();return uit}
function vraagOpen(){const d=h('div',{class:'groep'}),getal=['nummer','gok'].includes(st.soort);
 function teken(focus){if(bewerk){const inp=h('input',{class:'veld','aria-label':'Je antwoord',maxlength:80,autocomplete:'off',autocorrect:'off',spellcheck:'false',enterkeyhint:'send',inputmode:getal?'decimal':'text',placeholder:st.soort==='gok'&&st.extra?.tot?`Tussen ${st.extra.van} en ${st.extra.tot}`:getal?'Typ een getal':'Typ je antwoord',value:concept,oninput:()=>{concept=inp.value;if(!tik)tik=setTimeout(()=>{tik=null;if(bewerk)bewaar(concept,false)},200)}});
   d.replaceChildren(h('form',{onsubmit:e=>{e.preventDefault();concept=inp.value.trim();if(!concept){inp.focus();return}clearTimeout(tik);tik=null;bewerk=false;inp.blur();bewaar(concept,true);teken();status()}},inp,h('button',{class:'knop'},'Verstuur')));if(focus)inp.focus()}
  else d.replaceChildren(h('div',{class:'briefje'},h('small',{},'Jouw antwoord'),concept),st.snel?'':h('button',{class:'knop stil',type:'button',onclick:()=>{bewerk=true;teken(true);status()}},'Antwoord veranderen'))}
 teken();return d}
function klok(){const k=$('#klok');if(!k||rest==null)return;const s=Math.max(0,Math.ceil(rest-(performance.now()-restOp)/1000));k.lastChild.textContent=s;k.firstChild.firstChild.style.width=Math.min(100,s/(st.seconden||60)*100)+'%';k.classList.toggle('bijna',s<=10)}
setInterval(klok,250);

function teken(){
 const f=st.fase;
 if(f==='lobby'){achter(0);toon(true,h('img',{class:'zweef',src:`img/fig_${FIG[[...st.naam].reduce((a,c)=>a+c.charCodeAt(0),0)%12]}.webp`,alt:''}),h('h1',{},`Dag ${st.naam}!`),h('p',{},'Je doet mee. De eerste vraag verschijnt hier vanzelf.'),st.oefenen?h('p',{},'Wil je alles eens uitproberen? Het telt niet mee.'):null,st.oefenen?h('button',{class:'knop',onclick:()=>oefening(0)},'Even oefenen'):null)}
 else if(f==='ronde'){achter(st.ronde);for(const k of['geel','rood','groen','blauw','uit'])new Image().src=`img/${VORM[(st.ronde-1)%12]}_${k}.webp?v=2`;toon(true,h('img',{class:'zweef ploep',src:`img/ronde${st.ronde}.webp`,alt:''}),h('h1',{},`Ronde ${st.ronde}`),h('h1',{style:'color:var(--goud)'},st.thema),st.seconden?h('p',{},'Je hebt 60 seconden per vraag.'):null,st.max===40?h('p',{},'Deze ronde telt dubbel!'):null,st.max===60?h('p',{},'Gok een getal. Wie er het dichtst bij zit, krijgt ook punten.'):null,st.snel?h('div',{class:'briefje'},'Hoe sneller, hoe meer punten: van 20 naar 5'):null,st.snel?h('p',{},'Je eerste antwoord telt. Veranderen kan niet!'):null)}
 else if(f==='open'&&st.extra?.wacht&&gelopen()<st.extra.wacht){achter(st.ronde);const w=h('span',{class:'tel'},String(Math.max(1,Math.ceil(st.extra.wacht-gelopen())))),tik_=()=>{if(!w.isConnected&&w.dataset.a)return;w.dataset.a=1;const n=Math.min(st.extra.wacht,Math.ceil(st.extra.wacht-gelopen()));if(n<=0){if(st?.fase==='open')teken();return}w.textContent=n;setTimeout(tik_,200)};toon(true,...(oefen!=null?[h('h1',{},'Onthoud wie je ziet!'),h('div',{class:'onthoud'},st.onthoud.map(f=>h('img',{src:`img/fig_${f}.webp`,alt:''}))),h('p',{},'In de quiz staat de tekening op het grote scherm.')]:[h('h1',{},'Kijk goed naar het grote scherm!'),h('p',{},'Onthoud de tekening. De vraag komt hier zo meteen.')]),w);tik_()}
 else if(f==='open'){achter(st.ronde);navigator.vibrate?.(80);$('.regen')?.remove();if(!st.snel||!vastgezet())vastOp=null;
  toon(false,h('h1',{},st.vraag),st.extra?.hint?h('p',{class:'hulp'},st.extra.hint):null,oefen!=null&&st.hints?oefenHints():null,st.extra?.trap?h('div',{class:'trap',id:'trap',role:'status'}):null,st.seconden?h('div',{class:'klok',id:'klok',role:'timer'},h('div',{},h('i')),h('span')):null,st.snel?h('div',{class:'smelt',id:'smelt'},h('div',{class:'punten'},h('b'),' punten'),h('div',{class:'baan'},h('i')),h('p',{},'Je eerste antwoord telt!')):null,EIGEN[st.soort]?EIGEN[st.soort]():st.soort==='koppel'?vraagKoppel():st.soort==='plaats'?vraagPlaats():st.extra?.schuif?vraagSchuif():SEP[st.soort]?vraagMeer():TIK.includes(st.soort)?vraagKeuze():vraagOpen(),h('div',{class:'status',id:'status',role:'status',hidden:true}));klok();smelt();trap();status()}
 else if(f==='dicht'){achter(st.ronde);const a=st.mijn;toon(false,h('h1',{},st.vraag),a&&st.soort==='plaats'?plaat(op(a,'img/speld.webp','speld','Jouw speld')):a?h('div',{class:'briefje'},h('small',{},'Jouw antwoord'),mooi(a)):h('p',{},'Je hebt niets ingevuld. Volgende keer beter!'),h('div',{class:'status'},'Antwoorden zijn gesloten. Kijk naar het grote scherm.'))}
 else if(f==='antwoord'&&st.extra?.schift){achter(st.ronde);const g=t=>parseFloat(String(t).replace(/(\d)[. ](?=\d{3}(\D|$))/g,'$1').replace(',','.').replace(/^\D+/,'')),d=Math.abs(g(st.mijn)-g(st.antwoord));
  toon(true,h('img',{class:'zweef',src:'img/ster.webp',alt:''}),h('div',{class:'briefje'},h('small',{},'Het juiste antwoord'),st.antwoord),h('h1',{},!st.mijn||isNaN(d)?'Je had niets ingevuld':d===0?'Helemaal juist!':`Jij zat er ${String(d).replace('.',',')} naast`),h('p',{},'Dit telt enkel bij een gelijke stand. Kijk naar het grote scherm!'))}
 else if(f==='antwoord'){achter(st.ronde);const j=st.juist,ant=[mooi(st.antwoord),st.uitleg?` (${st.uitleg})`:null];
  toon(true,h('div',{class:'samen'},st.soort==='vlag'?vlagje(st.antwoord,st.extra):null,j||st.dichtbij?h('img',{class:'ploep ster',src:'img/ster.webp',alt:''}):h('img',{src:fig(st.ronde,st.k),alt:''})),h('h1',{},j?'Juist!':st.dichtbij?(['gok','plaats'].includes(st.soort)?'Heel dichtbij!':'Deels juist!'):st.mijn?'Helaas, niet juist':'Je had niets ingevuld'),
   st.punt?h('p',{class:'plus'},`${st.punt<0?'−':'+'} ${Math.abs(st.punt)} punten`):null,st.soort==='plaats'?plaat(op(`${st.doel.x},${st.doel.y}`,'img/ster.webp','goed','Juiste plaats'),st.mijn?op(st.mijn,'img/speld.webp','speld','Jouw speld'):''):null,st.mijn&&!j&&!['plaats','koppel','volgorde','vlag','zak'].includes(st.soort)?h('p',{},'Jij antwoordde: ',mooi(st.mijn)):null,['koppel','volgorde','vlag','zak'].includes(st.soort)?nakijk():h('div',{class:'briefje'},h('small',{},'Het juiste antwoord'),...ant));
  if(j&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const r=h('div',{class:'regen'});for(let i=0;i<14;i++)r.append(h('img',{src:'img/ster.webp',alt:'',style:`left:${Math.random()*96}%;animation-delay:${Math.random()*.9}s`}));document.body.append(r);setTimeout(()=>r.remove(),4500)}}
 else if(f==='pauze'){achter(0);toon(true,h('img',{class:'zweef',src:'img/fig_koekman.webp',alt:''}),h('h1',{},'Pauze!'),h('p',{},'Smakelijk! Straks gaan we verder met deel 2.'),h('p',{},'Je mag je gsm wegleggen: je punten blijven bewaard. Open daarna gewoon deze pagina opnieuw.'))}
 else if(f==='einde'){achter(0);toon(true,h('img',{class:'zweef',src:'img/ster.webp',alt:''}),h('h1',{},'De quiz is gedaan!'),h('p',{},'Wie wint er? Kijk naar het grote scherm.'))}
 else if(f==='uitslag'){achter(0);const p=st.plaats;toon(true,h('img',{class:'ploep',style:'width:min(9rem,19vh)',src:'img/ster.webp',alt:''}),h('h1',{},p===1?`Gewonnen! Proficiat, ${st.naam}!`:`Je bent ${p}${p===1||p===8||p>=20?'ste':'de'}, ${st.naam}!`),h('div',{class:'briefje'},h('small',{},'Jouw punten'),`${st.punten} op 1500`),h('p',{},`Je had ${st.aantal_juist} van de ${st.vragen} vragen juist.`),h('p',{},'Bedankt om mee te spelen en zalig Kerstmis!'))}
}
// staat deze naam bij de presentator op de lijst? Dan wisselt het scherm vanzelf naar de eenvoudige versie (zelfde pagina, zelfde speler)
let gevraagdOp=-1e9;const VERSIE=(document.currentScript?.src.match(/v=\d+/)||['v=1'])[0];
function wordEenvoudig(){if(window.EENVOUDIG)return;window.EENVOUDIG=2;const c=h('link',{rel:'stylesheet',href:'eenvoudig.css?'+VERSIE});c.onload=()=>{document.querySelectorAll('head style').forEach(x=>x.remove());document.body.append(h('script',{src:'eenvoudig.js?'+VERSIE}))};c.onerror=()=>{c.remove();window.EENVOUDIG=0;gevraagdOp=-1e9};document.head.append(c)}
async function welkeVersie(){if(window.PROEF||window.EENVOUDIG===1||!token||performance.now()-gevraagdOp<6000)return;gevraagdOp=performance.now();
 try{const r=await rpc('kq_eenvoudig',{p_token:token});if(typeof r?.aan!=='boolean')return;bewaard.zet('kq_eenvoudig',r.aan?'1':null);if(r.aan)wordEenvoudig();else if(window.EENVOUDIG===2)location.reload()}catch{}}
if(token&&bewaard.lees('kq_eenvoudig'))wordEenvoudig();
const haal=enkel(async function(){clearTimeout(lus);if(!token){start();return}let wachttijd=1000;
 try{const r=await rpc('kq_speler',{p_token:token});fouten=0;$('#net').hidden=true;
  if(r.fout){token=null;onthou(null);bewaard.zet('kq_eenvoudig',null);if(window.EENVOUDIG===2){location.reload();return}start();return}welkeVersie();
  if(oefen!=null){if(r.fase==='lobby'&&r.oefenen){lus=setTimeout(haal,wachttijd);return}oefen=null;st=null;sleutel=''}
  const oud=st;st=r;
  if(oud&&oud.nr===r.nr&&r.fase==='open'&&oud.fase==='open'&&r.aangepast!==oud.aangepast){ // de presentator heeft dit antwoord veranderd: dat wint altijd
   clearTimeout(tik);tik=null;wacht=null;anders=0;concept=r.mijn||'';bewerk=!r.mijn;sleutel=''}rest=r.rest;restOp=gelopenOp=performance.now();
  const s=[r.fase,r.nr,r.naam,r.fase==='lobby'?r.oefenen:'',r.fase==='antwoord'?r.juist+'|'+r.dichtbij+'|'+r.mijn:r.fase==='dicht'?r.mijn:r.fase==='uitslag'?r.plaats+'|'+r.punten:''].join('§');
  if(oud&&r.fase==='open'&&oud.nr===r.nr&&(oud.hint!==r.hint||oud.mijnhint!==r.mijnhint)){if(oud.hint!==r.hint)navigator.vibrate?.(60);trap()}
  if(s!==sleutel){
   if(r.fase==='open'&&(!oud||oud.nr!==r.nr||oud.fase!=='open')){if(!oud||oud.nr!==r.nr||oud.fase!=='open'){concept=r.mijn||'';bewerk=!r.klaar;gelukt=null;vastOp=null}}
   if(oud&&oud.fase==='open'&&r.fase==='dicht'&&bewerk&&concept.trim()&&concept.trim()!==r.mijn&&oud.nr===r.nr&&r.aangepast===oud.aangepast){clearTimeout(tik);tik=null;wacht={nr:r.nr,tekst:concept.trim(),klaar:true};stuur()}
   sleutel=s;teken()}
  else if(r.fase==='open'&&!wacht&&!bezig&&r.klaar&&r.mijn!==concept&&(TIK.includes(r.soort)||!bewerk)){if(++anders>1){anders=0;concept=r.mijn;teken()}}else anders=0; // presentator paste het aan
 }catch{if(++fouten>=3)$('#net').hidden=false;wachttijd=2000}
 lus=setTimeout(haal,document.hidden?6000:wachttijd+Math.random()*250)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&token)haal()});
addEventListener('online',()=>{if(token)haal()});live.luister('kq-spelers',()=>{if(token){gevraagdOp=Math.min(gevraagdOp,performance.now()-5200);haal()}});addEventListener('pageshow',e=>{if(e.persisted&&token)haal()});
// ---- even oefenen: alleen op deze gsm, er wordt niets bewaard. Stopt vanzelf als de quiz begint.
const OEF=[{soort:'open',vraag:'Welke kleur heeft sneeuw?',antwoord:'Wit'},
 {soort:'keuze',vraag:'In welke maand valt Kerstmis?',opties:['Mei','Juli','Oktober','December'],antwoord:'December'},
 {soort:'waar',vraag:'De kerstman draagt een rood pak',opties:['Juist','Fout'],antwoord:'Juist'},
 {soort:'beeld',vraag:'Tik op het rendier',opties:['Uil','Vos','Rendier','Kat'],extra:{beelden:['fig_uil','fig_vos','fig_rendier','fig_kat']},antwoord:'Rendier'},
 {soort:'meer',vraag:'Welke 2 dingen zijn geel?',opties:['Citroen','Gras','Tomaat','Banaan'],extra:{aantal:2},antwoord:'Citroen + Banaan'},
 {soort:'volgorde',vraag:'Zet deze dieren van klein naar groot',opties:['Paard','Muis','Olifant','Kat'],antwoord:'Muis → Kat → Paard → Olifant'},
 {soort:'koppel',vraag:'Wat eet dit dier graag?',opties:['Noten','Kaas','Wortels','Bamboe'],extra:{links:['Konijn','Eekhoorn','Muis','Panda']},antwoord:'Konijn = Wortels + Eekhoorn = Noten + Muis = Kaas + Panda = Bamboe'},
 {soort:'plaats',vraag:'Tik op Brussel',extra:{plaat:'kaart_belgie',hoog:795},doel:{x:472,y:273,r:70},antwoord:'Brussel'},
 {soort:'nummer',vraag:'Hoeveel wielen heeft een auto?',seconden:60,antwoord:'4'},
 {soort:'gok',vraag:'Hoeveel dagen telt een jaar?',extra:{van:300,tot:400,schuif:true},antwoord:'365'},
 {soort:'open',vraag:'Wie ben ik?',antwoord:'De kerstman',goed:['kerstman','de kerstman','santa','santa claus'],hints:['Ik woon op de Noordpool','Ik heb een lange witte baard','Ik breng cadeautjes met een slee'],extra:{trap:[20,15,10]}},
 {soort:'beeld',vraag:'Wie stond er op de tekening?',onthoud:['rendier','pinguin','uil'],opties:['Kat','Vos','Pinguïn','Konijn'],extra:{beelden:['fig_kat','fig_vos','fig_pinguin','fig_konijn'],wacht:6},antwoord:'Pinguïn'},
 {soort:'vlag',vraag:'Kleur de Belgische vlag',opties:['Rood','Wit','Groen','Blauw','Geel','Zwart'],extra:{banen:[1,1,1],staand:true},antwoord:'Zwart → Geel → Rood'},
 {soort:'klok',vraag:'Zet de klok op 3 uur',antwoord:'3 uur'},
 {soort:'zak',vraag:'Kan dit dier vliegen?',opties:['Vliegt','Vliegt niet'],extra:{links:['Duif','Olifant','Bij','Hond']},antwoord:'Duif = Vliegt + Olifant = Vliegt niet + Bij = Vliegt + Hond = Vliegt niet'},
 {soort:'letters',vraag:'Wat staat er bovenaan in de kerstboom?',extra:{letters:['R','S','E','T']},antwoord:'STER'},
 {soort:'inzet',vraag:'Hoeveel poten heeft een spin?',opties:['4','6','8','10'],antwoord:'8'},
 {soort:'keuze',vraag:'Snelheid! Welke kleur heeft een kerstboom?',opties:['Blauw','Groen','Paars','Rood'],snel:true,antwoord:'Groen'}];
let echteNaam='';
function oefening(i){if(oefen==null)echteNaam=st.naam;if(i>=OEF.length){oefen=null;st=null;sleutel='';haal();return}
 oefen=i;concept='';bewerk=true;wacht=null;clearTimeout(tik);tik=null;st={naam:echteNaam,fase:'open',nr:-1-i,hint:0,ronde:i>12?i-12:Math.max(1,i),k:(i%5)+1,max:20,extra:{},snel:false,gelopen:0,...OEF[i]};gelopenOp=restOp=performance.now();rest=st.seconden||null;vastOp=null;teken()}
function oefenKijk(){const a=concept.trim(),o=OEF[oefen],S=SEP[o.soort];let f=0;
 if(S){const L=o.antwoord.split(S),m=a.split(S);f=(['volgorde','vlag'].includes(o.soort)?m.filter((x,i)=>x===L[i]):m.filter(x=>L.includes(x))).length/L.length}
 else if(o.soort==='plaats'){const[x,y]=a.split(',').map(Number),d=Math.hypot(x-o.doel.x,y-o.doel.y)/o.doel.r;f=d<=1?1:Math.max(0,1-.25*Math.ceil(d-1))}
 else if(o.soort==='inzet')f=a.split(' · ')[0]===o.antwoord?1:0;
 else f=(o.goed||[o.antwoord.toLowerCase()]).includes(a.toLowerCase().replace(/[.!]+$/,'').trim())?1:0;
 const punt=o.snel?(f===1?snelPunten(vastOp??gelopen()):0):o.hints?(f?o.extra.trap[st.mijnhint??0]:0):o.soort==='inzet'?(a.endsWith('heel zeker')?(f?20:-10):f?10:0):Math.round(20*f);
 Object.assign(st,{fase:'antwoord',mijn:a,punt,juist:f===1,dichtbij:f>0&&f<1});teken()}
// in de quiz staan de hints op het grote scherm; hier tonen we ze zelf
function oefenHints(){const d=h('div',{class:'groep hints'}),maak=()=>d.replaceChildren(h('p',{class:'hulp'},'In de quiz staan de hints op het grote scherm.'),...st.hints.slice(0,st.hint+1).map((t,i)=>h('div',{class:'hintje'},`${i+1}. ${t}`)),st.hint<st.hints.length-1?h('button',{class:'knop stil',type:'button',onclick:()=>{st.hint++;maak();trap()}},'Toon nog een hint'):'');maak();return d}
function oefenVoet(){return h('footer',{class:'voet duo',id:'oefvoet'},...oefenInhoud())}
function oefenInhoud(){const klaar=st.fase==='antwoord',laatste=klaar&&oefen+1===OEF.length;return[laatste?'':h('button',{class:'knop stil',onclick:()=>oefening(99)},'Stoppen'),klaar?h('button',{class:'knop'+(laatste?' breed':''),onclick:()=>oefening(oefen+1)},laatste?'Klaar met oefenen':'Volgende'):h('button',{class:'knop',disabled:!st.klaar,onclick:oefenKijk},'Was het juist?')]}
function oefenKnop(){$('#oefvoet')?.replaceChildren(...oefenInhoud())}
// ---- blijft het scherm niet aan, dan vragen we één tik (nodig op iPhone na herladen). Pas weg als het gelukt is.
let slaapt=0,rust=0;
setInterval(()=>{const w=$('#wek');if(document.visibilityState!=='visible'||!token||!st||houdtWakker()){slaapt=0;w.hidden=true;return}
 if(!slaapt)slaapt=Date.now();if(w.hidden&&Date.now()-slaapt>1500&&Date.now()>rust){w.replaceChildren(h('img',{src:'img/fig_uil.webp',alt:''}),h('b',{},'Tik op het scherm om verder te spelen'),h('span',{},mislukt>1?'Valt je scherm toch uit? Vraag even hulp: zet bij Instellingen het automatisch slot op Nooit.':'Zo valt je scherm niet uit.'));w.hidden=false;document.activeElement?.blur?.()}},400);
$('#wek').addEventListener('click',()=>{setTimeout(()=>{if(!houdtWakker())rust=Date.now()+90000;$('#wek').hidden=true;slaapt=0},900)});
if(token){achter(0);toon(true,h('h1',{},'Welkom terug!'),h('p',{},'Even je spel ophalen…'))}
haal();
