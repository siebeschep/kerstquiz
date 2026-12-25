// uitslag op het grote scherm. ?deel=1: enkel namen (dia 95), ?deel=2: namen en punten (dia 98)
// ?deel=pauze: tussenstand zonder namen, ?deel=prijzen: de drie prijsjes
const deel=new URLSearchParams(location.search).get('deel'),punten=deel==='2',TITEL={pauze:'Tussenstand',prijzen:'Prijsjes'}[deel]||'Uitslag';
let code=codeUitLink(),L=null,stap=-1,rij=[],bezig=false,snel=false,wek=null;
const dia=$('#dia'),S=$('#start'),i=n=>`calc(var(--i)*${n.toFixed(3)})`;
function kaart(titel,tekst,...k){S.replaceChildren(h('div',{},h('b',{},titel),tekst?h('span',{},tekst):null,...k))}
function login(m){L=null;const inp=h('input',{class:'veld',id:'code',autocomplete:'off',autocapitalize:'none',spellcheck:'false'});
 kaart(TITEL,null,h('form',{onsubmit:e=>{e.preventDefault();code=inp.value.trim();laad(true)}},h('label',{for:'code'},m||'Geef je presentatorcode in. Dat moet maar één keer.'),inp,h('button',{class:'knop'},'Openen')))}
async function laad(vanLogin){if(!code){login();return false}
 try{const r=await rpc(deel==='prijzen'?'kq_prijzen':'kq_uitslag',{p_code:code});if(r&&r.fout){bewaard.zet('kq_code',null);code=null;login('Die code klopt niet. Probeer opnieuw.');return false}
  bewaard.zet('kq_code',code);L=r;if(!L.length){kaart(TITEL,'Er zijn nog geen spelers.');return false}kaart(TITEL,'Klik om de gordijnen te openen');return true}
 catch{L=null;kaart('Geen verbinding','Kijk na of je internet hebt en klik om opnieuw te proberen.');return false}}
// de tussenstand: enkel de beste vijf, met per plaats een kerstbal en de score. De score zit zelf in het pakje.
function bouwPauze(zet){const P=L.map(s=>s.deel1).sort((a,b)=>b-a),T=P.slice(0,5),f=.74,ry=.95,x=4.95,w=4.9;dia.style.setProperty('--f',i(f));const k0=zet(h('div',{class:'v kop goud'},h('span',{},'Punten'),h('small',{},'op 700')),x+w/2-1.15,.78,2.3);k0.style.height=i(.8);
 T.map((p,j)=>({p,n:P.indexOf(p)+1,j})).reverse().forEach(({p,n},j)=>{const y=1.85+j*ry,b=f*1.43,een=n===1,bal=zet(h('div',{class:'bal'+(een?' een':''),style:`background-image:url(img/nr_${een?'goud':j%2?'blauw':'rood'}.webp);height:${i(b)}`},n),x-.35-b,y-f*.36,b),score=zet(h('div',{class:'v dicht '+(een?'winnaar':'papier'),style:`font-size:${i(f*.74)};font-variant-numeric:tabular-nums`},p),x,y,w),pak=pakje(zet,j,x,y,w);rij.push({naam:score,pak,bal,vakjes:[],een:false,x,y,w,f})});
 const v=P[0]-P[1];return P.length<2?'':v===0?'Gelijke stand bovenaan':`Voorsprong: ${v} ${v===1?'punt':'punten'}`}
