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
.vd{display:grid;gap:14px;color:#fff}.vd-es{position:relative;border-radius:26px;overflow:hidden;background:radial-gradient(ellipse 34% 11% at 50% 86%,#ffd02e 97%,#0000 100%),radial-gradient(ellipse 34% 11% at 50% 89.500%,#c99700 97%,#0000 100%),radial-gradient(circle at 50% 46%,#4f8bff,#0f3fa6 68%);isolation:isolate}
.vd-es::before{content:"";position:absolute;inset:-60%;z-index:-1;background:repeating-conic-gradient(from 0deg at 50% 48%,#ffffff17 0 12deg,#0000 12deg 24deg);animation:vdg 60s linear infinite}@keyframes vdg{to{transform:rotate(1turn)}}
.vd-pj{position:absolute;left:50%;bottom:9%;height:88%;padding:0;transform:translateX(-50%)}.vd-pj .bi{height:100%;transform-origin:50% 92%;animation:vdr 2.6s ease-in-out infinite;filter:drop-shadow(0 5px 0 #0a1f5540)}@keyframes vdr{50%{transform:scale(1.03,.97)}}.vd-pj.pop .bi{animation:vdp .42s cubic-bezier(.3,1.7,.5,1)}@keyframes vdp{from{transform:scale(.82,1.12)}}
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

// Pantalla única para crear o cambiar el personaje: se abre igual desde el menú, al entrar en una sala y dentro de ella.
// o={titulo, boton, saltar:'texto' (opcional), enlace:['texto',fn] (opcional), listo:fn, cancela:fn}
const CREADOR=(()=>{let d,v,o={};const q=s=>d.querySelector(s);
function monta(){const s=document.createElement('style');s.textContent=`html:has(dialog.cr[open]){overflow:hidden}dialog.cr{width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:14px 16px max(16px,env(safe-area-inset-bottom));border:0;border-radius:0;background:var(--mar,#1650c8);color:#fff;overflow:hidden}dialog.cr[open]{display:flex;flex-direction:column;gap:12px}
.cr-h{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}dialog.cr h2{margin:0;outline:0;font-size:clamp(28px,8vw,42px);font-weight:900;line-height:1;letter-spacing:-.02em}.cr-h button{min-height:44px;font-weight:800;font-size:17px;text-decoration:underline;white-space:nowrap}
.cr-n{display:grid;gap:4px;font-weight:700}.cr-n input{width:100%;height:52px;border:0;border-radius:14px;background:#fff;color:#0b1f4d;padding:0 16px;font-size:21px;font-weight:800}.cr-n input::placeholder{color:#51608a;font-weight:600}.cr-n span:empty{display:none}.cr-n span{color:#ffd02e}
.cr .vd{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px}.cr .vd-es{flex:0 0 clamp(150px,34vh,340px)}.cr .vd-ta{flex:none}.cr .vd-re{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:7px 7px 14px;margin:0 -4px}dialog.cr .b{flex:none;margin:0}.cr-e{align-self:center;min-height:44px;margin:-6px 0;font-weight:800;text-decoration:underline}
@media(max-height:700px) and (max-width:899px){dialog.cr[open]{gap:8px}dialog.cr h2{font-size:27px}.cr .vd{gap:7px}.cr .vd-es{flex-basis:max(110px,25vh)}.cr-n input{height:46px}dialog.cr{padding-top:8px;padding-bottom:10px}}
@media(min-width:900px){dialog.cr{padding:28px max(28px,calc(50vw - 540px))}.cr .vd{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);grid-template-rows:auto minmax(0,1fr);gap:14px 28px}.cr .vd-es{grid-row:1/3}.cr-n input{font-size:24px}dialog.cr .b{width:min(100%,420px);align-self:center}}`;document.head.append(s);
 d=document.createElement('dialog');d.className='cr';d.setAttribute('aria-labelledby','cr-t');d.innerHTML='<div class="cr-h"><h2 id="cr-t"></h2><button type="button" data-x></button></div><label class="cr-n">Tu nombre<input maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Escribe tu nombre"><span role="alert"></span></label><button type="button" class="b"></button><button type="button" class="cr-e"></button>';
 v=VESTIDOR();q('.cr-n').after(v.el);document.body.append(d);const i=q('input');
 i.oninput=()=>{q('.cr-n span').textContent='';if(i.value.trim())PERFIL.pon({nombre:i.value})};i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();i.blur()}};
 q('.b').onclick=()=>{if(!i.value.trim()){q('.cr-n span').textContent='Falta tu nombre: es el que verán los demás.';FIESTA.son('fallo');return i.focus()}PERFIL.pon({nombre:i.value});FIESTA.son('listo');fin('listo')};
 q('[data-x]').onclick=()=>fin('cancela');q('.cr-e').onclick=()=>{const f=o.enlace[1];d.close();f()};
 d.addEventListener('cancel',e=>{e.preventDefault();fin(o.saltar||!PERFIL.nombre?'cancela':'listo')})}
const fin=k=>{d.close();const f=o[k];f&&f()};
return{abre(x){if(!d)monta();o=x||{};q('h2').textContent=o.titulo||'Tu personaje';q('.b').textContent=o.boton||'Listo';const s=q('[data-x]'),e=q('.cr-e');s.hidden=!o.saltar;s.textContent=o.saltar||'';e.hidden=!o.enlace;e.textContent=o.enlace?o.enlace[0]:'';q('input').value=PERFIL.nombre;q('.cr-n span').textContent='';v.pinta();if(!d.open)d.showModal();q('h2').tabIndex=-1;q('h2').focus({preventScroll:true})},cierra(){if(d&&d.open)d.close()},get abierto(){return!!d&&d.open}}})();
