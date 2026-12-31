// Perfil del jugador: nombre, personaje y marcas. Vive en este aparato y, si hay cuenta, también en la nube.
const PERFIL=(()=>{const L={get(k,d){try{return JSON.parse(localStorage.getItem('cp-'+k))??d}catch(e){return d}},set(k,v){try{v===null?localStorage.removeItem('cp-'+k):localStorage.setItem('cp-'+k,JSON.stringify(v))}catch(e){}}};
let viejo='';try{viejo=localStorage.getItem('cp-mono')||''}catch(e){}
const S0={partidas:0,ganadas:0,puntos:0},limpia=x=>({nombre:String(x&&x.nombre||'').trim().slice(0,14),mono:BICHO.ok(x&&x.mono),stats:Object.fromEntries(Object.keys(S0).map(k=>[k,Math.max(0,+(x&&x.stats&&x.stats[k])||0)]))});
const nuevo=!L.get('perfil',null);let d=limpia(L.get('perfil',{mono:viejo||BICHO.azar()})),ses=L.get('ses',null),oyen=[],tm=0;if(nuevo)L.set('perfil',d);
const paquete=()=>({v:1,...d,est:L.get('est',null),pintados:L.get('pintados',[]),dia:L.get('dia',null)});
const avisa=()=>oyen.forEach(f=>f());
async function sube(){if(!ses)return true;const llave=ses.llave;try{const r=await NOTAS.llama('cp_perfil_guarda',{p_llave:llave,p_datos:paquete()});if(!ses||ses.llave!==llave)return true;if(r&&r.error==='sesion'){ses=null;L.set('ses',null);avisa();return false}if(r&&r.ok){L.set('sucio',null);return true}}catch(e){}return false}
// cualquier cambio: se guarda aquí al momento y en la nube un poco después
function toca(){L.set('perfil',d);if(ses){L.set('sucio',1);clearTimeout(tm);tm=setTimeout(sube,1200)}}
const pon=x=>{d=limpia({...d,...x});toca();avisa()};
// junta lo de la nube con lo de este aparato sin perder nada: países sumados y la marca más avanzada
function junta(r,mio){r=r&&typeof r==='object'?r:{};const n=limpia(r);d={nombre:mio&&d.nombre||n.nombre||d.nombre,mono:mio||!r.mono?d.mono:n.mono,stats:Object.fromEntries(Object.keys(S0).map(k=>[k,Math.max(d.stats[k],n.stats[k])]))};
 const a=L.get('est',null),b=r.est;if(b&&typeof b==='object'&&(!a||b.ult>a.ult||b.ult===a.ult&&b.puntos>a.puntos))L.set('est',b);
 if(Array.isArray(r.pintados))L.set('pintados',[...new Set([...L.get('pintados',[]),...r.pintados.filter(i=>/^[A-Z]{2}$/.test(i))])]);
 const h=L.get('dia',null),k=r.dia,av=g=>g.dia*100+(g.fin?50:0)+(g.cap!==null?20:0)+g.n;if(k&&k.id&&k.dia&&(!h||av(k)>av(h)))L.set('dia',k);L.set('perfil',d);avisa()}
async function trae(){if(!ses)return;try{const r=await NOTAS.llama('cp_perfil_lee',{p_llave:ses.llave});if(r.error){ses=null;L.set('ses',null);return avisa()}junta(r.datos,!!L.get('sucio',null));toca()}catch(e){}}
const ERR={usuario:'El usuario debe tener de 3 a 20 letras o números, sin espacios.',corta:'La contraseña debe tener al menos 6 caracteres.',existe:'Ese usuario ya está cogido. Prueba con otro.',clave:'El usuario o la contraseña no son correctos.',espera:'Demasiados intentos. Espera unos minutos y prueba otra vez.',datos:'No se ha podido guardar el perfil.'};
async function cuenta(f,u,c){let r;try{r=await NOTAS.llama(f,f==='cp_perfil_crea'?{p_usuario:u,p_clave:c,p_datos:paquete()}:{p_usuario:u,p_clave:c})}catch(e){return'No hay conexión. Prueba otra vez.'}
 if(r.error)return ERR[r.error]||'No se ha podido. Prueba otra vez.';ses={llave:r.llave,usuario:r.usuario};L.set('ses',ses);junta(r.datos,false);toca();return''}
function vacia(){ses=null;clearTimeout(tm);for(const k of['ses','sucio','perfil','est','pintados','dia','rec'])L.set(k,null);d=limpia({mono:BICHO.azar()});L.set('perfil',d);avisa()}
async function sal(){clearTimeout(tm);if(!await sube())return ses?'No hay conexión. Espera un momento para no perder nada.':'';try{await NOTAS.llama('cp_perfil_sal',{p_llave:ses.llave})}catch(e){}vacia();return''}
async function borra(){try{await NOTAS.llama('cp_perfil_borra',{p_llave:ses.llave})}catch(e){return'No hay conexión. Prueba otra vez.'}vacia();return''}
addEventListener('online',()=>L.get('sucio',null)&&sube());document.addEventListener('visibilitychange',()=>{if(document.hidden&&L.get('sucio',null)){clearTimeout(tm);sube()}});
setTimeout(trae,0);
return{get nombre(){return d.nombre},get mono(){return d.mono},get stats(){return d.stats},get usuario(){return ses&&ses.usuario},pon,toca,crea:(u,c)=>cuenta('cp_perfil_crea',u,c),entra:(u,c)=>cuenta('cp_perfil_entra',u,c),sal,borra,
 partida(p,g){d.stats={partidas:d.stats.partidas+1,ganadas:d.stats.ganadas+(g?1:0),puntos:d.stats.puntos+p};toca()},cambia:f=>oyen.push(f),paises:()=>L.get('pintados',[]).length}})();