function bouwPrijzen(zet){const f=.82;dia.style.setProperty('--f',i(f));L.forEach((p,j)=>{const y=2.05+j*1.68,bal=zet(h('div',{class:'bal',style:`background-image:url(img/${p.icoon}.webp);height:${i(1.35)}`}),.8,y-.52,1.35);zet(h('div',{class:'prijs'},p.titel),2.4,y-.58,8);const wie=p.naam.split('|').join(', ').replace(/, ([^,]*)$/,' en $1'),naam=zet(h('div',{class:'v plank dicht winnaar',style:`font-size:${i(f*.6*Math.min(1,19/wie.length))}`},wie),2.4,y,5.6),pak=pakje(zet,j,2.4,y,5.6),e=zet(h('div',{class:'v dicht papier klein'},p.uitleg),8.2,y,4.4);rij.push({naam,pak,bal,vakjes:[e],een:false,x:2.4,y,w:5.6,f})});return ''}
const pakje=(zet,j,x,y,w)=>{const k=j%6+1;return zet(h('div',{class:'pak'},h('i',{class:'a',style:`background-image:url(img/pak${k}.webp)`}),h('i',{class:'b',style:`background-image:url(img/pak${k}.webp)`}),h('img',{src:`img/strik${k}.webp`,alt:''})),x,y,w)};
let slot_='';
function bouw(){if(deel==='pauze'||deel==='prijzen'){dia.replaceChildren(h('h1',{},TITEL));rij=[];const zet=(e,x,y,w)=>{e.style.left=i(x);e.style.top=i(y);e.style.width=i(w);dia.append(e);return e};slot_=(deel==='pauze'?bouwPauze:bouwPrijzen)(zet);dia.append(h('div',{id:'gloed'}));if(!$('#donker'))$('#zaal').prepend(h('div',{id:'donker'}));if(slot_)zet(h('div',{class:'slot dicht',style:deel==='pauze'?`height:${i(.74)};display:flex;align-items:center;line-height:1.1`:''},slot_),...(deel==='pauze'?[10.15,rij.at(-1).y,2.95]:[.95,6.6,7.6]));return}
 const n=L.length,ry=Math.min(.7,4.2/n),f=ry*.8,top=1.68;dia.style.setProperty('--f',i(f));dia.replaceChildren(h('h1',{},'Uitslag'));rij=[];for(let k=1;k<=6;k++){new Image().src=`img/pak${k}.webp`}
 const zet=(e,x,y,w)=>{e.style.left=i(x);e.style.top=i(y);e.style.width=i(w);dia.append(e);return e};
 const kop=punten?[['Deel 1',7,1.55,'',700],['Deel 2',8.75,1.55,'',800],['Totaal',10.5,2,' goud',1500]].map(([t,x,w,c,m])=>{const e=zet(h('div',{class:'v kop'+c},h('span',{},t),h('small',{},`op ${m}`)),x,.78,w);e.style.height=i(.8);return e}):[];
 [...L].reverse().forEach((s,j)=>{const y=top+j*ry,b=f*1.43,een=s.plaats===1;
  const kleur=een?'goud':j%2?'blauw':'rood',bal=zet(h('div',{class:'bal'+(een?' een':''),style:`background-image:url(img/nr_${kleur}.webp);height:${i(b)}`},s.plaats),1.24-b/2,y-f*.36,b),w=punten?4.6:6.5,k=j%6+1;
  const naam=zet(h('div',{class:'v plank dicht'+(een?' winnaar':''),style:`font-size:${i(f*.6*Math.min(1,21/(s.naam.length+(s.ernaast!=null?12:0))))}`},h('span',{},s.naam,s.ernaast!=null?h('small',{},` schifting: ${s.ernaast} ernaast`):null)),1.75,y,w),pak=zet(h('div',{class:'pak'},h('i',{class:'a',style:`background-image:url(img/pak${k}.webp)`}),h('i',{class:'b',style:`background-image:url(img/pak${k}.webp)`}),h('img',{src:`img/strik${k}.webp`,alt:''})),1.75,y,w);
  const vakjes=punten?[[s.deel1,7,1.55,'papier'],[s.deel2,8.75,1.55,'papier'],[s.totaal,10.5,2,'goud']].map(([t,x,b2,kl])=>{const e=zet(h('div',{class:'v dicht '+kl},t),x,y,b2);e.style.fontVariantNumeric='tabular-nums';e.getal=t;return e}):[];
  rij.push({naam,pak,bal,vakjes,een,x:1.75,y,w,f})})
 dia.append(h('div',{id:'gloed'}));if(!$('#donker'))$('#zaal').prepend(h('div',{id:'donker'}))}
