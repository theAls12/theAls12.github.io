// Atlas: reglas del juego, sin interfaz. Lo usan la página y el simulador.
const ATLAS=(()=>{
const D=typeof module!=='undefined'?require('./datos.js'):{PAISES,CIUDADES},{PAISES:P,CIUDADES:C}=D;
const CONT={EU:'Europa',NA:'Norteamérica',SA:'Sudamérica',AF:'África',AS:'Asia'},Z=Object.keys(CONT);
// combos por país: [nombre, fichas, multiplicador, ejemplo]
const CP={suelta:['Ciudad suelta',5,1,'Ninguna coincide'],pareja:['Pareja',15,2,'2 del mismo país'],doble:['Doble pareja',25,3,'2 y 2'],trio:['Trío',35,4,'3 del mismo país'],full:['Full',50,5,'3 y 2'],poker:['País completo',70,8,'4 del mismo país'],repoker:['Superpotencia',100,12,'5 del mismo país']};
const CC={c3:['Tres del continente',10,1,'3 del mismo continente'],c4:['Cuatro del continente',25,2,'4 del mismo continente'],c5:['Continente entero',50,4,'5 del mismo continente'],mundo:['Vuelta al mundo',50,5,'5 continentes distintos']};
const JEFES={EU:['La Aduana','Máximo 4 cartas por mano'],NA:['El Muro','Sin descartes'],SA:['La Selva','Los nombres pierden las vocales'],AF:['La Sequía','El valor de las ciudades no cuenta'],AS:['El Monzón','Una mano menos'],FIN:['El Fin del Mundo','Tras cada mano se bloquea el continente que más jugaste']};
const META=[400,750,1300,2100,3200,4800,7000,10000,14000,19500,27000]; // última: jefe final
// sellos: q = momento. fin(c) tras las cartas, carta(c,k) por carta
const S={
CH:{n:'Reloj suizo',t:'+10 multi si juegas 3 cartas o menos',c:5,fin:c=>c.k.length<=3&&{m:10}},
PT:{n:'Corcho',t:'+40 fichas',c:4,fin:()=>({f:40})},
JP:{n:'Tren bala',t:'×2 en la primera mano de la ronda',c:7,fin:c=>c.G.jug===0&&{x:2}},
BR:{n:'Samba',t:'+3 multi por ciudad de Sudamérica',c:5,carta:(c,k)=>k.z==='SA'&&{m:3}},
EG:{n:'Faraón',t:'+3 multi por ciudad de África',c:5,carta:(c,k)=>k.z==='AF'&&{m:3}},
IT:{n:'Ópera',t:'+3 multi por ciudad de Europa',c:5,carta:(c,k)=>k.z==='EU'&&{m:3}},
IN:{n:'Bazar',t:'+3 multi por ciudad de Asia',c:5,carta:(c,k)=>k.z==='AS'&&{m:3}},
CA:{n:'Hoja de arce',t:'+3 multi por ciudad de Norteamérica',c:5,carta:(c,k)=>k.z==='NA'&&{m:3}},
GB:{n:'Meridiano cero',t:'×2 con Vuelta al mundo',c:7,fin:c=>c.b==='mundo'&&{x:2}},
FR:{n:'Diplomacia',t:'+8 multi si hay al menos una pareja',c:5,fin:c=>c.a!=='suelta'&&{m:8}},
GR:{n:'Olimpiada',t:'×2 si hay tres o más del mismo país',c:8,fin:c=>c.max>=3&&{x:2}},
NL:{n:'Dique',t:'+25 fichas por cada descarte que te quede',c:5,fin:c=>c.G.desc>0&&{f:25*c.G.desc}},
PA:{n:'Canal',t:'+12 multi si juegas las dos Américas',c:6,fin:c=>c.zs.has('NA')&&c.zs.has('SA')&&{m:12}},
TR:{n:'Estrecho',t:'+12 multi si juegas Europa y Asia',c:6,fin:c=>c.zs.has('EU')&&c.zs.has('AS')&&{m:12}},
MA:{n:'Zoco',t:'+2 $ si juegas doble pareja o mejor',c:5,fin:c=>!['suelta','pareja'].includes(c.a)&&{d:2}},
KW:{n:'Petróleo',t:'+1 multi por cada 2 $ que tengas (máx. 15)',c:6,fin:c=>c.G.din>1&&{m:Math.min(15,Math.floor(c.G.din/2))}},
AU:{n:'Canguro',t:'La primera ciudad puntúa dos veces más',c:6,carta:(c,k,i)=>i===0&&{f:k.val*2}},
MN:{n:'Estepa',t:'+15 multi si no te quedan descartes',c:6,fin:c=>c.G.desc<=0&&{m:15}},
DE:{n:'Autopista',t:'Gana +1 multi por cada mano de 5 cartas',c:6,crece:c=>c.k.length===5?1:0,fin:(c,s)=>s.n>0&&{m:s.n}},
PE:{n:'Terrazas',t:'Gana +12 fichas por cada trío o mejor',c:5,crece:c=>c.max>=3?12:0,fin:(c,s)=>s.n>0&&{f:s.n}},
US:{n:'Autoestop',t:'Las ciudades que valen 9 o más dan +4 multi',c:6,carta:(c,k)=>k.v>=9&&{m:4}},
ES:{n:'Siesta',t:'+1 descarte por ronda',c:5},
MX:{n:'Mariachi',t:'+1 carta en la mano',c:7},
BO:{n:'Capitalismo',t:'Cada capital multiplica ×1,4',c:7,carta:(c,k)=>k.cap&&{x:1.4}},
NP:{n:'Cumbre',t:'+2 multi por cada nivel que hayas subido',c:7,fin:c=>{const n=niveles(c.G);return n>0&&{m:n*2}}},
IS:{n:'Géiser',t:'1 de cada 3 veces, ×3',c:6,fin:(c,s,r)=>r()<1/3&&{x:3}}};
const niveles=G=>[...Object.values(G.np),...Object.values(G.nc)].reduce((a,b)=>a+b-1,0);
const mezcla=(a,r)=>{for(let i=a.length;i>1;){const j=Math.floor(r()*i--);[a[i],a[j]]=[a[j],a[i]]}return a},uno=(a,r)=>a[Math.floor(r()*a.length)];
const tiene=(G,id)=>G.sellos.some(s=>s.id===id),carta=(G,u)=>{const k=G.mazo[u],c=C[k.c];return{...c,u,z:P[c.p].z,ex:k.ex||0}};
function nueva(r=Math.random){const G={v:1,fase:'mapa',din:5,np:{},nc:{},sellos:[],mazo:{},uid:1,conq:[],prem:{},pool:{},rec:{mejor:0,cual:''}};
 for(const p in P){const l=C.map((c,i)=>[c,i]).filter(q=>q[0].p===p).map(q=>q[1]);G.pool[p]=[0,2,4,6].map(i=>l[i+(r()<.5?0:1)]);G.np[p]=1;G.prem[p]=uno(['din','niv','sello'],r)}
 for(const z of Z){G.nc[z]=1;gana(G,uno(Object.keys(P).filter(p=>P[p].z===z),r))}G.ini=G.conq.slice();return G}
function gana(G,p){G.conq.push(p);G.pool[p].forEach(c=>G.mazo[G.uid++]={c})}
const quedan=(G,z)=>Object.keys(P).filter(p=>(!z||P[p].z===z)&&!G.conq.includes(p)),ronda=G=>G.conq.length-5;
const jefeDe=(G,p)=>p==='FIN'?'FIN':quedan(G,P[p].z).length===1?P[p].z:null;
function empieza(G,p,r=Math.random){G.obj=p;G.jefe=jefeDe(G,p);G.meta=Math.round(META[ronda(G)]*(G.jefe&&p!=='FIN'?1.15:1)/10)*10;G.pts=0;G.jug=0;G.manos=G.jefe==='AS'?3:4;G.desc=G.jefe==='NA'?0:3+(tiene(G,'ES')?1:0);G.lupa=1;G.ve=[];G.bloq=null;
 G.pila=mezcla(Object.keys(G.mazo).map(Number),r);G.tira=[];G.mano=[];G.fase='juego';roba(G,r)}
function roba(G,r=Math.random){const t=8+(tiene(G,'MX')?1:0);while(G.mano.length<t){if(!G.pila.length){if(!G.tira.length)break;G.pila=mezcla(G.tira,r);G.tira=[]}G.mano.push(G.pila.pop())}}
function combo(k){const cu=(f)=>{const m={};k.forEach(c=>m[f(c)]=(m[f(c)]||0)+1);return Object.values(m).sort((a,b)=>b-a)},p=cu(c=>c.p),z=cu(c=>c.z);
 return{a:p[0]>=5?'repoker':p[0]===4?'poker':p[0]===3?(p[1]>=2?'full':'trio'):p[0]===2?(p[1]===2?'doble':'pareja'):'suelta',b:z.length===5?'mundo':z[0]>=5?'c5':z[0]===4?'c4':z[0]===3?'c3':null,max:p[0]||0}}
function puntua(G,us,r=Math.random){const k=us.map(u=>carta(G,u)),{a,b,max}=combo(k),c={G,k,a,b,max,zs:new Set(k.map(q=>q.z))},paso=[];let f=CP[a][1]+(b?CC[b][1]:0),m=CP[a][2]+(b?CC[b][2]:0),d=0;
 // niveles: el país con pareja o más y el continente con combo suman multi
 for(const p of new Set(k.map(q=>q.p)))if(k.filter(q=>q.p===p).length>1)m+=2*(G.np[p]-1);
 for(const z of c.zs)if(k.filter(q=>q.z===z).length>2)m+=2*(G.nc[z]-1);else if(b==='mundo')m+=G.nc[z]-1;
 const base=[f,m],ap=(e,o)=>{if(!e)return;f+=e.f||0;m+=e.m||0;m*=e.x||1;d+=e.d||0;paso.push({...o,...e,F:f,M:m})};
 k.forEach((q,i)=>{if(G.bloq===q.z){paso.push({t:'c',i,no:1,F:f,M:m});return}
  q.val=(G.jefe==='AF'?0:q.v+q.ex)+8*(G.np[q.p]-1)+4*(G.nc[q.z]-1);ap({f:q.val,m:q.cap?1:0},{t:'c',i});
  G.sellos.forEach((s,j)=>S[s.id].carta&&ap(S[s.id].carta(c,q,i),{t:'s',j,i}))});
 G.sellos.forEach((s,j)=>{const w=S[s.id];if(w.crece){const n=w.crece(c);s.n=(s.n||0)+n}w.fin&&ap(w.fin(c,s,r),{t:'s',j})});
 return{a,b,k,base,paso,f,m:Math.round(m*10)/10,d,total:Math.round(f*m)}}
function juega(G,us,r=Math.random){const R=puntua(G,us,r);G.din+=R.d;G.pts+=R.total;G.manos--;G.jug++;if(R.total>G.rec.mejor)G.rec={mejor:R.total,cual:CP[R.a][0]+(R.b?' y '+CC[R.b][0].toLowerCase():'')};
 if(G.jefe==='FIN'){const n={};R.k.forEach(q=>n[q.z]=(n[q.z]||0)+1);G.bloq=Object.keys(n).sort((a,b)=>n[b]-n[a])[0]}
 G.mano=G.mano.filter(u=>!us.includes(u));G.tira.push(...us);
 if(G.pts>=G.meta)vence(G,r);else if(G.manos<=0)G.fase='perdido';else roba(G,r);return R}
function descarta(G,us,r=Math.random){G.desc--;G.mano=G.mano.filter(u=>!us.includes(u));G.tira.push(...us);roba(G,r)}
function vence(G,r){const p=G.obj,x={p,jefe:G.jefe,base:G.jefe?6:4,manos:G.manos,int:Math.min(5,Math.floor(G.din/5))};if(p==='FIN'){G.fase='ganado';return}
 G.din+=x.base+x.manos+x.int;gana(G,p);const pr=G.prem[p];x.pr=pr;if(pr==='din')G.din+=5;if(pr==='niv')G.np[p]++;if(pr==='sello')x.sello=1;
 G.np[p]+=Math.floor((ronda(G)-1)/3);if(x.jefe){x.cont=P[p].z;G.nc[x.cont]++}G.gan=x;G.fase='premio'}
// ---- tienda
const TARJ={doble:['Ciudad hermana','Copia una ciudad de tu baraja'],fuera:['Expropiar','Quita hasta 2 ciudades de tu baraja'],obra:['Gran obra','+20 de valor a una ciudad']};
function tienda(G,r=Math.random){G.fase='tienda';G.otra=3;G.gratis=G.gan&&G.gan.sello?1:0;G.tarj={id:uno(Object.keys(TARJ),r),c:3};surte(G,r)}
function surte(G,r=Math.random){const l=mezcla(Object.keys(S).filter(i=>!tiene(G,i)),r);G.of=[...l.slice(0,2).map(id=>({t:'sello',id,c:S[id].c})),...mezcla([...G.conq.map(id=>({t:'pais',id,c:3})),...Z.map(id=>({t:'cont',id,c:4}))],r).slice(0,3)]}
const precio=(G,o)=>o.t==='sello'&&G.gratis?0:o.c;
function compra(G,i){const o=G.of[i],c=precio(G,o);if(!o||o.v||G.din<c||(o.t==='sello'&&G.sellos.length>=5))return false;G.din-=c;o.v=1;if(o.t==='sello'){G.gratis=0;G.sellos.push({id:o.id,n:0})}else if(o.t==='pais')G.np[o.id]++;else G.nc[o.id]++;return true}
const venta=s=>Math.floor(S[s.id].c/2);
return{P,C,Z,CONT,CP,CC,JEFES,META,S,TARJ,nueva,quedan,ronda,jefeDe,empieza,carta,combo,puntua,juega,descarta,tienda,surte,compra,precio,venta,niveles,tiene,mezcla,uno}})();
if(typeof module!=='undefined')module.exports=ATLAS;