// Vestidor: escenario con el personaje y armario por pestañas. Un solo nodo que se puede mover de sitio sin perder el estado.
const VESTIDOR=al=>{if(!document.querySelector('#vd-css')){const s=document.createElement('style');s.id='vd-css';s.textContent=`
.vd{display:grid;gap:14px;color:#fff}.vd-es{position:relative;height:330px;border-radius:26px;overflow:hidden;background:radial-gradient(ellipse 34% 11% at 50% 86%,#ffd02e 97%,#0000 100%),radial-gradient(ellipse 34% 11% at 50% 89.500%,#c99700 97%,#0000 100%),radial-gradient(circle at 50% 46%,#4f8bff,#0f3fa6 68%);isolation:isolate}
.vd-es::before{content:"";position:absolute;inset:-60%;z-index:-1;background:repeating-conic-gradient(from 0deg at 50% 48%,#ffffff17 0 12deg,#0000 12deg 24deg);animation:vdg 60s linear infinite}@keyframes vdg{to{transform:rotate(1turn)}}
.vd-pj{position:absolute;left:50%;bottom:9%;height:282px;padding:0;transform:translateX(-50%)}.vd-pj .bi{height:100%;transform-origin:50% 92%;animation:vdr 2.6s ease-in-out infinite;filter:drop-shadow(0 5px 0 #0a1f5540)}@keyframes vdr{50%{transform:scale(1.03,.97)}}.vd-pj.pop .bi{animation:vdp .42s cubic-bezier(.3,1.7,.5,1)}@keyframes vdp{from{transform:scale(.82,1.12)}}
.vd-ac{position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;z-index:1}.vd-ac button{min-height:44px;padding:4px 16px;border-radius:99px;background:#0b1f4d99;color:#fff;font-weight:800}.vd-ac button:disabled{opacity:.35}
.vd-ta{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:5px;border-radius:16px;background:var(--mar2,#0f3fa6)}.vd-ta button{min-height:44px;border-radius:12px;font-weight:800;font-size:16px;color:#fff}.vd-ta [aria-selected=true]{background:#fff;color:#0b1f4d}
.vd-re{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:10px;align-content:start;padding:3px}.vd-re button{position:relative;display:grid;justify-items:center;align-content:start;height:122px;padding:4px 4px 6px;border-radius:16px;background:#fff;color:#0b1f4d;font-weight:700;font-size:14px;line-height:1.1;overflow:hidden}.vd-re .bi{height:104px;margin:-16px -20px -5px}.vd-re [aria-pressed=true]{background:#ffd02e;box-shadow:0 0 0 3px #1650c8,0 0 0 6px #ffd02e}
.vd-re.co{grid-template-columns:repeat(auto-fill,minmax(64px,1fr))}.vd-re.co button{height:64px;border-radius:50%;width:64px;justify-self:center;background:var(--f);border:4px solid #0a0709}.vd-re.co [aria-pressed=true]{background:var(--f)}
@media(max-width:400px){.vd-ta button{font-size:14px}}`;document.head.append(s)}
 const T=[['Animal',BICHO.AN],['Color',null],['Cabeza',BICHO.CA],['Cara',BICHO.CR],['Baile',BICHO.BA]],el=document.createElement('section');el.className='vd';let t=0,pas=[],baila=0;
 el.innerHTML=`<div class="vd-es"><div class="vd-ac"><button type="button" data-v="des" disabled>Deshacer</button><button type="button" data-v="azar">Al azar</button></div><button type="button" class="vd-pj" aria-label="Tu personaje: tócalo y baila"></button></div><div class="vd-ta" role="tablist" aria-label="Armario">${T.map(([n],i)=>`<button type="button" role="tab" data-t="${i}" aria-selected="${!i}">${n}</button>`).join('')}</div><div class="vd-re"></div>`;
 const pj=el.querySelector('.vd-pj'),re=el.querySelector('.vd-re'),des=el.querySelector('[data-v=des]'),p=()=>BICHO.lee(PERFIL.mono);
 const figura=pop=>{clearTimeout(baila);pj.innerHTML=BICHO.pinta(PERFIL.mono);pj.classList.remove('pop');if(pop){void pj.offsetWidth;pj.classList.add('pop');setTimeout(()=>pj.classList.remove('pop'),450)}des.disabled=!pas.length};
 const danza=()=>{const b=pj.querySelector('.bi');if(!b)return;const c='ba-'+p()[4];b.classList.remove(c);void b.offsetWidth;b.classList.add(c);clearTimeout(baila);baila=setTimeout(()=>b.classList.remove(c),2600)};
 const armario=()=>{const m=p();re.className='vd-re'+(t===1?' co':'');re.innerHTML=(t===1?BICHO.COL.map((f,i)=>[i,'Color '+(i+1),f]):Object.entries(T[t][1]).map(([k,v])=>[k,v.n])).map(([k,n,f])=>{if(f)return`<button type="button" data-k="${k}" aria-pressed="${k===+m[1]}" aria-label="${n}" style="--f:${f}"></button>`;const q=m.slice();q[t]=k;if(t<4)for(const o of t===0?[2,3]:t===2?[3]:[2])q[o]='nada';return`<button type="button" data-k="${k}" aria-pressed="${k===m[t]}">${BICHO.pinta(q.join('.'),t===4?'ba-'+k:'')}${n}</button>`}).join('')};
 const usa=(m,q)=>{if(q!==1)pas.push(PERFIL.mono);if(pas.length>40)pas.shift();al&&al(m);PERFIL.pon({mono:m});figura(true)};
 el.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;if(b===pj){FIESTA.son('hey');return danza()}
  if(b.dataset.t){t=+b.dataset.t;el.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-selected',x===b));FIESTA.son('toca');return armario()}
  if(b.dataset.v==='azar'){usa(BICHO.azar());FIESTA.son('azar');return armario()}
  if(b.dataset.v==='des'){if(pas.length)usa(pas.pop(),1);FIESTA.son('nolisto');return armario()}
  if(b.dataset.k!==undefined){const m=p();if(String(m[t])===b.dataset.k)return t===4&&danza();m[t]=b.dataset.k;usa(m.join('.'));FIESTA.son('responde');re.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(t===4)danza()}});
 const pinta=()=>{figura();armario()};pinta();return{el,pinta}};
