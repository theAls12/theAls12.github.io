// Cinco Pistas: búsqueda, distancias, mapa y pistas. Lo usan el modo solo y la sala.
const P=DATOS.paises,X=Object.fromEntries(P.map(p=>[p.id,p])),POOL=P.filter(p=>p.x).map(p=>p.id);
const baraja=(a,r=Math.random)=>{a=a.slice();for(let i=a.length;i>1;){const j=Math.floor(r()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
// ---- geografía
const nor=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]/g,' ').replace(/ +/g,' ').trim();
const ALIAS={GB:'inglaterra gran bretana',US:'eeuu usa ee uu',NL:'holanda',MM:'birmania',SZ:'suazilandia swazilandia',CZ:'republica checa',CI:'ivory coast',CD:'republica democratica del congo zaire',LK:'ceilan',AE:'eau dubai',SA:'arabia saudita',BY:'belarus',TL:'timor leste',QA:'qatar',CV:'cape verde'};
const LISTA=P.map(p=>({id:p.id,n:p.n,k:nor(p.n),a:ALIAS[p.id]||''})).sort((a,b)=>a.n.localeCompare(b.n,'es'));
const busca=(t,no=[])=>{t=nor(t);if(!t)return[];const pu=p=>p.k===t?0:p.k.startsWith(t)?1:(' '+p.k).includes(' '+t)?2:(' '+p.a).includes(' '+t)?3:9;return LISTA.map(p=>[pu(p),p]).filter(q=>q[0]<9&&!no.includes(q[1].id)).sort((a,b)=>a[0]-b[0]).slice(0,5).map(q=>q[1])};
const R=Math.PI/180,mide=(a,b)=>{const[x1,y1]=X[a].g.map(v=>v*R),[x2,y2]=X[b].g.map(v=>v*R),h=Math.sin((y2-y1)/2)**2+Math.cos(y1)*Math.cos(y2)*Math.sin((x2-x1)/2)**2;
 return{km:Math.max(10,Math.round(12742*Math.asin(Math.sqrt(h))/10)*10),r:Math.atan2(Math.sin(x2-x1)*Math.cos(y2),Math.cos(y1)*Math.sin(y2)-Math.sin(y1)*Math.cos(y2)*Math.cos(x2-x1))/R}};
const RUM=['norte','noreste','este','sureste','sur','suroeste','oeste','noroeste'],rumbo=r=>RUM[Math.round(((r+360)%360)/45)%8];
const nf=n=>n.toLocaleString('es-ES',{maximumFractionDigits:1,useGrouping:'always'});
// ---- mapa: todos los países como <symbol> reutilizable no compensa; se pinta solo lo visible
const dentro=(b,v)=>b[2]>v[0]&&b[0]<v[0]+v[2]&&b[3]>v[1]&&b[1]<v[1]+v[3];
const mapa=(v,color,cls='')=>`<svg class="${cls}" viewBox="${v.join(' ')}" aria-hidden="true"><path class="p r" d="${DATOS.resto}"/>${P.filter(p=>dentro(p.b,v)||p.id==='RU'||p.id==='US'||p.id==='FR').map(p=>{const c=color(p);return`<path class="p" ${c?`style="fill:${c}"`:''} d="${p.m}"/>`}).join('')}`;
const zona=id=>{const b=X[id].b,l=Math.max(b[2]-b[0],(b[3]-b[1])*1.4),w=Math.min(900,Math.max(170,l*2.6)),h=w*.68;return[(b[0]+b[2]-w)/2,(b[1]+b[3]-h)/2,w,h].map(v=>+v.toFixed(1))};
const aro=(id,v)=>{const b=X[id].b;return Math.max(b[2]-b[0],b[3]-b[1])<v[2]*.05?`<circle cx="${(b[0]+b[2])/2}" cy="${(b[1]+b[3])/2}" r="${v[2]*.045}" fill="none" stroke="#e8402a" stroke-width="${v[2]*.01}"/>`:''};
const mapaDe=(id,cls)=>{const v=zona(id);return mapa(v,p=>p.id===id?'#e8402a':'',cls)+aro(id,v)+'</svg>'};
const capQ=p=>p.cq||'su capital',capEs=p=>{const q=capQ(p);return`${q[0].toUpperCase()+q.slice(1)} es <b>${p.c}</b>.`};
// ---- pistas: cada país usa cinco de estas, de más difícil a más fácil
const veces=k=>{const r=k/505992;return r>=1.15?`Su superficie es ${nf(r>=10?Math.round(r):r)} veces la de España`:r>.87?'Es casi igual de grande que España':r>.1?`En España cabrían ${nf(1/r)} países como este`:r>.02?`En España cabrían unos ${Math.round(1/r)} países como este`:`Es muy pequeño: ${nf(k)} km²`};
const junta=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+(/^h?[ií](?!e)/i.test(l[l.length-1])?' e ':' y ')+l[l.length-1],tx=t=>`<p class="t">${t}</p>`,cf=(t,k,p)=>`<div class="cf">${tx(t)}${FOTOS.foto(k,p.id)}</div>`;
const flecha=r=>`<svg class="fl_" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${Math.round(r)}deg)" aria-hidden="true"><path d="M12 21V4M5 11l7-7 7 7"/></svg>`;
const PISTA={
curio:['Curiosidad',p=>cf(p.x,'curio',p)],
plato:['Comida',p=>cf(`Aquí se come ${p.pl}.`,'plato',p)],
dinero:['Moneda',p=>tx(`Aquí se paga con ${p.mo}.`),p=>p.mo],
idioma:['Idioma',p=>tx(`Aquí se habla ${p.le}.`),p=>p.le],
sitio:['Un sitio famoso',p=>cf(`Aquí puedes visitar ${p.lu}.`,'sitio',p)],
gente:['Alguien famoso',p=>tx(`Aquí nació ${p.pe}.`),p=>p.pe],
tamano:['Tamaño y mar',p=>tx(`${veces(p.k)}. ${p.l?'No tiene salida al océano':'Tiene costa'}.`),p=>p.id!=='ES'],
letras:['El nombre',p=>{const l=p.n.replace(/[^\p{L}]/gu,'').length;return tx(`Empieza por ${p.n[0]} y tiene ${l} letras${/ /.test(p.n)?' en total':''}.`)}],
vecinos:['Vecinos',p=>tx(p.v.length>1||p.vm?`Tiene frontera con ${junta(p.v.slice(0,3).map(i=>X[i].n))}${p.v.length>3||p.vm?', entre otros':''}.`:`Su único vecino por tierra es ${X[p.v[0]].n}.`),p=>p.v.length&&p.id!=='KR'&&p.id!=='KP'],
rio:['Río',p=>tx(`Por aquí pasa ${GEO.rio[p.id]}.`),p=>GEO.rio[p.id]],
monte:['Montaña',p=>{const[n,m]=GEO.monte[p.id].split(', ');return tx(`Su punto más alto es ${n}, de unos ${m} metros.`)},p=>GEO.monte[p.id]],
lejos:['Distancia',p=>{const d=mide('ES',p.id),k=d.km>=1000?Math.round(d.km/100)*100:d.km;return tx(`Su centro está a unos ${nf(k)} km del centro de España, hacia el ${rumbo(d.r)}.`)},p=>p.id!=='ES'],
silueta:['Silueta',p=>`<svg class="si" viewBox="0 0 300 240" role="img" aria-label="Silueta del país"><path d="${p.s}"/></svg>`],
mapa:['En el mapa',p=>mapaDe(p.id,'ma')],
bandera:['Bandera',p=>`<img alt="Bandera del país" src="data:image/webp;base64,${p.f}">`]};
const NIVEL=[['curio','plato','dinero','gente'],['idioma','tamano','curio','plato','dinero','rio','monte'],['sitio','gente','silueta','letras','rio','monte','lejos'],['silueta','vecinos','sitio','letras','lejos'],['bandera','mapa']];
// orden de pistas de una ronda: sin repetir tipo; con una semilla sale siempre igual
const pistasDe=(id,r=Math.random)=>{const p=X[id],o=[];NIVEL.forEach((n,i)=>{const l=n.filter(k=>!o.includes(k)&&(!PISTA[k][2]||PISTA[k][2](p))&&!(k==='letras'&&o.includes('letras')));const w=i===0&&r()<.45?['curio']:l;o.push(w[Math.floor(r()*w.length)])});
 // al menos una pista con foto en cada ronda
 const hay=k=>FOTOS.F[k]&&FOTOS.F[k][id];if(!o.some(hay)){if(hay('sitio'))o[2]='sitio';else if(hay('plato'))o[0]='plato'}return o};
