// Demo campaigns, storage and helpers shared by all pages. No server: everything stays in this browser.
(function(){
const KEY="refugi-demo-v1",MAX=30;
const base={vaccinated:1,dewormed:1,sterilized:1,health:1,quantity:1,videos:0};
const SEEDS=[
{id:"lola",shelter:0,share:.35,d:{name:"Lola",type:1,ageMonths:48,gender:2,size:2,fur:1,mixed:1,colors:2,photos:2,cost:8,
 description:"Lola é dócil, convive bem com outros cães e adora passear. Foi resgatada na rua e está pronta para um lar."},
 en:"Lola is gentle, gets along with other dogs and loves walks. She was rescued from the street and is ready for a home.",es:"Lola es dócil, convive bien con otros perros y le encanta pasear. Fue rescatada de la calle y está lista para un hogar."},
{id:"thor",shelter:0,share:.2,d:{name:"Thor",type:1,ageMonths:96,gender:1,size:3,fur:1,mixed:1,colors:1,photos:1,cost:9,
 description:"Thor chegou já adulto e gosta de tardes calmas. É companheiro e obedece bem."},
 en:"Thor arrived as an adult and likes quiet afternoons. He is good company and listens well.",es:"Thor llegó ya adulto y le gustan las tardes tranquilas. Es compañero y obedece bien."},
{id:"frida",shelter:1,share:.25,match:{left:80},d:{name:"Frida",type:2,ageMonths:84,gender:2,size:2,fur:2,mixed:0,colors:2,photos:3,health:3,cost:18,
 description:"Frida faz tratamento contínuo e precisa de remédio todos os dias. É carinhosa e dorme no colo."},
 en:"Frida is in ongoing treatment and needs medicine every day. She is affectionate and sleeps on laps.",es:"Frida sigue un tratamiento continuo y necesita remedio todos los días. Es cariñosa y duerme en el regazo."},
{id:"mingau",shelter:1,share:.6,d:{name:"Mingau",type:2,ageMonths:2,gender:1,size:1,fur:1,mixed:0,colors:1,photos:5,sterilized:2,vaccinated:2,cost:6,
 description:"Mingau foi encontrado em uma caixa e já come sozinho. É curioso e brincalhão."},
 en:"Mingau was found in a box and already eats on his own. He is curious and playful.",es:"Mingau fue encontrado en una caja y ya come solo. Es curioso y juguetón."},
{id:"pipoca",shelter:2,share:.4,d:{name:"Ninhada Pipoca",type:1,ageMonths:2,gender:3,size:2,fur:1,mixed:1,colors:3,photos:6,sterilized:2,vaccinated:2,quantity:5,cost:5,
 description:"Cinco filhotes saudáveis, criados juntos. Precisam de ração de filhote e das primeiras vacinas."},
 names:{en:"The Pipoca litter",es:"Camada Pipoca"},en:"Five healthy puppies raised together. They need puppy food and their first vaccines.",es:"Cinco cachorros sanos, criados juntos. Necesitan alimento de cachorro y las primeras vacunas."},
{id:"nina",shelter:1,share:.5,d:{name:"Nina",type:2,ageMonths:48,gender:2,size:2,fur:1,mixed:0,colors:3,photos:2,cost:7,
 description:"Nina é tranquila, usa a caixa de areia e gosta de janela. Vive bem em apartamento."},
 en:"Nina is calm, uses the litter box and loves windows. She does well in a flat.",es:"Nina es tranquila, usa el arenero y le gustan las ventanas. Vive bien en un departamento."},
{id:"bento",shelter:2,share:.7,d:{name:"Bento",type:1,ageMonths:12,gender:1,size:1,fur:3,mixed:0,colors:2,photos:8,cost:8,
 description:"Bento tem um ano, muita energia e aprende rápido. Já sabe andar na guia."},
 en:"Bento is one year old, full of energy and a fast learner. He already walks on a lead.",es:"Bento tiene un año, mucha energía y aprende rápido. Ya sabe caminar con correa."}
,{id:"tico",shelter:0,share:1,done:true,d:{name:"Tico",type:1,ageMonths:3,gender:1,size:1,fur:1,mixed:1,colors:2,photos:5,sterilized:2,cost:7,
 description:"Tico chegou magro e já ganhou peso. Brinca com todos e dorme cedo."},
 en:"Tico arrived thin and has already gained weight. He plays with everyone and goes to bed early.",es:"Tico llegó flaco y ya ganó peso. Juega con todos y se duerme temprano."}
].map(s=>({...s,ok:true,d:{...base,...s.d}}));
const SHELTER={pt:["Abrigo Exemplo Norte","Abrigo Exemplo Sul","Abrigo Exemplo Centro","Seu abrigo de teste"],en:["Example Shelter North","Example Shelter South","Example Shelter Central","Your test shelter"],es:["Refugio Ejemplo Norte","Refugio Ejemplo Sur","Refugio Ejemplo Centro","Tu refugio de prueba"]};
let mem=null;
function load(){
  if(mem)return mem;
  try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.mine)&&Array.isArray(s.gifts))return mem={reports:[],cycles:{},...s}}catch(e){}
  return mem={mine:[],gifts:[],reports:[],cycles:{}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(mem));return true}catch(e){return false}}
function reset(){mem={mine:[],gifts:[],reports:[],cycles:{}};save()}
async function model(){
  const r=await fetch("model.json");if(!r.ok)throw new Error("model");
  const m=await r.json();if(Refugi.parity(m)>1e-3)throw new Error("parity");return m}