// ---- onthullen: pakje schudt, springt open, naam ploft tevoorschijn. Een klik tijdens het onthullen toont alles meteen.
const wacht=ms=>snel?Promise.resolve():new Promise(r=>{const t=setTimeout(r,ms);wek=()=>{clearTimeout(t);r()}});
const beweeg=(e,k,o)=>{const a=e.animate(k,{fill:'both',easing:'ease-out',...o});if(snel)a.finish();return a};
function sterren(cx,cy,n,ver){if(snel)return;for(let k=0;k<n;k++){const h0=Math.random()*6.283,d=ver*(.5+Math.random()*.7),e=h('img',{class:'ster',src:'img/ster.webp',alt:''});e.style.left=i(cx-.17);e.style.top=i(cy-.17);dia.append(e);const X=Math.cos(h0)*d*1.7,Y=Math.sin(h0)*d;
  e.animate([{transform:'scale(.2)',opacity:1},{transform:`translate(${i(X)},${i(Y)}) scale(${.6+Math.random()*.7}) rotate(${200*Math.random()-100}deg)`,opacity:1,offset:.55},{transform:`translate(${i(X*1.1)},${i(Y+1.1)}) scale(.3) rotate(240deg)`,opacity:0}],{duration:1300+Math.random()*700,easing:'cubic-bezier(.15,.7,.4,1)'}).onfinish=()=>e.remove()}}
function regen(){let R=$('#regen');if(!R){R=h('div',{id:'regen','aria-hidden':'true'});document.body.append(R)}
 for(let k=0;k<46;k++){const e=h('img',{class:'ster',src:'img/ster.webp',alt:''});e.style.cssText=`position:absolute;left:${Math.random()*97}vw;top:-14vh;visibility:hidden`;R.append(e);
  e.animate([{transform:'none',visibility:'visible'},{transform:`translate(${Math.random()*10-5}vw,130vh) rotate(${500*Math.random()-250}deg)`,visibility:'visible'}],{duration:2600+Math.random()*2200,delay:Math.random()*2600,easing:'ease-in'}).onfinish=()=>e.remove()}}
