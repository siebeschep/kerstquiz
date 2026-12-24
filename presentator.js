const app=$('#app'),dlg=$('#dlg'); let code=bewaard.lees('kq_code'),V=null,st=null,kijk=null,tab='nu',lus=null,fouten=0,vorig={},open=null,rem=false;
const START=[26,33,40,47,54,63,70,77,84,91,98], dia=q=>START[q.ronde-1]+q.k-1;
const FASE={lobby:'Iedereen kan meedoen',ronde:'Rondetitel',open:'Antwoorden open',dicht:'Antwoorden gesloten',antwoord:'Antwoord getoond',pauze:'Pauze',einde:'Quiz gedaan',uitslag:'Uitslag op de gsm’s'};
let S=[];
function stappen(){S=[{f:'lobby',nr:0,t:'Terug naar het begin'}];for(const q of V){if(q.k===1)S.push({f:'ronde',nr:q.nr,t:`Start ronde ${q.ronde}: ${q.thema}`,d:START[q.ronde-1]-1});S.push({f:'open',nr:q.nr,t:`Open vraag ${q.k}`,d:dia(q)},{f:'dicht',nr:q.nr,t:'Sluit de antwoorden'},{f:'antwoord',nr:q.nr,t:'Toon het antwoord'});if(q.nr===25)S.push({f:'pauze',nr:25,t:'Pauze na deel 1'})}S.push({f:'einde',nr:55,t:'Einde van de quiz',d:104},{f:'uitslag',nr:55,t:'Toon ieders punten op de gsm’s'})}
const waar=()=>S.findIndex(s=>s.f===st.fase&&s.nr===st.nr);
async function doe(actie,a={}){try{const r=await rpc('kq_actie',{p_code:code,p_actie:actie,...a});if(!r.fout)live.sein('kq-spelers');if(r.fout){melding(r.fout==='bestaat'?'Die naam bestaat al.':r.fout==='leeg'?'Vul eerst iets in.':'Dat lukte niet.');return false}await haal();return true}catch{melding('Geen verbinding. Probeer opnieuw.');return false}}
async function naar(s){if(rem||!s)return;rem=true;kijk=null;teken();const ok=await(s.f==='open'?doe('open',{p_nr:s.nr}):s.f==='dicht'?doe('dicht',{p_nr:s.nr}):doe('fase',{p_nr:s.nr,p_tekst:s.f}));if(ok){tab='nu';scrollTo(0,0)}setTimeout(()=>{rem=false;teken()},500)}
function venster(...k){dlg.replaceChildren(...k);dlg.showModal()}
function melding(t){venster(h('p',{style:'margin-bottom:1rem'},t),h('button',{class:'knop',onclick:()=>dlg.close()},'Oké'))}
function vraagTekst(titel,waarde,knop,cb,extra){const i=h('input',{class:'veld',value:waarde||'',maxlength:80,'aria-label':titel,autocomplete:'off'});venster(h('form',{onsubmit:async e=>{e.preventDefault();dlg.close();cb(i.value.trim())}},h('h2',{},titel),extra||null,i,h('button',{class:'knop'},knop),h('button',{class:'knop stil',type:'button',onclick:()=>dlg.close()},'Annuleren')));i.focus()}
function zeker(t,knop,cb){venster(h('h2',{},t),h('div',{class:'lijst'},h('button',{class:'knop',style:'background:var(--rood);box-shadow:none',onclick:()=>{dlg.close();cb()}},knop),h('button',{class:'knop stil',onclick:()=>dlg.close()},'Annuleren')))}

function login(m){clearTimeout(lus);const i=h('input',{class:'veld',id:'code',autocomplete:'off',autocapitalize:'none',spellcheck:'false'});$('#achter').style.backgroundImage='url(img/dorp.webp?v=3)';
 app.replaceChildren(h('form',{class:'inlog',onsubmit:async e=>{e.preventDefault();code=i.value.trim();begin()}},h('h1',{},'Presentator'),h('label',{for:'code'},'Geef je code in'),i,m?h('p',{role:'alert',style:'color:#FFB3A6'},m):null,h('button',{class:'knop'},'Openen')))}
