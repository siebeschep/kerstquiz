// Eenvoudige versie: zelfde quiz, zelfde antwoorden, maar altijd maar één ding tegelijk op het scherm.
achter=()=>{};lampjes=()=>'';kop=()=>'';regels=()=>{};
S.splice(0,S.length,...[26,25,24,23,22,21,20,19,18,17,16,15,14].map(n=>[0,n]));
toon=function(midden,...k){app.replaceChildren(h('main',{class:midden?'midden':null},...k),oefen!=null?h('footer',{class:'voet'},h('button',{class:'terug',type:'button',onclick:()=>oefening(99)},'Stoppen')):'');scrollTo(0,0);pas(true);getekend=performance.now()};
// een dubbele tik mag niet meteen iets kiezen op het volgende scherm
let getekend=0;app.addEventListener('click',e=>{if(performance.now()-getekend<450){e.preventDefault();e.stopPropagation()}},true);
oefenKnop=()=>{};status_=()=>{};
// alle stukken van het antwoord gegeven?
function volledig(){if(!concept)return false;const s=st.soort,n=delen(concept).length;
 if(['open','nummer','lied','gok'].includes(s)||!TIK.includes(s))return !bewerk;
 if(s==='meer')return n===st.extra.aantal;if(s==='volgorde')return n===st.opties.length;if(s==='koppel'||s==='zak')return n===st.extra.links.length;
 if(s==='vlag')return n===st.extra.banen.length&&!concept.includes('?');if(s==='letters')return concept.length===st.extra.letters.length;if(s==='inzet')return concept.includes(' · ');return true}
