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
// ---- pistas
const veces=k=>{const r=k/505992;return r>=1.15?`Su superficie es ${nf(r>=10?Math.round(r):r)} veces la de España`:r>.87?'Es casi igual de grande que España':r>.1?`En España cabrían ${nf(1/r)} como este`:`Es pequeño: ${nf(k)} km²`};
const PISTA=[['Curiosidad',p=>`<p class="t">${p.x}</p>`],
['Datos',p=>`<ul><li>${p.v?`Tiene frontera terrestre con ${p.v} ${p.v>1?'países':'país'} de la ONU${p.id==='FR'||p.id==='NL'?', solo en Europa':''}`:'No tiene fronteras terrestres con otros países de la ONU'}</li><li>${p.l?'No tiene salida al océano':'Tiene costa'}</li><li>${veces(p.k)}</li><li>Está en el hemisferio ${p.g[1]>=0?'norte':'sur'}</li></ul>`],
['Silueta',p=>`<svg class="si" viewBox="0 0 300 240" role="img" aria-label="Silueta del país"><path d="${p.s}"/></svg>`],
['En el mapa',p=>mapaDe(p.id,'ma')],['Bandera',p=>`<img alt="Bandera del país" src="data:image/webp;base64,${p.f}">`]];