async function begin(){if(!code){login();return}try{const r=await rpc('kq_vragen',{p_code:code});if(r.fout){code=null;bewaard.zet('kq_code',null);login('Die code klopt niet.');return}V=r;bewaard.zet('kq_code',code);stappen();bouw();haal()}catch{login('Geen verbinding. Probeer opnieuw.')}}
const haal=enkel(async function(){clearTimeout(lus);const gevraagd=kijk;try{const r=await rpc('kq_beheer',{p_code:code,p_nr:kijk});if(r.fout){login('Geef je code opnieuw in.');return}fouten=0;$('#net').hidden=true;if(gevraagd===kijk){st=r;st.op=performance.now();if(kijk===st.nr)kijk=null;teken()}}catch{if(++fouten>=2)$('#net').hidden=false}clearTimeout(lus);lus=setTimeout(haal,document.hidden?6000:1000)});
live.luister('kq-ps',()=>{if(V)haal()});
// niet hertekenen terwijl je op een knop drukt, anders mis je je klik
let druk=false;addEventListener('pointerdown',()=>{druk=true});for(const e of['pointerup','pointercancel'])addEventListener(e,()=>setTimeout(()=>{druk=false;teken()},80));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&V)haal()});

let el;
function bouw(){el={nu:h('section',{class:'vak'}),stand:h('section',{class:'vak zij'}),spelers:h('section',{class:'vak zij'}),vragen:h('section',{class:'vak zij'}),neven:h('div',{class:'neven'}),hoofd:h('button',{class:'knop',onclick:()=>{const i=waar();naar(S[i+1])}}),tabs:h('nav',{class:'tabs'}),teller:h('div',{class:'teller',role:'status'})};
 vorig={};app.replaceChildren(h('div',{class:'raster'},h('div',{class:'links'},el.vragen),el.nu,h('div',{class:'rechts'},el.stand,el.spelers)),h('div',{class:'balk'},el.teller,el.neven,h('div',{},el.hoofd,el.tabs)))}
// enkel hertekenen wat echt veranderd is, zodat knoppen niet onder je vinger verspringen
function deel(naam,data,maak){const s=JSON.stringify(data);if(vorig[naam]===s)return;vorig[naam]=s;const y=el[naam].scrollTop;el[naam].replaceChildren(...[maak()].flat(9).filter(x=>x!=null&&x!==false));el[naam].scrollTop=y}
function teken(){if(!st||!V||!el||druk)return;const i=waar(),q=V[(st.kijk||0)-1],live=st.kijk===st.nr;
 $('#achter').style.backgroundImage=`url(img/${st.nr?'bg'+V[st.nr-1].ronde:'dorp'}.webp?v=3)`;
 for(const t of['nu','stand','spelers','vragen'])el[t].classList.toggle('actief',tab===t);
 const n=S[i+1];el.hoofd.disabled=rem||!n;const online=st.spelers.length;
 const bezig=live&&st.nr>0&&['open','dicht'].includes(st.fase)&&online>0;el.teller.hidden=!bezig;if(bezig)deel('teller',[st.fase,st.spelers.map(s=>s.id+s.naam),st.antwoorden.map(a=>a.speler+a.klaar)],teller);
 const ht=n?n.t+(n.d?` · dia ${n.d}`:''):'Klaar!';if(el.hoofd.textContent!==ht)el.hoofd.textContent=ht;
 deel('neven',[st.fase,st.nr,rem],()=>[i>0?h('button',{onclick:()=>naar(S[i-1])},'← Stap terug'):null,(st.fase==='open'&&st.rest!=null)||st.fase==='dicht'?h('button',{onclick:()=>doe('langer')},'+30 seconden'):null]);
 deel('tabs',[tab],()=>[['nu','Vraag'],['stand','Stand'],['spelers','Spelers'],['vragen','Vragen']].map(([k,t])=>h('button',{'aria-pressed':String(tab===k),onclick:()=>{tab=k;teken();scrollTo(0,0)}},t)));
 deel('nu',[st.fase,st.nr,st.kijk,st.antwoorden,st.fase==='lobby'?st.spelers.map(s=>s.naam):st.spelers.map(s=>s.id+s.naam+s.gsm)],()=>nu(q,live));
 const kl=$('#rest');if(kl)kl.textContent=st.rest!=null?st.rest+' s':'';
 deel('stand',st.spelers.map(s=>[s.naam,s.punten,s.plaats,s.juist]),()=>[h('h2',{},'Stand'),h('p',{class:'klein',style:'margin-bottom:.4rem'},'Alleen jij ziet dit, tot je op het einde de punten toont.'),st.spelers.length?st.spelers.map(s=>h('div',{class:'pl'},h('span',{class:'n'},s.plaats),h('span',{},s.naam,h('span',{class:'klein',style:'display:block'},s.juist+' keer punten')),h('span',{class:'p'},s.punten))):h('p',{},'Nog geen spelers.')]);
 deel('spelers',st.spelers.map(s=>[s.id,s.naam,s.gsm,s.online]).sort((a,b)=>a[1].localeCompare(b[1])),spelers);
 deel('vragen',[st.nr,st.kijk],vragen)}

