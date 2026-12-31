// Pistas de geografía: ríos y montañas más altas (altura aproximada en metros). Se omite lo que delata el nombre del país o está en disputa.
const GEO=(()=>{const l=t=>Object.fromEntries(t.trim().split('\n').map(x=>[x.slice(0,2),x.slice(3).trim()]));
return{rio:l(`
ES el Ebro
FR el Loira
PT el Duero
IT el Po
DE el Elba
GB el Támesis
IE el Shannon
GR el Aqueloo
CH el Aar
AT el Danubio
BE el Mosa
NL el Rin
SE el Klarälven
NO el Glomma
FI el Kemijoki
PL el Vístula
IS el Þjórsá
UA el Dniéper
RU el Volga
HU el Tisza
CZ el Moldava
HR el Sava
RO el Danubio
BG el Maritsa
RS el Danubio
SK el Váh
SI el Soča
EE el Narva
LV el Daugava
LT el Niemen
BY el Berézina
AL el Drin
BA el Neretva
LU el Mosela
AD el Valira
US el Misisipi
CA el Mackenzie
MX el Grijalva
CU el Cauto
HT el Artibonito
DO el Yaque del Norte
GT el Motagua
HN el Ulúa
SV el Lempa
NI el San Juan
CR el Tempisque
PA el Chagres
AR el Paraná
BR el Amazonas
CL el Biobío
CO el Magdalena
PE el Ucayali
VE el Orinoco
UY el río Negro
EC el Guayas
BO el Mamoré
PY el Pilcomayo
MA el Muluya
DZ el Chelif
TN el Medjerda
EG el Nilo
ZA el Limpopo
NG el Benue
KE el Tana
ET el Nilo Azul
SN el Casamance
CM el Sanaga
CI el Bandama
ML el Bani
SD el Nilo Blanco
SO el Yuba
UG el Nilo Blanco
TZ el Rufiji
CD el Kasai
AO el Cuanza
MZ el Zambeze
MG el Betsiboka
NA el Orange
CN el Yangtsé
JP el Shinano
KR el Han
KP el Taedong
MN el Selenga
IN el Ganges
PK el Indo
BD el Brahmaputra
NP el Karnali
LK el Mahaweli
IR el Karún
IQ el Tigris
LB el Litani
TR el Éufrates
GE el Kurá
AM el Aras
AZ el Kurá
KZ el Irtish
TH el Chao Phraya
VN el río Rojo
KH el Mekong
MY el Kinabatangan
ID el Mahakam
PH el Cagayán
AU el Murray
NZ el Waikato`),
monte:l(`
ES el Teide, 3.720
FR el Mont Blanc, 4.810
PT la montaña del Pico, 2.350
DE el Zugspitze, 2.960
GB el Ben Nevis, 1.340
IE el Carrauntoohil, 1.040
GR el monte Olimpo, 2.920
CH la punta Dufour, 4.630
AT el Grossglockner, 3.800
BE la Señal de Botrange, 690
SE el Kebnekaise, 2.100
NO el Galdhøpiggen, 2.470
FI el Halti, 1.320
PL el Rysy, 2.500
IS el Hvannadalshnúkur, 2.110
UA el Hoverla, 2.060
RU el Elbrús, 5.640
HU el Kékes, 1.010
CZ el Sněžka, 1.600
HR el Dinara, 1.830
RO el Moldoveanu, 2.540
BG el Musala, 2.930
SK el Gerlachovský, 2.650
SI el Triglav, 2.860
EE el Suur Munamägi, 320
LV el Gaiziņkalns, 310
LT el Aukštojas, 290
AL el Korab, 2.760
BA el Maglić, 2.390
LU el Kneiff, 560
AD el Coma Pedrosa, 2.940
US el Denali, 6.190
CA el monte Logan, 5.960
MX el Pico de Orizaba, 5.640
CU el Pico Turquino, 1.970
HT el Pic la Selle, 2.680
DO el Pico Duarte, 3.100
GT el volcán Tajumulco, 4.200
HN el Cerro Las Minas, 2.850
SV el Cerro El Pital, 2.730
CR el Cerro Chirripó, 3.820
PA el volcán Barú, 3.470
AR el Aconcagua, 6.960
BR el Pico da Neblina, 3.000
CL el Ojos del Salado, 6.890
PE el Huascarán, 6.770
VE el Pico Bolívar, 4.980
UY el Cerro Catedral, 510
EC el Chimborazo, 6.260
BO el Sajama, 6.540
PY el Cerro Peró, 840
MA el Toubkal, 4.170
DZ el Tahat, 2.900
TN el Chambi, 1.540
LY el Bikku Bitti, 2.270
EG el monte Santa Catalina, 2.630
ZA el Mafadi, 3.450
NG el Chappal Waddi, 2.420
ET el Ras Dashen, 4.550
GH el Afadja, 880
ML el Hombori Tondo, 1.150
MR el Kediet ej Jill, 920
UG el monte Stanley, 5.110
CD el monte Stanley, 5.110
TZ el Kilimanjaro, 5.890
GQ el Pico Basilé, 3.010
AO el Moco, 2.620
MZ el Binga, 2.440
MG el Maromokotro, 2.880
NA el Brandberg, 2.570
CV el Pico do Fogo, 2.830
CN el Everest, 8.850
NP el Everest, 8.850
JP el monte Fuji, 3.780
KR el Hallasan, 1.950
KP el Paektu, 2.740
MN el Khüiten, 4.370
IN el Kanchenjunga, 8.590
PK el K2, 8.610
LK el Pidurutalagala, 2.520
IR el Damavand, 5.610
IQ el Cheekha Dar, 3.610
LB el Qurnat as Sawda, 3.090
JO el Yabal Umm ad Dami, 1.850
YE el Yabal an Nabi Shuaib, 3.670
TR el Ararat, 5.140
GE el Shjara, 5.190
AM el Aragats, 4.090
AZ el Bazardüzü, 4.470
TH el Doi Inthanon, 2.570
VN el Fansipan, 3.140
KH el Phnom Aural, 1.810
MY el Kinabalu, 4.100
ID el Puncak Jaya, 4.880
PH el monte Apo, 2.950
AU el Kosciuszko, 2.230
NZ el Aoraki, 3.720`)}})();