function geef(t){concept=t;const v=volledig();if(v&&st.snel)bewerk=false;navigator.vibrate?.(30);bewaar(t,v);if(st.fase==='open')teken()}
const knopje=(t,f,kl)=>h('button',{type:'button',class:'kies'+(kl?' '+kl:''),onclick:f},t), stapje=t=>h('p',{class:'stapje'},t), terug=(f,t)=>h('button',{type:'button',class:'terug',onclick:f},t||'Terug');
const mooiE=t=>st.soort==='plaats'?'Je hebt een plaats aangetikt':st.soort==='inzet'?t.replace(' · heel zeker',' (heel zeker)').replace(' · twijfel',' (ik twijfel)'):mooi(t);
function vraagStuk(){const s=st.soort,o=st.opties,D=delen(concept),sep=SEP[s],erbij=x=>geef([...D,x].join(sep)),weg=()=>geef(D.slice(0,-1).join(sep)),T=D.length?terug(weg):'';
 if(s==='volgorde'){const over=o.filter(x=>!D.includes(x)),kies=x=>{const L=[...D,x],r=o.filter(y=>!L.includes(y));geef((r.length===1?[...L,r[0]]:L).join(sep))};return[stapje(D.length?`Wat komt er na ${D.at(-1)}?`:'Wat komt er eerst?'),h('div',{class:'lijst'},over.map(x=>knopje(x,()=>kies(x)))),T]}
 if(s==='koppel'){const li=st.extra.links,l=li[D.length],al=D.map(x=>x.split(' = ')[1]),over=o.filter(x=>!al.includes(x)),kies=x=>{const L=[...D,l+' = '+x],r=over.filter(y=>y!==x);if(r.length===1&&L.length===li.length-1)L.push(li.at(-1)+' = '+r[0]);geef(L.join(sep))};return[h('div',{class:'naam'},l),stapje('Wat hoort hierbij?'),h('div',{class:'lijst'},over.map(x=>knopje(x,()=>kies(x)))),T]}
 if(s==='zak'){const l=st.extra.links[D.length];return[h('div',{class:'naam'},l),h('div',{class:'lijst hoog'},knopje(o[0],()=>erbij(l+' = '+o[0]),'ja'),knopje(o[1],()=>erbij(l+' = '+o[1]),'nee')),T]}
 if(s==='meer')return[stapje(D.length?`Kies er nog ${st.extra.aantal-D.length}`:`Kies er ${st.extra.aantal}`),h('div',{class:'lijst'},o.map(x=>h('button',{type:'button',class:'kies','aria-pressed':String(D.includes(x)),onclick:()=>{const L=D.includes(x)?D.filter(y=>y!==x):[...D,x];L.sort((a,b)=>o.indexOf(a)-o.indexOf(b));geef(L.join(sep))}},x)))];
 if(s==='vlag'){const B=st.extra.banen,M=concept?concept.split(sep):B.map(()=>'?'),i=M.indexOf('?'),n=st.extra.staand?['links','in het midden','rechts']:['bovenaan','in het midden','onderaan'],w=B.length===3?n[i]:B.length===2?n[i*2]:`op plaats ${i+1}`;
  return[h('div',{class:'vlag'+(st.extra.staand?'':' liggend')},M.map((k,j)=>h('i',{style:`flex:${B[j]};background:${VERF[k]||'#fff'}`},j===i?'?':''))),stapje(`Welke kleur staat ${w}?`),h('div',{class:'lijst twee'},o.map(k=>h('button',{type:'button',class:'kies kleur',onclick:()=>{const N=[...M];N[i]=k;geef(N.join(sep))}},h('i',{style:`background:${VERF[k]}`}),k))),i?terug(()=>{const N=[...M];N[i-1]='?';geef(N.every(x=>x==='?')?'':N.join(sep))}):'']}
 if(s==='klok')return[stapje('Tik op het juiste uur'),h('div',{class:'lijst drie'},Array.from({length:12},(_,i)=>knopje(String(i+1),()=>geef(i+1+' uur'))))];
 if(s==='letters'){const L=st.extra.letters,op=[];for(const c of concept){const i=L.findIndex((x,j)=>x===c&&!op.includes(j));if(i>=0)op.push(i)}return[stapje('Tik de letters aan'),h('div',{class:'vakjes'},L.map((_,i)=>h('i',{class:concept[i]?'op':null},concept[i]||''))),h('div',{class:'letters'},L.map((c,i)=>h('button',{type:'button',class:'kies',disabled:op.includes(i),onclick:()=>geef(concept+c)},c))),concept?terug(()=>geef(concept.slice(0,-1)),'Letter terug'):'']}
 if(s==='inzet'){const a=concept.split(' · ')[0],P=st.max||20;if(!a)return[h('div',{class:'lijst'},o.map(x=>knopje(x,()=>geef(x))))];
  return[h('div',{class:'naam'},a),stapje('Ben je zeker?'),h('div',{class:'lijst'},knopje([h('span',{},'Ja, heel zeker'),h('small',{},`Juist: ${P} punten`),h('small',{},`Fout: ${P/2} punten eraf`)],()=>geef(a+' · heel zeker'),'plat'),knopje([h('span',{},'Nee, ik twijfel'),h('small',{},`Juist: ${P/2} punten`),h('small',{},'Fout: 0 punten')],()=>geef(a+' · twijfel'),'plat')),terug(()=>geef(''))]}
 if(s==='plaats'){const d=plaat();d.addEventListener('click',e=>{const b=d.getBoundingClientRect(),f=(v,m)=>Math.max(0,Math.min(m,Math.round(v*m)));geef(`${f((e.clientX-b.left)/b.width,1000)},${f((e.clientY-b.top)/b.height,st.extra.hoog)}`)});return[d]}
 if(s==='waar')return[h('div',{class:'lijst hoog'},o.map((x,i)=>knopje(x,()=>geef(x),i?'nee':'ja')))];
 if(s==='beeld')return[h('div',{class:'lijst twee'},o.map((x,i)=>h('button',{type:'button',class:'kies foto',onclick:()=>geef(x)},h('img',{src:`img/${st.extra.beelden[i]}.webp`,alt:''}),x)))];
 if(s==='keuze')return[h('div',{class:'lijst'},o.map(x=>knopje(x,()=>geef(x))))];
 // zelf typen
 const getal=['nummer','gok'].includes(s),x=st.extra||{},inp=h('input',{class:'veld','aria-label':'Je antwoord',maxlength:80,autocomplete:'off',autocorrect:'off',spellcheck:'false',enterkeyhint:'send',inputmode:getal?'decimal':'text',placeholder:getal?'Typ een getal':'Typ hier',value:concept,oninput:()=>{concept=inp.value;if(!tik)tik=setTimeout(()=>{tik=null;if(bewerk)bewaar(concept,false)},200)}});
 return[s==='gok'&&x.tot?stapje(`Tussen ${x.van} en ${x.tot}`):'',h('form',{onsubmit:e=>{e.preventDefault();concept=inp.value.trim();if(!concept){inp.focus();return}clearTimeout(tik);tik=null;bewerk=false;inp.blur();bewaar(concept,true);if(st.fase==='open')teken()}},inp,h('button',{class:'knop'},'Verstuur'))]}