// hoeveel spelers hebben verstuurd, en op wie is het nog wachten?
function teller(){const m=new Map(st.antwoorden.map(a=>[a.speler,a.klaar])),L=[...st.spelers].sort((a,b)=>a.naam.localeCompare(b.naam)),open=st.fase==='open',binnen=L.filter(s=>open?m.get(s.id):m.has(s.id)),typt=L.filter(s=>open&&m.get(s.id)===false),niets=L.filter(s=>!m.has(s.id)),alles=binnen.length===L.length;
 el.teller.classList.toggle('vol',alles);
 return[h('div',{class:'tgetal'},h('b',{},binnen.length),` van ${L.length}`),h('div',{class:'rek'},h('div',{class:'blokjes','aria-hidden':'true'},[...binnen.map(()=>h('i',{class:'j'})),...typt.map(()=>h('i',{class:'t'})),...niets.map(()=>h('i'))]),
  h('div',{class:'twie'},alles?(open?'Iedereen heeft geantwoord. Je mag sluiten!':'Iedereen heeft geantwoord.'):[niets.length?(open?'Wachten op ':'Geen antwoord: ')+niets.map(s=>s.naam).join(', '):'',niets.length&&typt.length?' · ':'',typt.length?'Typt nog: '+typt.map(s=>s.naam).join(', '):'']))]}
