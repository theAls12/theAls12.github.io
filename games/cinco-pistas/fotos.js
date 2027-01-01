// Fotos de las pistas: título del artículo de Wikipedia (en inglés) del que se toma la imagen libre. No hay fotos de personas.
const FOTOS=(()=>{const l=t=>Object.fromEntries(t.trim().split('\n').map(x=>[x.slice(0,2),x.slice(3).trim()]));
const F={sitio:l(`
ES Alhambra
FR Mont-Saint-Michel
PT Belém Tower
IT Trevi Fountain
DE Brandenburg Gate
GB Stonehenge
IE Cliffs of Moher
GR Parthenon
CH Matterhorn
AT Schönbrunn Palace
BE Atomium
NL Anne Frank House
SE Vasa (ship)
NO Geirangerfjord
FI Santa Claus Village
DK The Little Mermaid (statue)
PL Wieliczka Salt Mine
IS Blue Lagoon (geothermal spa)
UA Potemkin Stairs
RU Saint Basil's Cathedral
HU Lake Balaton
CZ Charles Bridge
HR Plitvice Lakes National Park
RO Bran Castle
BG Rila Monastery
RS Belgrade Fortress
SK High Tatras
SI Lake Bled
EE Saaremaa
LV House of the Blackheads (Riga)
LT Hill of Crosses
BY Mir Castle Complex
AL Blue Eye, Albania
BA Stari Most
MT Ġgantija
LU Bock (Luxembourg)
MC Monte Carlo Casino
CY Tombs of the Kings (Paphos)
US Grand Canyon
CA Lake Louise (Alberta)
MX Chichen Itza
CU Malecón, Havana
JM Dunn's River Falls
HT Citadelle Laferrière
DO Punta Cana
GT Tikal
HN Copán
SV Joya de Cerén
NI Concepción (volcano)
CR Arenal Volcano
AR Perito Moreno Glacier
BR Christ the Redeemer (statue)
CL Torres del Paine National Park
CO Caño Cristales
PE Machu Picchu
VE Angel Falls
UY Colonia del Sacramento
EC Galápagos Islands
BO Yungas
PY Itaipu Dam
MA Jemaa el-Fnaa
DZ Timgad
TN Baths of Antoninus
LY Leptis Magna
EG Abu Simbel
ZA Table Mountain
NG Zuma Rock
KE Maasai Mara
ET Lalibela
SN Gorée
GH Elmina Castle
CM Mount Cameroon
CI Basilica of Our Lady of Peace
ML Timbuktu
MR Richat Structure
SD Meroë
SO Laas Geel
UG Bwindi Impenetrable National Park
TZ Serengeti National Park
CD Virunga National Park
GQ Pico Basilé
AO Kalandula Falls
MZ Bazaruto Archipelago
MG Avenue of the Baobabs
NA Deadvlei
CV Pico do Fogo
CN Terracotta Army
JP Mount Fuji
KR Gyeongbokgung
KP Juche Tower
MN Gobi Desert
IN Taj Mahal
PK Badshahi Mosque
BD Sundarbans
NP Tengboche Monastery
LK Sigiriya
IR Persepolis
IQ Babylon
LB Baalbek
JO Wadi Rum
PS Church of the Nativity
YE Shibam
AE Palm Jumeirah
QA Museum of Islamic Art, Doha
KW Kuwait Towers
TR Cappadocia
GE Vardzia
AM Khor Virap
AZ Flame Towers
KZ Baikonur Cosmodrome
TH Wat Arun
VN Hạ Long Bay
KH Bayon
MY File:Petronas Panorama II.jpg
SG Gardens by the Bay
ID Borobudur
PH Chocolate Hills
AU Uluru
NZ Milford Sound`),
plato:l(`
ES Paella
FR Ratatouille
PT Pastel de nata
IT Tiramisu
DE Pretzel
GB Fish and chips
GR Moussaka
CH Fondue
AT Sachertorte
BE Moules-frites
NL Stroopwafel
NO Brunost
FI Lohikeitto
DK Smørrebrød
PL Pierogi
IS Skyr
UA Borscht
RU Beef Stroganoff
HU Goulash
BG Shopska salad
RS Ćevapi
SK Bryndzové halušky
SI Potica
EE Rye bread
LT Cepelinai
BY Potato pancake
AL Börek
BA Burek
MT Pastizz
LU Judd mat Gaardebounen
AD Trinxat
MC Barbajuan
CY Halloumi
US Hamburger
CA Poutine
MX Taco
CU Ropa vieja
JM Jerk (cooking)
HT Griot (food)
DO Mangú
GT Pepián
HN Baleada
SV Pupusa
NI Gallo pinto
CR Casado
PA Tostones
AR Asado
BR Feijoada
CL Pastel de choclo
CO Bandeja paisa
PE Ceviche
VE Pabellón criollo
UY Chivito (sandwich)
EC Encebollado
BO Salteña
PY Chipa
MA Tajine
DZ Couscous
TN Brik
LY Bazeen
EG Koshary
ZA Bobotie
NG Jollof rice
KE Nyama choma
ET Injera
GH Fufu
CM Ndolé
CI Attiéké
ML Maafe
MR Maghrebi mint tea
SD Ful medames
SO Lahoh
TZ Ugali
CD Moambe chicken
GQ Peanut soup
AO Moambe chicken
MG Romazava
CV Cachupa
CN Peking duck
JP Ramen
KR Bibimbap
KP Naengmyeon
MN Buuz
IN Dosa (food)
PK Nihari
BD Ilish
NP Momo (food)
LK Kottu
IR Chelow kabab
IQ Masgouf
LB Tabbouleh
JO Mansaf
PS Musakhan
SA Kabsa
YE Saltah
AE Date palm
QA Machboos
KW Machboos
TR Baklava
GE Khachapuri
AM Lavash
AZ Dolma
KZ Beshbarmak
TH Pad thai
VN Pho
KH Fish amok
MY Nasi lemak
SG Chilli crab
ID Satay
AU Meat pie (Australia and New Zealand)
NZ Hāngī`),
curio:l(`
PT Cork (material)
GB Penny Black
AT Croissant
NO Lærdal Tunnel
FI Sauna
HU Rubik's Cube
HR Necktie
RO Palace of the Parliament
RS Raspberry
LV Christmas tree
BY European bison
AL Bunkers in Albania
MC Central Park
CU Bee hummingbird
GT Resplendent quetzal
NI Bull shark
AR Aconcagua
PE Potato
VE Angel Falls
EC Chimborazo
BO Salar de Uyuni
SN Lake Retba
GH Lake Volta
CI Cocoa bean
ML Great Mosque of Djenné
SD Nubian pyramids
UG Mountain gorilla
TZ Mount Kilimanjaro
CD Cobalt
MG Lemur
NA Sossusvlei
IR Saffron
IQ Cuneiform
AE Burj Khalifa
JO Petra
AZ Yanar Dag
PK K2
IN Chaturanga
VN Coffee bean
KH Angkor Wat
SG Chewing gum
ID Komodo dragon
AU Kangaroo`)};
const API='https://en.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&action=query&',U={};
// busca hasta 50 títulos de una vez; deja en U[título]={src,archivo} o null
const espera_=ms=>new Promise(r=>setTimeout(r,ms));
async function pide(ts,ancho=960,vez=0){ts=[...new Set(ts)].filter(t=>!(t in U));for(let i=0;i<ts.length;i+=50){const g=ts.slice(i,i+50);try{const r=await(await fetch(API+'redirects=1&prop=pageimages&piprop=thumbnail|name&pilimit=50&pithumbsize='+ancho+'&titles='+encodeURIComponent(g.join('|')))).json(),q=r.query,m={};for(const x of[...(q.normalized||[]),...(q.redirects||[])])m[x.from]=x.to;
 for(const t of g){let z=t.replace(/_/g,' ');for(let k=0;k<4&&m[z];k++)z=m[z];const p=q.pages.find(x=>x.title===z);U[t]=p&&p.thumbnail?{src:p.thumbnail.source,archivo:p.pageimage}:null}}catch(e){}}
 if(vez<3&&ts.some(t=>!(t in U))){await espera_(700*(vez+1));return pide(ts,ancho,vez+1)}return U}
// en el juego: foto(tipo, país) deja un hueco y la imagen aparece cuando llega; si falla, la pista queda solo con texto
const mide_=()=>innerWidth>760?960:500,cola=new Set();let tm=0;
const hueco=t=>{const u=U[t];if(!(t in U)){cola.add(t);clearTimeout(tm);tm=setTimeout(async()=>{const g=[...cola];cola.clear();await pide(g,mide_());pon()},30)}return`<img class="ft" alt="" data-ft="${t.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" ${u?`src="${u.src.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}"`:'hidden'}>`};
const pon=()=>document.querySelectorAll('img.ft[hidden]').forEach(i=>{const u=U[i.dataset.ft];if(u){i.removeAttribute('src');i.src=u.src;i.hidden=false}});
// las fotos altas se ven enteras; las apaisadas llenan el hueco
if(typeof document!=='undefined')document.addEventListener('load',e=>{const i=e.target;if(i.classList&&i.classList.contains('ft')&&i.naturalHeight>i.naturalWidth*1.05)i.style.objectFit='contain'},true);
if(typeof document!=='undefined')document.addEventListener('error',e=>{const i=e.target;if(!i.classList||!i.classList.contains('ft'))return;
 // Wikipedia a veces rechaza una foto si se piden muchas a la vez: se reintenta, primero en pequeño, y solo después se da por perdida
 const u=U[i.dataset.ft];i.hidden=true;if(!u)return;u.fallos=(u.fallos||0)+1;if(u.fallos>4){U[i.dataset.ft]=null;return}
 u.src=u.src.replace(/\/(\d+)px-/,(x,a)=>+a>500?'/500px-':x);clearTimeout(u.tm);u.tm=setTimeout(pon,500*u.fallos)},true);
const foto=(tipo,id)=>{const t=F[tipo]&&F[tipo][id];return t&&U[t]!==null?hueco(t):''};
// descarga por adelantado las fotos de una ronda
const pre=async(id,pis)=>{const t=pis.map(k=>F[k]&&F[k][id]).filter(Boolean);await pide(t,mide_());t.forEach(x=>{if(U[x])new Image().src=U[x].src})};
return{F,U,API,pide,foto,pre}})();