async function tel(e){e.classList.remove('dicht');if(e.getal==null){beweeg(e,[{transform:'scale(.4)',opacity:0},{transform:'none',opacity:1}],{duration:450});return}beweeg(e,[{transform:'scale(.4)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:380});
 const t0=performance.now(),d=850;while(!snel){const p=Math.min(1,(performance.now()-t0)/d);e.textContent=Math.floor(e.getal*(1-(1-p)**3));if(p===1)break;await new Promise(requestAnimationFrame)}e.textContent=e.getal}
async function onthul(r){bezig=true;snel=false;const [a,b]=r.pak.querySelectorAll('i'),strik=r.pak.querySelector('img'),S=r.een,T=S?2600:800;
 if(S){[r.pak,r.naam,r.bal,...r.vakjes].forEach(e=>e.classList.add('licht'));dia.style.zIndex=2;beweeg($('#donker'),[{opacity:0},{opacity:1}],{duration:700});
  const g=$('#gloed');Object.assign(g.style,{left:i(r.x-1.2),width:i(r.w+2.4),top:i(r.y+r.f/2-1.5),height:i(3)});beweeg(g,[{opacity:0},{opacity:.9}],{duration:T})}
 const rest=S?rij.filter(q=>q!==r).flatMap(q=>[q.naam,q.bal,...q.vakjes]):[],demp=(v,w,d)=>rest.forEach(e=>beweeg(e,[{opacity:v},{opacity:w}],{duration:d}));demp(1,.28,700);
 const schud=[];const n=S?26:8;for(let k=0;k<=n;k++){const m=(S?.4+k/n:.9)*(k%2?1:-1)*(k===n?0:1);schud.push({transform:`translate(${i(.035*m)},${i(-.02*Math.abs(m))}) rotate(${.7*m}deg)`})}
 beweeg(r.pak,schud,{duration:T,easing:'linear'});await wacht(T);
 beweeg(strik,[{transform:'translate(-50%,-52%)',opacity:1},{transform:`translate(-50%,-52%) translateY(${i(-1.1)}) rotate(${S?-40:35}deg) scale(1.25)`,opacity:1,offset:.5},{transform:`translate(-50%,-52%) translateY(${i(.6)}) rotate(${S?-120:110}deg) scale(.7)`,opacity:0}],{duration:900});
 beweeg(a,[{transform:'none',opacity:1},{transform:`translate(${i(-1.6)},${i(.25)}) rotate(-9deg)`,opacity:0}],{duration:650,easing:'cubic-bezier(.3,0,.6,1)'});
 beweeg(b,[{transform:'none',opacity:1},{transform:`translate(${i(1.6)},${i(.25)}) rotate(9deg)`,opacity:0}],{duration:650,easing:'cubic-bezier(.3,0,.6,1)'});
 r.naam.classList.remove('dicht');beweeg(r.naam,[{transform:'scale(.75)'},{transform:`scale(${S?1.12:1.05})`,offset:.55},{transform:'none'}],{duration:S?900:600});
 beweeg(r.bal,[{transform:'none'},{transform:`translateY(${i(-.22)}) scale(1.2) rotate(-12deg)`,offset:.35},{transform:'rotate(8deg)',offset:.7},{transform:'none'}],{duration:900});
 sterren(r.x+r.w/2,r.y+r.f/2,S?26:9,S?2.3:1.1);if(S)regen();
 await wacht(S?1100:650);for(const e of r.vakjes){await tel(e);await wacht(180)}
 if(r.vakjes.length)beweeg(r.vakjes.at(-1),[{transform:'none'},{transform:'scale(1.14)'},{transform:'none'}],{duration:420});
 if(S){await wacht(700);beweeg($('#donker'),[{opacity:1},{opacity:0}],{duration:900});demp(.28,1,900)}
 r.pak.classList.add('dicht');bezig=false;wek=null;
 if(stap===rij.length-1){const z=$('.slot');if(z){z.classList.remove('dicht');beweeg(z,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:700})}$('#klaar').textContent='Klaar. Terug naar PowerPoint: Esc en dan ⌘ Tab';$('#klaar').classList.add('aan')}}
function versnel(){snel=true;document.querySelectorAll('#dia *,#donker').forEach(e=>{if(!e.classList.contains('ster'))e.getAnimations().forEach(a=>a.finish())});wek?.()}
function herstel(r){[r.pak,r.naam,r.bal,...r.vakjes,...r.pak.children,$('#donker'),$('#gloed')].forEach(e=>{e.getAnimations().forEach(a=>a.cancel());e.classList.remove('licht')});r.pak.classList.remove('dicht');[r.naam,...r.vakjes].forEach(e=>e.classList.add('dicht'))}
async function vooruit(){
 if(!document.body.classList.contains('open')){if(vooruit.wacht||S.querySelector('form'))return;const el=document.documentElement;try{(el.requestFullscreen||el.webkitRequestFullscreen)?.call(el)?.catch?.(()=>{})}catch{}
  vooruit.wacht=true;const ok=await laad();vooruit.wacht=false;if(!ok)return;bouw();stap=-1;document.body.classList.add('open');bezig=true;setTimeout(()=>{bezig=false},1500);wakker();return}
 if(bezig){if(stap>=0)versnel();return}
 if(stap<rij.length-1){stap++;onthul(rij[stap])}}
function terug(){if(stap<0||bezig)return;herstel(rij[stap]);stap--;$('.slot')?.classList.add('dicht');$('#klaar').classList.remove('aan')}
document.addEventListener('click',e=>{if(!e.target.closest('form'))vooruit()});
document.addEventListener('keydown',e=>{if(e.target.matches('input')||e.repeat)return;if([' ','Enter','ArrowRight','ArrowDown','PageDown'].includes(e.key)){e.preventDefault();vooruit()}else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();terug()}});
laad();
