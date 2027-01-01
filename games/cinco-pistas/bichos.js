// Personajes. Se guardan como texto: 'animal.color.cabeza.cara.baile.cuello'
// Dibujo a rotulador: tinta negra gorda y el color plano que se sale de la línea.
// Los accesorios están en accesorios.js.
const BICHO=(()=>{
// null: color retirado. Se deja el hueco para no cambiarle el color a quien ya tenía personaje.
const COL=['#ff0a86','#ffe600','#ff7a1a','#35d66f','#4fb8ff','#a77bff','#ffffff','#ff4a3d','#d9a066','#a9b4c4','#7df0d0',null,'#c6f02c'],T='#0a0709';
// cuerpos blandos: s sentado con las patas a un lado, b sentado de frente, p de pie
// Los brazos (BR) van aparte. De pie quedan por detrás del cuerpo, para que no se crucen las líneas; sentados, delante.
// Un animal con cuerpo propio lo pone en q; con sb no lleva brazos (tiene alas o aletas).
const CU={
s:`<path d="M82 116C74 136 66 152 65 172C50 172 28 180 24 191C22 203 44 206 62 201C56 208 48 216 54 224C64 232 92 224 108 211C126 203 138 192 142 176C144 158 136 134 124 116Z"/><path class="l" d="M65 172C74 170 82 170 87 174M62 201C72 199 80 195 88 189"/>`,
b:`<path d="M74 118C60 136 52 160 54 178C40 184 34 200 42 210C54 220 72 214 80 204C92 208 110 208 122 204C130 214 148 220 160 210C168 198 160 184 146 178C148 160 142 136 128 118Z"/><path class="l" d="M54 178C62 178 74 186 80 204M146 178C138 178 126 186 122 204"/>`,
p:`<path d="M80 116C70 134 64 158 68 180L62 212C62 224 88 224 90 214L94 194H110L114 214C118 224 142 222 140 210L134 180C138 158 134 134 124 116Z"/>`};
const ATRAS={ // brazo que asoma por detrás del cuerpo
s:`<path d="M90 118C70 126 48 144 45 163C48 175 65 173 78 160Z"/>`};
const BR={
s:`<path class="l" d="M105 136C100 156 104 175 116 182C126 186 135 183 141 176"/>`,
b:`<path class="l" d="M80 133C71 147 69 165 78 170C87 171 91 160 92 147M122 133C131 147 133 165 124 170C115 171 111 160 110 147"/>`,
p:`<path d="M86 118C62 132 40 156 45 174C54 185 74 176 86 158Z"/><path d="M118 118C142 132 164 156 159 174C150 185 130 176 118 158Z"/>`};
const ojo=(x,y,r=7)=>`<ellipse class="t" cx="${x}" cy="${y}" rx="${r}" ry="${r*1.2}"/>`,brillo=(x,y,r=2.6)=>`<circle class="w n" cx="${x}" cy="${y}" r="${r}"/>`;
// ojo caído: párpado recto que se alarga hacia fuera (d=-1 izquierda, 1 derecha)
const sue=(x,y,w=15,d=1)=>`<path class="t" d="M${x-w} ${y}C${x-w-1} ${y+w*1.15} ${x+w+1} ${y+w*1.15} ${x+w} ${y}Z"/><path class="l" d="${d<0?`M${x-w-9} ${y+5}Q${x-w+2} ${y-7} ${x+w+3} ${y+2}`:`M${x-w-3} ${y+2}Q${x+w-2} ${y-7} ${x+w+9} ${y+5}`}"/>`,par=(x,y,s,w=15)=>sue(x-s,y,w,-1)+sue(x+s,y,w,1);
// ojos dormidos para caras estrechas: media luna sin ceja, que no toca el borde
const luna=(x,y,s,w=9)=>[x-s,x+s].map(c=>`<path class="t" d="M${c-w} ${y}H${c+w}C${c+w} ${y+w*1.5} ${c-w} ${y+w*1.5} ${c-w} ${y}Z"/>`).join('');
const nube=ACCESORIOS.nube;
// r giro de la cabeza, h ancla del sombrero [x,y,escala], o ojos [x,y,separación], m boca [x,y], iz mira a la izquierda
// u orejas para los auriculares: de frente [centro,mitad del ancho,y], de perfil [x,y]
const AN={
gato:{n:'Gato',c:'s',r:5,h:[99,40,1],u:[101,57,84],o:[100,74,27],m:[98,96],d:`<path class="l" d="M138 194C166 204 182 182 170 164C162 154 150 162 158 170"/>`,
 k:`<path d="M42 82C40 60 46 28 52 8C55 2 60 5 64 12L84 42Q98 38 112 42L142 14C148 8 153 12 153 21C156 44 160 64 159 86C154 112 126 118 98 118C66 118 44 108 42 82Z"/><path class="t" d="M56 42L58 24L72 43ZM130 42L145 28L145 48Z"/>${par(100,72,28)}<path class="t n" d="M93 90h12l-6 7z"/><path class="l f" d="M44 92L14 82M45 101L12 106M156 92L188 78M156 101L190 104"/>`},
perro:{n:'Perro',c:'b',r:-3,h:[90,36,1],u:[54,74],o:[104,64,20],m:[132,96],d:`<path d="M58 176L30 158C22 158 22 168 30 174L54 192Z"/>`,
 k:`<path d="M54 62C60 32 96 20 122 36C134 44 140 54 144 64L168 58C186 58 188 80 178 92C166 106 148 106 140 108C124 122 84 124 64 112C48 100 48 80 54 62Z"/><ellipse class="t" cx="177" cy="63" rx="12" ry="10"/>${ojo(98,66,8)}${ojo(134,60,7)}<path class="l" d="M108 90Q136 102 170 90"/><path class="t" d="M120 96Q124 116 140 111Q148 106 145 97Z"/><path d="M64 42C40 46 24 76 28 102C32 118 54 116 62 102C72 84 72 62 74 50"/>`},
rata:{n:'Rata',c:'p',r:-4,h:[116,38,.8],u:[140,86],iz:1,o:[96,74,19],m:[66,106],d:`<path class="l" d="M138 196C168 208 194 192 186 168C180 154 166 160 172 170"/>`,
 k:`<circle cx="88" cy="34" r="25"/><circle cx="146" cy="46" r="24"/><path class="t n" d="M76 34q11-15 23 0q-10 14-23 0zM136 46q10-14 22 1q-11 12-22-1z"/><path d="M28 92C50 80 64 46 104 46C140 46 160 68 158 94C152 118 120 121 92 117C66 114 40 110 28 103C22 99 22 95 28 92Z"/><circle class="t" cx="27" cy="95" r="9"/>${ojo(78,76,6)}${ojo(116,72,6)}<path class="l" d="M50 108Q64 110 76 101M54 88L36 70M58 98L20 74"/><path class="w" d="M55 109l1 12 10 0 1-12z"/>`},
zorro:{n:'Zorro',c:'s',r:4,h:[100,42,.95],u:[100,62,70],o:[100,70,25],m:[100,112],d:`<path d="M134 194C168 210 200 182 188 148C184 134 172 136 166 148C162 166 150 174 138 176Z"/><path class="t" d="M188 148C184 134 172 136 166 148L164 154L172 151L177 160L190 158Z"/>`,
 k:`<path d="M38 74L40 14C42 6 50 8 54 16L78 42Q100 36 122 42L148 14C154 8 160 12 160 20L162 74C170 80 176 90 168 92C146 98 126 124 100 126C74 124 54 98 32 92C26 88 30 80 38 74Z"/><path class="t" d="M40 14C42 6 50 8 54 16L64 28L39 40ZM160 20C160 12 154 8 148 14L136 27L161 40Z"/><path class="w" d="M36 90C56 86 78 90 92 106Q100 102 108 106C122 90 144 86 164 90C146 98 126 124 100 126C74 124 54 98 36 90Z"/>${par(100,70,27,13)}<ellipse class="t" cx="100" cy="109" rx="10" ry="8"/>`},
mapache:{n:'Mapache',c:'b',r:-4,h:[100,40,1],u:[100,60,80],o:[100,78,26],m:[100,106],d:`<path d="M142 194C176 202 196 176 190 148C186 134 168 136 166 152C164 168 152 174 142 176Z"/><path class="g" d="M165 158L190 164M158 172L180 187"/>`,
 k:`<path d="M42 52C34 22 56 14 72 34L78 41Q100 36 122 41L128 34C144 14 166 22 158 52C172 74 166 102 142 114C120 122 80 122 58 114C34 102 28 74 42 52Z"/><path class="t" d="M48 44C45 28 57 26 67 40ZM152 44C155 28 143 26 133 40ZM94 70C82 54 52 62 34 84C40 102 58 104 74 98C90 92 96 82 94 70ZM106 70C118 54 148 62 166 84C160 102 142 104 126 98C110 92 104 82 106 70Z"/><circle class="w n" cx="72" cy="80" r="10"/><circle class="w n" cx="128" cy="80" r="10"/>${ojo(74,82,5)}${ojo(126,82,5)}<ellipse class="t" cx="100" cy="97" rx="9" ry="7"/><path class="l" d="M88 109Q100 117 112 108"/>`},
cerdo:{n:'Cerdo',c:'b',r:3,h:[100,36,1],u:[100,56,80],o:[100,68,31],m:[100,112],d:`<path class="l" d="M146 188C158 192 169 187 170 176C170 163 153 163 154 176C156 188 176 190 190 176"/>`,
 k:`<path d="M48 56C52 34 76 32 100 32C126 32 150 36 152 58C170 80 164 106 140 116C116 123 82 123 60 116C36 104 32 76 48 56Z"/><path d="M48 62C32 50 30 30 40 20C56 22 74 30 80 44ZM152 62C170 52 172 32 160 22C146 22 126 30 120 44Z"/>${par(100,70,34,11)}<path d="M74 92C74 74 126 74 126 92C126 112 74 112 74 92Z"/><ellipse class="t" cx="90" cy="92" rx="5" ry="8"/><ellipse class="t" cx="111" cy="92" rx="5" ry="8"/>`},
vaca:{n:'Vaca',c:'p',r:-3,h:[100,36,.8],u:[100,50,78],o:[100,64,24],m:[100,112],d:`<path class="l" d="M136 178C160 174 168 192 162 208"/><ellipse class="t" cx="163" cy="212" rx="7" ry="10"/>`,
 k:`<path class="w" d="M66 42C46 40 40 20 50 8C56 24 70 26 82 32ZM134 42C154 40 160 20 150 8C144 24 130 26 118 32Z"/><path d="M58 60C38 44 18 50 16 64C22 80 46 82 62 74ZM142 60C162 44 182 50 184 64C178 80 154 82 138 74Z"/><path d="M60 48C70 26 130 26 140 48C146 66 144 80 150 92C154 118 126 125 100 125C74 125 46 118 50 92C56 80 54 66 60 48Z"/><path class="t" d="M106 32C130 30 140 42 142 58C144 76 134 84 118 78C100 68 97 46 106 32Z"/>${[77,123].map(x=>`<path class="w" d="M${x-14} 59h28C${x+14} 79 ${x-14} 79 ${x-14} 59Z"/><circle class="t n" cx="${x}" cy="65" r="5"/>`).join('')}<path class="w" d="M50 100C52 82 148 82 150 100C152 120 124 125 100 125C76 125 48 120 50 100Z"/><ellipse class="t" cx="80" cy="100" rx="6" ry="7"/><ellipse class="t" cx="120" cy="100" rx="6" ry="7"/>`},
cabra:{n:'Cabra',c:'p',r:4,h:[100,38,.72],u:[100,37,78],o:[100,66,21],m:[100,106],d:`<path d="M134 184L156 168C166 166 168 176 160 182L142 198Z"/>`,
 k:`<path class="w" d="M80 40C70 20 50 6 30 14C42 20 54 34 64 54ZM120 40C130 20 150 6 170 14C158 20 146 34 136 54Z"/><path d="M64 60C42 52 22 62 18 78C32 88 54 82 68 74ZM136 60C158 52 178 62 182 78C168 88 146 82 132 74Z"/><path d="M88 112L92 146C96 154 102 152 108 142L114 112Z"/><path d="M66 44C76 30 124 30 134 44C142 62 134 82 128 100C124 116 114 123 100 123C86 123 76 116 72 100C66 82 58 62 66 44Z"/>${luna(100,62,17)}<path class="l" d="M91 98q4 6 9 6t9-6M100 104v6M88 113q12 6 24-1"/>`},
conejo:{n:'Conejo',c:'s',r:-4,h:[98,50,.9],u:[99,55,84],o:[98,80,26],m:[98,102],d:`<circle cx="148" cy="190" r="15"/>`,
 k:`<path d="M64 60C48 36 42-14 60-18C80-18 88 26 88 54ZM110 54C112 24 126 4 146 4C168 8 184 32 176 44C166 50 152 34 144 38C136 46 134 58 130 66Z"/><path class="t" d="M62-2C64 16 68 32 74 44C66 34 58 14 62-2Z"/><path d="M44 84C44 56 72 46 98 46C126 46 154 58 154 86C154 114 126 122 98 122C68 122 44 112 44 84Z"/>${par(98,80,27,13)}<path class="t n" d="M90 92h16l-8 8z"/><path class="w" d="M92 108v11h12v-11z"/><path class="g" d="M98 98v5M83 101q7 9 15 3q8 6 15-3"/>`},
rana:{n:'Rana',c:'b',r:3,h:[100,40,.8],u:[100,62,82],o:[100,46,37],m:[100,104],d:'',
 k:`<path d="M42 68C28 32 72 12 84 44Q100 40 116 44C128 12 172 32 158 68C178 84 172 112 144 118C118 123 82 123 56 118C28 112 22 84 42 68Z"/><circle class="w" cx="62" cy="46" r="17"/><circle class="w" cx="138" cy="46" r="17"/><path class="t" d="M45 45H79C79 66 45 66 45 45ZM121 45H155C155 66 121 66 121 45Z"/><path class="l" d="M38 88Q100 124 164 86M94 74l1 3M107 74l1 3"/>`},
oso:{n:'Oso',c:'b',r:-3,h:[100,34,1],u:[100,64,78],o:[100,68,28],m:[100,108],d:'',
 k:`<circle cx="52" cy="38" r="22"/><circle cx="148" cy="38" r="22"/><path class="t n" d="M42 38q10-12 20-3q-8 13-20 3zM158 38q-10-12-20-3q8 13 20 3z"/><path d="M36 78C36 44 68 32 100 32C132 32 164 44 164 78C164 112 132 122 100 122C68 122 36 112 36 78Z"/>${par(100,66,30,12)}<path class="w" d="M74 96C74 78 126 78 126 96C126 117 74 117 74 96Z"/><ellipse class="t" cx="100" cy="88" rx="10" ry="7"/><path class="g" d="M100 95v7M90 103q10 6 20-1"/>`},
pato:{n:'Pato',c:'b',r:-3,h:[90,30,.95],u:[56,76],o:[98,60,19],m:[150,98],sb:1,d:`<path d="M56 190C42 190 28 180 20 164C34 164 48 166 58 172Z"/>`,
 q:`<path d="M76 112C52 130 42 160 48 184C54 206 78 214 104 214C132 214 154 204 157 180C160 154 148 130 124 112Z"/>`,x:`<ellipse cx="92" cy="211" rx="17" ry="12" transform="rotate(8 92 211)"/><ellipse cx="141" cy="204" rx="16" ry="12" transform="rotate(-22 141 204)"/><path class="l" d="M66 148C58 162 59 176 69 178C78 178 82 168 80 157"/>`,
 k:`<path class="l" d="M88 28C84 14 74 6 62 10M94 28C96 14 92 2 84-2"/><path d="M42 76C40 44 64 26 92 26C122 26 142 46 142 76C142 108 120 122 92 122C64 122 44 108 42 76Z"/>${ojo(80,62,8)}${ojo(114,57,7)}<path d="M130 98C144 104 162 104 176 98C174 114 150 118 130 110Z"/><path d="M118 82C124 70 140 76 154 72C168 66 184 62 194 68C202 78 192 92 176 97C158 103 134 104 122 98C116 94 115 88 118 82Z"/><path class="t n" d="M140 82a4 3 0 1 0 .1 0z"/>`},
panda:{n:'Panda',c:'b',r:4,h:[100,34,1],u:[100,64,78],o:[100,72,28],m:[100,106],d:'',
 k:`<circle class="t" cx="50" cy="38" r="22"/><circle class="t" cx="150" cy="38" r="22"/><path d="M36 78C36 44 68 32 100 32C132 32 164 44 164 78C164 112 132 122 100 122C68 122 36 112 36 78Z"/><path class="t" d="M88 62C78 50 54 62 48 80C48 98 66 98 78 90C90 82 94 72 88 62ZM112 62C122 50 146 62 152 80C152 98 134 98 122 90C110 82 106 72 112 62Z"/><circle class="w n" cx="71" cy="75" r="10"/><circle class="w n" cx="129" cy="75" r="10"/>${ojo(73,77,5)}${ojo(127,77,5)}<ellipse class="t" cx="100" cy="94" rx="9" ry="6"/><path class="l" d="M89 104q6 6 11 0q6 6 11-1"/>`},
koala:{n:'Koala',c:'b',r:-4,h:[100,36,1],u:[100,57,88],o:[100,72,30],m:[100,112],d:'',
 k:`<path d="${nube(38,56,27,28,9,1.2)}"/><path d="${nube(162,56,27,28,9,1.2)}"/><path class="t n" d="M26 56q12-14 24 0q-10 16-24 0zM174 56q-12-14-24 0q10 16 24 0z"/><path d="M44 78C44 46 70 34 100 34C130 34 156 46 156 78C156 110 130 122 100 122C70 122 44 110 44 78Z"/>${ojo(70,76,6)}${ojo(130,76,6)}<path class="t" d="M88 80C88 62 112 62 112 80C114 104 86 104 88 80Z"/><path class="l" d="M88 110q12 7 24-1"/>`},
pinguino:{n:'Pingüino',c:'b',sb:1,r:-8,h:[100,30,.93],u:[100,61,80],o:[100,80,33],m:[100,105],d:'',x:`<path class="t" d="M80 124C60 136 44 160 48 180C60 182 72 168 78 152ZM124 124C146 134 162 156 158 176C146 180 132 166 127 150Z"/>`,
 k:`<path d="M39 76C39 44 64 26 100 26C136 26 161 44 161 76C161 107 134 122 100 122C66 122 39 107 39 76Z"/><path class="t" d="M44 58C52 38 72 26 100 26C128 26 148 38 156 58C134 54 116 66 109 88H91C84 66 66 54 44 58Z"/>${ojo(67,82,7.5)}${ojo(133,82,7.5)}<ellipse cx="100" cy="91" rx="14" ry="8"/>`},
leon:{n:'León',c:'s',r:-3,h:[100,22,.95],u:[100,50,78],o:[100,72,24],m:[100,106],d:`<path class="l" d="M140 194C168 200 178 180 172 162"/><path class="t" d="M164 164C160 150 168 144 176 140C184 148 186 158 178 166Z"/>`,
 k:`<path class="t" style="fill:var(--k)" d="${nube(100,72,66,58,13,1.28)}"/><circle cx="58" cy="38" r="13"/><circle cx="142" cy="38" r="13"/><path d="M50 74C50 48 74 38 100 38C126 38 150 48 150 74C150 104 126 116 100 116C74 116 50 104 50 74Z"/>${par(100,68,24,11)}<path class="t" d="M90 86h20l-10 10z"/><path class="l" d="M100 96v5M84 101q8 8 16 1q8 7 16-1"/>`},
ciervo:{n:'Ciervo',c:'s',r:4,h:[100,42,.74],u:[100,53,78],o:[100,72,22],m:[100,102],d:`<circle cx="146" cy="188" r="11"/>`,
 k:`${['','stroke:var(--f);stroke-width:8'].map(e=>`<path class="l" style="${e||'stroke-width:22'}" d="M76 46C64 30 60 12 64-10M64 16C52 14 44 6 42-6M124 46C136 30 140 12 136-10M136 16C148 14 156 6 158-6"/>`).join('')}<path d="M52 66C34 50 14 54 8 68C18 86 40 88 56 80ZM148 66C166 50 186 54 192 68C182 86 160 88 144 80Z"/><path d="M44 66C50 44 76 38 100 38C124 38 150 44 156 66C160 86 142 96 130 110C120 121 110 124 100 124C90 124 80 121 70 110C58 96 40 86 44 66Z"/>${par(100,70,22,11)}<ellipse class="t" cx="100" cy="112" rx="14" ry="10"/>`},
oveja:{n:'Oveja',c:'b',r:-4,h:[100,26,.9],u:[100,37,88],o:[100,79,20],m:[100,106],d:`<path d="${nube(156,182,14,13,7)}"/>`,
 k:`<path d="${nube(100,62,54,38,11,1.25)}"/><path class="t" style="fill:var(--k)" d="M60 72C40 64 22 74 20 88C32 98 52 94 64 86ZM140 72C160 64 178 74 180 88C168 98 148 94 136 86Z"/><path class="w" d="M66 68C74 56 126 56 134 68C140 88 128 121 100 121C72 121 60 88 66 68Z"/>${luna(100,78,16,8)}<path class="l" d="M92 98l8 6 8-6M100 104v5"/>`},
ajolote:{n:'Ajolote',c:'s',r:4,h:[100,44,.95],u:[100,67,84],o:[100,80,30],m:[100,100],d:`<path d="M134 186C158 196 184 186 194 166C176 166 156 162 140 166Z"/>`,
 k:`<path d="M40 70C22 62 10 46 8 32C22 32 40 42 50 56ZM34 86C14 88 0 80-6 68C8 62 28 66 40 74ZM40 102C24 112 8 112 0 104C8 94 26 88 40 90ZM160 70C178 62 190 46 192 32C178 32 160 42 150 56ZM166 86C186 88 200 80 206 68C192 62 172 66 160 74ZM160 102C176 112 192 112 200 104C192 94 174 88 160 90Z"/><path d="M32 84C32 54 64 42 100 42C136 42 168 54 168 84C168 112 136 121 100 121C64 121 32 112 32 84Z"/>${ojo(70,79,8)}${ojo(130,79,8)}<path class="l" d="M82 94Q100 108 118 93"/>`},
capibara:{n:'Capibara',c:'b',r:-2,h:[84,40,.85],u:[56,80],o:[96,66,24],m:[150,104],d:'',
 k:`<circle cx="60" cy="38" r="13"/><circle cx="108" cy="34" r="12"/><path d="M42 82C40 54 58 40 90 40C122 38 138 48 160 52C182 56 186 78 182 98C176 118 146 119 120 120C84 124 46 120 42 82Z"/><path class="t" d="M158 58C174 56 184 66 180 76C168 78 158 70 158 58Z"/>${sue(82,68,12,-1)}${sue(128,62,10,1)}<path class="l" d="M170 78C168 90 160 98 146 98"/>`},
murcielago:{n:'Murciélago',c:'p',r:4,h:[100,44,.85],u:[100,56,84],o:[100,76,25],m:[100,104],d:`<path class="t" style="fill:var(--k)" d="M78 134C52 116 24 120 4 142C20 144 24 154 24 166C36 158 46 162 50 174C58 164 68 166 76 172ZM126 134C152 116 180 120 200 142C184 144 180 154 180 166C168 158 158 162 154 174C146 164 136 166 128 172Z"/>`,
 k:`<path d="M44 82C38 54 32 24 36 2C40-6 48-4 54 4L80 46Q100 42 120 46L146 4C152-4 160-6 164 2C168 24 162 54 156 82C154 110 128 121 100 121C72 121 46 110 44 82Z"/><path class="t" d="M46 18L68 46L50 56ZM154 18L132 46L150 56Z"/>${par(100,76,27,13)}<path class="t n" d="M94 92h12l-6 6z"/><path class="w" d="M83 103l5 13 6-12zM117 103l-5 13-6-12z"/><path class="l" d="M78 102Q100 108 122 102"/>`},
tiburon:{n:'Tiburón',c:'b',r:-3,h:[132,38,.72],u:[62,62],o:[130,66,17],m:[132,104],sb:1,d:`<path d="M72 126C48 140 34 158 31 178C44 184 62 178 74 164Z"/><path d="M130 126C154 140 167 156 170 174C158 181 140 176 128 164Z"/><path d="M138 200C158 200 169 192 175 177C180 163 190 155 205 151C201 165 201 174 206 184C212 195 212 207 207 218C193 209 180 209 158 213Z"/>`,
 q:`<path d="M72 112C55 132 49 160 51 184C48 200 50 217 63 219C75 221 81 213 85 206H117C121 213 127 221 139 219C152 217 154 200 151 184C153 160 147 132 130 112Z"/><path class="w n" d="M80 116C67 138 62 166 64 188C61 200 62 208 67 208C74 208 76 196 86 195H116C126 196 128 208 135 208C140 208 141 200 138 188C140 166 135 138 122 116Z"/>`,
 k:`<path d="M58 46C58 24 48 4 32-10C66-8 98 10 112 38Z"/><path d="M28 86C32 56 66 36 104 36C144 38 178 54 202 80C198 88 186 92 172 94C164 112 134 122 100 122C60 122 32 112 28 86Z"/><path class="w" d="M30 94C72 106 128 106 172 94C164 112 134 122 100 122C64 122 38 112 30 94Z"/>${ojo(113,66,7)}${ojo(147,65,6)}<path class="t" d="M98 100C122 104 148 102 170 94C162 110 142 116 124 115C110 114 100 109 98 100Z"/><path class="w n" d="M106 102l6 8 6-7ZM121 103l6 8 6-8ZM136 102l6 8 6-9ZM150 100l5 7 5-9Z"/><path class="g" d="M50 72q6 8 1 18M64 72q6 8 1 20M78 72q6 8 1 20"/>`}};

// cómo celebra al ganar: el nombre de la clase es 'ba-' + clave
const BA={salto:{n:'Saltos'},voltereta:{n:'Voltereta'},vals:{n:'Vals'},meneo:{n:'Meneo'},paseo:{n:'Paseíllo'},peonza:{n:'Peonza'}};
const {cabeza:CA,cara:CR,cuello:CO}=ACCESORIOS;

// ---- leer y escribir el texto de un personaje
const ORDEN=['animal','color','cabeza','cara','baile','cuello'];
// Antes lo del cuello se guardaba en la casilla de la cara, y aún antes todo en una
const VIEJOS={gafas:['cara','gafas'],bufanda:['cuello','bufanda'],gorro:['cabeza','lana']};
function lee(s){
  let[a,k,x,y,z,q]=String(s||'').split('.');
  if(VIEJOS[x]&&!CA[x]){const[sitio,v]=VIEJOS[x];x='nada';if(sitio==='cabeza')x=v;else if(sitio==='cara')y=v;else q=v}
  if(y==='flotando')y='bufanda';
  if(!CR[y]&&CO[y]){q=q||y;y='nada'}
  return[AN[a]?a:'gato',COL[+k]?+k:0,CA[x]?x:'nada',CR[y]?y:'nada',BA[z]?z:'salto',CO[q]?q:'nada'];
}
const ok=s=>lee(s).join('.');
const uno=l=>l[Math.floor(Math.random()*l.length)],quiza=(o,p)=>Math.random()<p?uno(Object.keys(o).slice(1)):'nada';
const azar=()=>[uno(Object.keys(AN)),uno(Object.keys(COL).filter(i=>COL[i])),quiza(CA,.85),quiza(CR,.5),uno(Object.keys(BA)),quiza(CO,.45)].join('.');

// ---- color
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const oscuro=h=>'#'+rgb(h).map(v=>Math.round(v*.62).toString(16).padStart(2,'0')).join('');

// ---- dibujo
const css=f=>`path,circle,ellipse{fill:var(--c,${f});stroke:${T};stroke-width:7.500;stroke-linejoin:round;stroke-linecap:round}.t{fill:${T};stroke-width:3}.w{fill:#fff}.l,.g{fill:none}.g{stroke-width:5.500}.f{stroke-width:6.500}.c{stroke-width:9}.n{stroke:none}
.z path,.z circle,.z ellipse{fill:var(--c,${f})!important;stroke:var(--c,${f})!important;stroke-width:22!important}.z .l,.z .g{fill:none!important}.z .g,.z .n{display:none}`;
// partes del dibujo que se enseñan en las fichas del vestidor
const RECORTE={todo:'-36 -66 274 311',cabeza:'-14 -64 228 200',cara:'2 6 216 134',cuello:'0 84 204 152'};
function svg(s,recorte){
  const[a,k,x,y,,q]=lee(s),A=AN[a],f=COL[k],H=CA[x],R=CR[y],Q=CO[q];
  const[hx,hy,he]=A.h;
  const es=H.alto?Math.min(he,(hy+36)/H.alto):he,gorro=!H.s?'':H.cabeza?H.s(A):`<g transform="translate(${hx} ${hy}) scale(${es.toFixed(3)})">${H.s(A)}</g>`;
  const cabeza=`<g transform="translate(101 118) rotate(${A.r}) scale(1.13) translate(-100 -118)">${A.k}${R.s?R.s(A):''}${gorro}</g>`;
  const cuerpo=((br,atras)=>A.d+(atras?br:A.sb?'':ATRAS[A.c]||'')+(A.q||CU[A.c])+(atras?'':br)+(A.x||''))(A.sb?'':BR[A.c],A.c==='p'),alCuello=Q.s?Q.s(A):'';
  const todo=(Q.detras?alCuello+cuerpo+Q.de(A):cuerpo+alCuello)+cabeza;
  const tiembla=(id,f,semilla,fuerza)=>`<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="2" seed="${semilla}"/><feDisplacementMap in="SourceGraphic" scale="${fuerza}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  const v=RECORTE[recorte],[,,w,h]=v.split(' ');
  // dos capas: la mancha de color, torcida y más grande, y la tinta encima
  return`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${v}"><style>${css(f)}</style><defs>${tiembla('m','.035',9,13)}${tiembla('t','.045',4,6)}</defs><g style="--k:${oscuro(f)};--f:${f}"><g class="z" filter="url(#m)" transform="translate(-3 2)">${todo}</g><g filter="url(#t)">${todo}</g></g></svg>`;
}
const memo=new Map();
function pinta(s,clase='',recorte='todo'){
  const m=lee(s);m[4]='';const id=recorte+m.join('.');
  if(!memo.has(id)){if(memo.size>400)memo.clear();memo.set(id,'data:image/svg+xml,'+encodeURIComponent(svg(s,recorte)))}
  return`<img class="bi ${clase}" alt="" draggable="false" src="${memo.get(id)}">`;
}
const listo=()=>{const s=document.createElement('style');s.textContent='.bi{display:block;width:auto;max-width:none}.ba-salto{animation:baS .52s ease-in-out infinite!important}.ba-voltereta{animation:baV 1.1s cubic-bezier(.45,0,.4,1) infinite!important;transform-origin:50% 55%!important}.ba-vals{animation:baL 1.5s ease-in-out infinite!important}.ba-meneo{animation:baM .44s ease-in-out infinite!important}.ba-paseo{animation:baP 2s ease-in-out infinite!important}.ba-peonza{animation:baG 1s linear infinite!important}@keyframes baS{0%,100%{transform:scale(1.06,.93)}50%{transform:translateY(-20%) rotate(5deg)}}@keyframes baV{0%,15%{transform:none}25%{transform:scale(1.08,.88)}55%{transform:translateY(-22%) rotate(200deg)}80%,100%{transform:rotate(360deg)}}@keyframes baL{0%,100%{transform:rotate(-11deg) translateX(-5%)}50%{transform:rotate(11deg) translateX(5%)}25%,75%{transform:translateY(-4%)}}@keyframes baM{0%,100%{transform:skewX(-8deg) scale(1.05,.95)}50%{transform:skewX(8deg) scale(.96,1.04)}}@keyframes baP{0%{transform:translateX(-14%) scaleX(-1)}45%{transform:translateX(14%) scaleX(-1)}50%{transform:translateX(14%)}95%{transform:translateX(-14%)}100%{transform:translateX(-14%) scaleX(-1)}}@keyframes baG{0%{transform:scaleX(1)}25%{transform:scaleX(.08)}50%{transform:scaleX(-1)}75%{transform:scaleX(-.08)}100%{transform:scaleX(1)}}@media(prefers-reduced-motion:reduce){[class*=ba-]{animation:none!important}}';document.head.append(s)};
return{AN,CA,CR,CO,COL,BA,lee,ok,azar,pinta,listo}})();