function build(m,c){
  const e=Refugi.estimate(m,c.d),day=c.d.cost*c.d.quantity,goal=Math.ceil(e.care30*day);
  const s=load(),n=s.cycles[c.id]||0,mine=s.gifts.filter(x=>x.id===c.id),used=mine.reduce((a,x)=>a+x.match,0),g=mine.filter(x=>(x.cycle||0)===n);
  const reports=s.reports.filter(r=>r.id===c.id);
  if(c.done)reports.push({id:c.id,cycle:0,ok:true,received:goal,items:[{cat:0,doc:"DEMO-101",value:Math.round(goal*.55)},{cat:1,doc:"DEMO-102",value:Math.round(goal*.27)},{cat:2,doc:"DEMO-103",value:Math.round(goal*.12)}]});
  reports.sort((a,b)=>b.cycle-a.cycle);
  const prev=n?reports.find(r=>r.cycle===n-1):null,carry=prev?Math.max(0,Math.floor(prev.received-spent(prev))):0;
  const start=n?carry:Math.round(goal*(c.share||0));
  const raised=Math.min(goal,start+g.reduce((a,x)=>a+x.value+x.match,0));
  return{...c,e,day,goal,raised,left:goal-raised,carry,cycle:n,reports,report:reports.find(r=>r.cycle===n)||null,matchLeft:c.match?Math.max(0,c.match.left-used):0}}
const spent=r=>Math.round(r.items.reduce((a,x)=>a+x.value,0)*100)/100;
// Accounting rules: goal met, one report per round, unique receipts, at least 80% of the money accounted for.
const MINSPENT=.8;
function checkReport(c,items){
  if(c.left>0||c.report)return"closed";
  if(!items.length)return"empty";
  if(items.some(x=>!(x.value>0)||x.value>100000||!x.doc||![0,1,2,3,4,5].includes(x.cat)))return"fields";
  const docs=items.map(x=>x.doc.toLowerCase()),old=c.reports.flatMap(r=>r.items.map(x=>x.doc.toLowerCase()));
  if(new Set(docs).size!==docs.length||docs.some(d=>old.includes(d)))return"dup";
  if(spent({items})<c.raised*MINSPENT)return"low";
  return""}
function report(c,items){const err=checkReport(c,items);if(err)throw new Error(err);load().reports.push({id:c.id,cycle:c.cycle,ok:false,received:c.raised,items});save()}
function approveReport(c){const r=load().reports.find(r=>r.id===c.id&&r.cycle===c.cycle);if(r){r.ok=true;save()}}
function nextRound(c){if(!c.report||!c.report.ok)throw new Error("report");load().cycles[c.id]=c.cycle+1;save()}
function all(m){return[...load().mine,...SEEDS].map(c=>build(m,c))}
function publish(d){
  const s=load(),id="t"+Date.now().toString(36);
  s.mine.unshift({id,shelter:3,share:0,ok:false,d});s.mine=s.mine.slice(0,MAX);save();return id}
function approve(id){const c=load().mine.find(x=>x.id===id);if(c){c.ok=true;save()}}
// Rules a real server would have to repeat: approved campaign, whole reais, R$5 to R$500, never above what is missing.
function check(c,v){if(!c.ok)return"pending";if(!Number.isInteger(v)||v<Math.min(5,c.left)||v>500)return"range";if(v>c.left)return"over";return""}
function give(c,v){
  const err=check(c,v);if(err)throw new Error(err);
  const match=Math.min(c.matchLeft,v,c.left-v);
  load().gifts.push({id:c.id,cycle:c.cycle,value:v,match});save();return{value:v,match}}
function lang(T){let L="pt";try{L=localStorage.getItem("lang")||(navigator.language||"pt").slice(0,2)}catch(e){}return T[L]?L:"en"}
function setLang(L){try{localStorage.setItem("lang",L)}catch(e){}}
const LOC={pt:"pt-BR",en:"en-US",es:"es-419"};
const money=(L,v)=>new Intl.NumberFormat(LOC[L],{style:"currency",currency:"BRL",minimumFractionDigits:v%1?2:0,maximumFractionDigits:v%1?2:0}).format(v);
const num=(L,v)=>new Intl.NumberFormat(LOC[L],{maximumFractionDigits:1}).format(v);
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const name=(c,L)=>(c.names&&c.names[L])||c.d.name||{pt:"Sem nome",en:"No name",es:"Sin nombre"}[L];
const story=(c,L)=>c[L]||c.d.description||"";
function bowl(id,share,label){
  const p="M10 26H190L173 96Q171 104 162 104H38Q29 104 27 96Z";let k="";
  for(let x=6;x<200;x+=11)k+=`<circle cx="${x}" cy="${34+(x*7%5)}" r="8"/>`;
  return `<svg class="bowl" viewBox="0 18 200 92" role="img" aria-label="${esc(label)}"><defs><clipPath id="c${esc(id)}"><path d="${p}"/></clipPath></defs><path d="${p}" fill="#fff"/><g clip-path="url(#c${esc(id)})"><g class="fill" fill="#a9612a" style="transform:translateY(${(1-share)*78}px)"><rect y="34" width="200" height="90"/>${k}</g></g><path d="${p}" fill="none" stroke="#123b36" stroke-width="4" stroke-linejoin="round"/></svg>`}
window.Demo={spent,MINSPENT,checkReport,report,approveReport,nextRound,model,all,publish,approve,check,give,reset,lang,setLang,LOC,SHELTER,money,num,esc,name,story,bowl};
})();
