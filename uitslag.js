// uitslag op het grote scherm. ?deel=1: enkel namen (dia 95), ?deel=2: namen en punten (dia 98)
const punten=new URLSearchParams(location.search).get('deel')==='2';
let code=bewaard.lees('kq_code'),L=null,stap=-1,rij=[],bezig=false,tijd=null,keten=[];
const dia=$('#dia'),S=$('#start'),i=n=>`calc(var(--i)*${n.toFixed(3)})`;
function kaart(titel,tekst,...k){S.replaceChildren(h('div',{},h('b',{},titel),tekst?h('span',{},tekst):null,...k))}
function login(m){L=null;const inp=h('input',{class:'veld',id:'code',autocomplete:'off',autocapitalize:'none',spellcheck:'false'});
 kaart('Uitslag',null,h('form',{onsubmit:e=>{e.preventDefault();code=inp.value.trim();laad(true)}},h('label',{for:'code'},m||'Geef je presentatorcode in. Dat moet maar één keer.'),inp,h('button',{class:'knop'},'Openen')))}
async function laad(vanLogin){if(!code){login();return false}
 try{const r=await rpc('kq_uitslag',{p_code:code});if(r&&r.fout){bewaard.zet('kq_code',null);code=null;login('Die code klopt niet. Probeer opnieuw.');return false}
  bewaard.zet('kq_code',code);L=r;if(!L.length){kaart('Uitslag','Er zijn nog geen spelers.');return false}kaart('Uitslag','Klik om de gordijnen te openen');return true}
 catch{L=null;kaart('Geen verbinding','Kijk na of je internet hebt en klik om opnieuw te proberen.');return false}}
function bouw(){const n=L.length,ry=Math.min(.7,4.2/n),f=ry*.8,top=1.68;dia.style.setProperty('--f',i(f));dia.replaceChildren(h('h1',{},'Uitslag'));rij=[];
 const zet=(e,x,y,w)=>{e.style.left=i(x);e.style.top=i(y);e.style.width=i(w);dia.append(e);return e};
 const kop=punten?[['Deel 1',7,1.55,''],['Deel 2',8.75,1.55,''],['Totaal',10.5,2,' goud']].map(([t,x,w,c])=>{const e=zet(h('div',{class:'v kop'+c},t),x,1,w);e.style.height=i(.56);return e}):[];
 [...L].reverse().forEach((s,j)=>{const y=top+j*ry,b=f*1.43,een=s.plaats===1;
  const bal=zet(h('div',{class:'bal'+(een?' een':''),style:`background-image:url(img/nr_${een?'goud':j%2?'blauw':'rood'}.webp);height:${i(b)}`},s.plaats),1.24-b/2,y-f*.36,b);
  const naam=zet(h('div',{class:'v plank weg'},s.naam),1.75,y,punten?4.6:6.5);
  if(punten){const [a,c,d]=[[s.deel1,7,1.55,'papier'],[s.deel2,8.75,1.55,'papier'],[s.totaal,10.5,2,'goud']].map(([t,x,w,k])=>zet(h('div',{class:'v weg '+k},t),x,y,w));rij.push([[naam],[a],[c,d]])}else rij.push([[naam]])})}
function speel(){const g=keten.shift();if(!g){bezig=false;if(stap===rij.length-1){$('#klaar').textContent='Klaar. Terug naar PowerPoint: Esc en dan ⌘ Tab';$('#klaar').classList.add('aan')}return}
 bezig=true;g.forEach(e=>{e.classList.remove('weg');e.classList.add('veeg')});tijd=setTimeout(()=>{g.forEach(e=>e.classList.remove('veeg'));speel()},matchMedia('(prefers-reduced-motion:reduce)').matches?200:5000)}
function versnel(){clearTimeout(tijd);document.querySelectorAll('.veeg').forEach(e=>e.classList.remove('veeg'));speel()}
async function vooruit(){
 if(!document.body.classList.contains('open')){if(vooruit.wacht||S.querySelector('form'))return;const el=document.documentElement;try{(el.requestFullscreen||el.webkitRequestFullscreen)?.call(el)?.catch?.(()=>{})}catch{}
  vooruit.wacht=true;const ok=await laad();vooruit.wacht=false;if(!ok)return;bouw();stap=-1;document.body.classList.add('open');bezig=true;setTimeout(()=>{bezig=false},1500);wakker();return}
 if(bezig){if(document.querySelector('.veeg'))versnel();return}
 if(stap<rij.length-1){stap++;keten=[...rij[stap]];speel()}}
function terug(){if(stap<0)return;clearTimeout(tijd);keten=[];rij[stap].flat().forEach(e=>{e.classList.remove('veeg');e.classList.add('weg')});stap--;bezig=false;$('#klaar').classList.remove('aan')}
document.addEventListener('click',e=>{if(!e.target.closest('form'))vooruit()});
document.addEventListener('keydown',e=>{if(e.target.matches('input')||e.repeat)return;if([' ','Enter','ArrowRight','ArrowDown','PageDown'].includes(e.key)){e.preventDefault();vooruit()}else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();terug()}});
laad();