teken=function(){const f=st.fase,z=(t,...p)=>toon(true,t?h('h1',{},t):null,...p.map(x=>typeof x==='string'?h('p',{},x):x));
 if(f==='lobby')z(`Dag ${st.naam}!`,'Je doet mee.','Wacht tot de quiz begint.',st.oefenen?h('button',{class:'knop',onclick:()=>oefening(0)},'Even oefenen'):null);
 else if(f==='ronde')z(`Ronde ${st.ronde}`,h('p',{class:'stapje'},st.thema),st.snel?'Wees snel! Je eerste antwoord telt.':null);
 else if(f==='open'&&st.extra?.wacht&&gelopen()<st.extra.wacht){z('Kijk goed!',oefen!=null?h('div',{class:'lijst drie'},st.onthoud.map(x=>h('div',{class:'kies foto'},h('img',{src:`img/fig_${x}.webp`,alt:''})))):'Kijk naar het grote scherm.','Onthoud wat je ziet.');const nr=st.nr;setTimeout(()=>{if(st&&st.nr===nr&&st.fase==='open')teken()},Math.max(100,(st.extra.wacht-gelopen())*1000+50))}
 else if(f==='open'){
  if(volledig())z('',h('div',{class:'klaar'},h('span',{class:'vink'},'✓'),h('span',{},'Jouw antwoord:'),h('b',{},mooiE(concept))),h('p',{},oefen!=null?'':'Nu even wachten.'),oefen!=null?h('button',{class:'knop',onclick:oefenKijk},'Volgende'):null,st.snel?null:terug(()=>{bewerk=true;if(TIK.includes(st.soort))geef('');else teken()},'Ander antwoord'));
  else toon(false,h('h1',{},st.vraag),st.hints?h('p',{},st.hints[0]):st.extra?.trap||st.soort==='lied'?h('p',{},'Kijk naar het grote scherm.'):null,...vraagStuk())}
 else if(f==='dicht')z('Even wachten',st.mijn?h('div',{class:'klaar mis'},h('span',{},'Jouw antwoord:'),h('b',{},mooiE(st.mijn))):null,'Kijk naar het grote scherm.');
 else if(f==='antwoord'){const j=st.juist,schift=st.extra?.schift,p=st.punt;z(schift?'Schiftingsvraag':'',h('div',{class:'klaar'+(j||st.dichtbij?'':' mis')},h('b',{},schift?'Dit is het antwoord':j?'Juist!':st.dichtbij?'Bijna juist!':st.mijn?'Niet juist':'Geen antwoord'),!schift&&p?h('span',{},`${p<0?'−':'+'} ${Math.abs(p)} punten`):null),
   st.soort==='plaats'?plaat(op(`${st.doel.x},${st.doel.y}`,'img/ster.webp','goed','Juiste plaats'),st.mijn?op(st.mijn,'img/speld.webp','speld','Jouw plaats'):''):j?null:h('div',{},h('p',{class:'stapje'},'Het juiste antwoord:'),h('h1',{},mooi(st.antwoord))),
   oefen!=null?h('button',{class:'knop',onclick:()=>oefening(oefen+1)},oefen+1<OEF.length?'Volgende':'Klaar'):null)}
 else if(f==='pauze')z('Pauze','Leg je gsm maar even weg.','Straks gaan we verder.');
 else if(f==='einde')z('De quiz is gedaan!','Kijk naar het grote scherm.');
 else if(f==='uitslag'){const p=st.plaats;z(p===1?'Je bent gewonnen!':`Je bent ${p}${p===1||p===8||p>=20?'ste':'de'}`,h('div',{class:'klaar'},h('span',{},'Jouw punten:'),h('b',{},String(st.punten))),'Zalig kerstfeest!')}};
if(window.PROEF){start=function(){st=null;toon(true,h('h1',{},'Eenvoudige versie'),h('p',{},'Dit is een proef. Niets telt mee.'),h('button',{class:'knop',onclick:()=>{st={naam:''};oefening(0)}},'Start'))};start()}
else if(st&&st.fase)teken();else if(!token)start();else toon(true,h('h1',{},'Even wachten…'));