function nu(q,live){
 if(st.fase==='lobby'&&!kijk)return[h('h1',{},'Iedereen meedoen'),h('p',{class:'klein',style:'margin:.3rem 0 .6rem'},'Laat de QR-code op je dia zien. Wie zijn naam heeft ingevuld, verschijnt hier.'),h('p',{style:'font-size:1.2rem'},st.spelers.length===1?'1 speler':st.spelers.length+' spelers'),h('div',{class:'chips'},[...st.spelers].sort((a,b)=>a.naam.localeCompare(b.naam)).map(s=>h('span',{class:'chip'},s.naam)))];
 if(!q)return h('p',{},'Kies een vraag.');
 const uit=[];
 if(!live)uit.push(h('div',{class:'kijk'},`Je bekijkt vraag ${q.k} van ronde ${q.ronde}. Wat je hier verbetert, telt meteen mee. `,h('button',{onclick:()=>{kijk=null;haal()}},'Terug naar nu'),h('button',{onclick:()=>zeker(`Vraag ${q.k} van ronde ${q.ronde} opnieuw openen voor iedereen?`,'Ja, open deze vraag',()=>naar(S.find(s=>s.f==='open'&&s.nr===q.nr)))},'Opnieuw openen')));
 uit.push(h('div',{class:'rij nuhoofd'},h('img',{src:`img/ronde${q.ronde}.webp`,alt:''}),h('div',{class:'rek'},`Ronde ${q.ronde}: ${q.thema}`,h('div',{class:'klein'},live&&st.fase==='ronde'?`5 vragen · dia ${dia(q)-1}`:`Vraag ${q.k} van 5 · dia ${dia(q)} · ${q.punten} punten`)),live?h('span',{class:'fase '+st.fase},FASE[st.fase],' ',h('span',{id:'rest'})):null));
 if(live&&['ronde','pauze','einde','uitslag'].includes(st.fase)){uit.push(['einde','uitslag'].includes(st.fase)?h('div',{class:'lijst'},h('a',{class:'knop stil',style:'text-align:center;text-decoration:none',href:'uitslag.html?deel=2',target:'_blank'},'Open de uitslag')):null,h('p',{class:'vraag'},{ronde:'De spelers zien nu de titel van deze ronde.',pauze:'Pauze! De spelers zien dat ze even mogen wachten.',einde:'De spelers zien dat de quiz gedaan is. Open de uitslag via dia 107 of met de knop hierboven.',uitslag:'Iedereen ziet nu zijn eigen plaats en punten.'}[st.fase]));return uit.filter(Boolean)}
 uit.push(h('p',{class:'vraag'},q.vraag),h('div',{class:'antw'},q.antwoord,q.uitleg?h('span',{style:'font-size:1rem'},'  ('+q.uitleg+')'):null));
 const naam=Object.fromEntries(st.spelers.map(s=>[s.id,s.naam])),A=st.antwoorden,rest=st.spelers.filter(s=>!A.some(a=>a.speler===s.id));
 uit.push(h('h2',{style:'margin-top:1.1rem'},'Antwoorden'));
 const kies=(nu,opties,zet)=>h('div',{class:'keus',role:'group'},opties.map(([t,w,c,l])=>h('button',{class:c,'aria-label':l,title:l,'aria-pressed':String(nu===w),onclick:()=>zet(w)},t)));
 const wie=(q,a)=>h('button',{class:'wie','aria-label':`Antwoord van ${naam[a.speler]} aanpassen`,onclick:()=>invullen(q,{id:a.speler,naam:naam[a.speler]},a.tekst)},naam[a.speler]+(a.klaar?'':' (nog niet verstuurd)'),h('span',{'aria-hidden':'true'},'✎'));
 if(A.length)uit.push(h('p',{class:'klein',style:'margin:-.2rem 0 .6rem'},'Tik op een naam om dat antwoord aan te passen.'));
 if(q.soort==='gok'){const g=x=>{const m=String(x).replace(/(\d)[. ](?=\d{3}(\D|$))/g,'$1').replace(',','.').match(/-?\d+(\.\d+)?/);return m?+m[0]:Infinity},d=a=>Math.abs(g(a.tekst)-g(q.antwoord));
  uit.push(h('div',{class:'lijst'},[...A].sort((a,b)=>d(a)-d(b)).map(a=>h('div',{class:'ant'+(a.punten?'':' f')},h('div',{class:'rek'},h('b',{},a.tekst),wie(q,a)),kies(a.punten,[['60',60,'j','Juist, 60 punten'],['40',40,'h','Dichtst erbij, 40 punten'],['0',0,'n','Geen punten']],w=>doe('punten',{p_nr:q.nr,p_speler:a.speler,p_punten:w}))))))}
 else{const G={};for(const a of A)(G[a.groep||a.tekst]??=[]).push(a);
  uit.push(h('div',{class:'lijst'},Object.entries(G).sort((x,y)=>(y[1][0].punten>0)-(x[1][0].punten>0)||y[1].length-x[1].length||naam[x[1][0].speler].localeCompare(naam[y[1][0].speler])).map(([k,a])=>{const goed=a.every(x=>x.punten>0);return h('div',{class:'ant'+(goed?'':' f')},h('div',{class:'rek'},h('b',{},a[0].tekst),h('div',{class:'wies'},a.map(x=>wie(q,x)))),kies(goed,[['✓',true,'j','Goed rekenen'],['✗',false,'n','Fout rekenen']],w=>doe('groep',{p_nr:q.nr,p_tekst:a[0].groep,p_punten:w?q.punten:0})))})))}
 if(rest.length)uit.push(h('p',{class:'klein',style:'margin-top:1rem'},'Nog geen antwoord. Tik op een naam om het zelf in te vullen:'),h('div',{class:'chips'},rest.map(s=>h('button',{class:'chip',onclick:()=>invullen(q,s)},s.naam))));
 return uit}
function invullen(q,s,oud){const zet=t=>{dlg.close();doe('invullen',{p_nr:q.nr,p_speler:s.id,p_tekst:t})};
 const wis=oud!=null?h('button',{class:'kl rood',type:'button',onclick:()=>zet('')},'Antwoord wissen'):null,sluit=h('button',{class:'kl',type:'button',onclick:()=>dlg.close()},'Annuleren'),voet=h('div',{class:'rij'},sluit,h('span',{class:'rek'}),wis);
 const kop=[h('h2',{},`Antwoord van ${s.naam}`),h('p',{class:'klein',style:'margin-bottom:.8rem'},q.vraag)];
 if(q.opties)venster(...kop,h('div',{class:'lijst'},q.opties.map(o=>h('button',{class:'knop stil'+(o===oud?' gekozen':''),'aria-pressed':String(o===oud),onclick:()=>o===oud?dlg.close():zet(o)},(o===oud?'✓ ':'')+o)),voet));
 else{const i=h('input',{class:'veld',value:oud||'',maxlength:80,'aria-label':'Antwoord',autocomplete:'off',inputmode:['gok','nummer'].includes(q.soort)?'decimal':'text'});
  venster(h('form',{onsubmit:e=>{e.preventDefault();const t=i.value.trim();if(t&&t!==oud)zet(t);else dlg.close()}},...kop,i,h('button',{class:'knop'},'Bewaren'),voet));i.focus();i.select()}}
function spelers(){const L=[...st.spelers].sort((a,b)=>a.naam.localeCompare(b.naam));return[h('div',{class:'rij',style:'margin-bottom:.4rem'},h('h2',{class:'rek',style:'margin:0'},'Spelers'),h('button',{class:'kl',onclick:()=>vraagTekst('Speler zonder gsm toevoegen','','Toevoegen',t=>t&&doe('speler_bij',{p_tekst:t}),h('p',{class:'klein'},'Jij vult dan de antwoorden voor deze speler in.'))},'+ Zonder gsm')),
 L.map(s=>h('div',{class:'rij',style:'padding:.35rem 0;border-bottom:1px solid #ffffff1f'},h('span',{class:'rek'},h('span',{class:'stip'+(s.online?' aan':'')}),s.naam,h('span',{class:'klein',style:'display:block;padding-left:1.15rem'},!s.gsm?'zonder gsm':s.online?'verbonden':'scherm staat uit')),h('button',{class:'kl','aria-label':'Naam van '+s.naam+' wijzigen',onclick:()=>vraagTekst('Naam wijzigen',s.naam,'Bewaren',t=>t&&doe('speler_naam',{p_speler:s.id,p_tekst:t}))},'Naam'),h('button',{class:'kl','aria-label':s.naam+' verwijderen',onclick:()=>zeker(`${s.naam} en alle antwoorden verwijderen?`,'Ja, verwijder',()=>doe('speler_weg',{p_speler:s.id}))},'✕'))),
 h('div',{style:'margin-top:1rem;text-align:center'},h('p',{class:'klein'},'Meedoen kan nog altijd:'),h('img',{class:'qr',src:'img/qr.svg',alt:'QR-code om mee te doen'})),
 h('div',{class:'rij',style:'margin-top:1rem'},h('button',{class:'kl',onclick:()=>zeker('Alle antwoorden en punten wissen? De spelers blijven.','Ja, wis de antwoorden',()=>{kijk=null;doe('opnieuw')})},'Punten wissen'),h('button',{class:'kl',onclick:()=>zeker('Alles wissen, ook alle spelers? Doe dit na het testen, voor de echte quiz begint.','Ja, wis alles',()=>{kijk=null;doe('opnieuw',{p_tekst:'alles'})})},'Alles wissen'))]}
function vragen(){const R={};for(const q of V)(R[q.ronde]??=[]).push(q);const nr=st.nr?V[st.nr-1].ronde:1;return[h('h2',{},'Alle vragen'),h('p',{class:'klein',style:'margin-bottom:.4rem'},'Tik op een vraag om de antwoorden te zien of te verbeteren.'),Object.entries(R).map(([r,L])=>h('details',{open:+r===(open??nr),ontoggle:e=>{if(e.target.open)open=+r}},h('summary',{},`${r}. ${L[0].thema}`),L.map(q=>h('button',{class:'vr'+(q.nr===st.nr&&!['lobby','ronde'].includes(st.fase)?' live':'')+(q.nr===st.kijk&&st.kijk!==st.nr?' kijkt':''),onclick:()=>{kijk=q.nr===st.nr?null:q.nr;tab='nu';scrollTo(0,0);haal()}},`${q.k}. ${q.vraag}`))))]}
begin();
