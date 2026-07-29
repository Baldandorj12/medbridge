/* =======================================================================
   BODY MAP — харагдац ба хэсгүүд
   Суурь зураг: body-map-webmd-style/*.png (тунгалаг дэвсгэртэй)

   Координатыг зураг бүрийг НҮДЭЭР ХЭМЖИЖ гаргасан. 0–100 хувийн орон зай:
   x = зүүнээс баруун тийш, y = дээрээс доош, зургийн хүрээтэй харьцуулсан.

   Хэлбэр:  e:[cx,cy,rx,ry]              — эллипс
            p:[[x,y],[x,y],…]            — олон өнцөгт
            m:[[cx,cy,rx,ry],…]          — хос/олон эллипс (зүүн+баруун)
   opens:   дарахад шилжих дэд харагдац. Байхгүй бол шинж тэмдэг нээнэ.

   ЖИЧ АНАТОМИ: «баруун» гэдэг нь ӨВЧТӨНИЙ баруун тал. Урд талын зураг дээр
   энэ нь ХАРАГЧИЙН зүүн тал (x < 50) болно. Ар талын зураг дээр эсрэгээр.
   ======================================================================= */
const BM_DIR = 'body-map-webmd-style/';

const BM_VIEWS = {
  'body-front':          {img:'body-front.png',           mn:'Бүтэн бие · урд',       back:null,         flip:'body-back'},
  'body-back':           {img:'body-back.png',            mn:'Бүтэн бие · ар',        back:null,         flip:'body-front'},
  'head-front':          {img:'head-front.png',           mn:'Толгой, нүүр',          back:'body-front'},
  'upper-body-front':    {img:'upper-body-front.png',     mn:'Хүзүү, мөр',            back:'body-front'},
  'torso-front':         {img:'torso-front.png',          mn:'Цээж, хэвлий',          back:'body-front'},
  'abdomen-pelvis-front':{img:'abdomen-pelvis-front.png', mn:'Аарц, цавь',            back:'body-front'},
  'legs-front':          {img:'legs-front.png',           mn:'Хөл · урд',             back:'body-front'},
  'torso-back':          {img:'torso-back.png',           mn:'Нуруу, өгзөг',          back:'body-back'},
  'legs-back':           {img:'legs-back.png',            mn:'Хөл · ар',              back:'body-back'}
};

/* Том хэсгүүдийг эхэнд бичив — жижиг нь дээр нь давхарлагдана.
   Дарах үед хамгийн ЖИЖИГ талбайтай нь сонгогдоно (гар аргаар шалгадаг). */
const BM_REGIONS = [

/* ═══════════ БҮТЭН БИЕ · УРД  (900×1160) ═══════════ */
{id:'legs_gw',    mn:'Хөл',                view:'body-front', opens:'legs-front',           p:[[34,50],[49,50],[49,97],[35,97],[32,80],[33,64]]},
{id:'legs_gw2',   mn:'Хөл',                view:'body-front', opens:'legs-front', alias:'legs_gw', p:[[51,50],[66,50],[67,64],[68,80],[65,97],[51,97]]},
{id:'chest_gw',   mn:'Цээж',               view:'body-front', opens:'torso-front',          p:[[38,21.5],[62,21.5],[63,32],[37,32]]},
{id:'abd_gw',     mn:'Хэвлий',             view:'body-front', opens:'torso-front',          p:[[37,32],[63,32],[61,43],[39,43]]},
{id:'pelvis_gw',  mn:'Аарц, цавь',         view:'body-front', opens:'abdomen-pelvis-front', p:[[39,43],[61,43],[59,50],[41,50]]},
{id:'l_upper_arm',mn:'Баруун дээд гар',    view:'body-front', p:[[35.5,22],[42,23],[36,38],[30.5,37]]},
{id:'r_upper_arm',mn:'Зүүн дээд гар',      view:'body-front', p:[[58,23],[64.5,22],[69.5,37],[64,38]]},
{id:'l_forearm',  mn:'Баруун шуу',         view:'body-front', p:[[30,40],[35.5,40.5],[30,48],[25,47]]},
{id:'r_forearm',  mn:'Зүүн шуу',           view:'body-front', p:[[64.5,40.5],[70,40],[75,47],[70,48]]},
{id:'head',       mn:'Толгой',             view:'body-front', opens:'head-front',           e:[49.8,11.5,5.2,6.2]},
{id:'neck_gw',    mn:'Хүзүү, хоолой',      view:'body-front', opens:'upper-body-front',     p:[[46.3,17.3],[53.7,17.3],[54.8,21.3],[45.2,21.3]]},
{id:'l_shoulder', mn:'Баруун мөр',         view:'body-front', opens:'upper-body-front',     e:[38.5,23,4.2,2.8]},
{id:'r_shoulder', mn:'Зүүн мөр',           view:'body-front', opens:'upper-body-front',     e:[61.5,23,4.2,2.8]},
{id:'l_elbow',    mn:'Баруун тохой',       view:'body-front', e:[33,38.8,3,2.4]},
{id:'r_elbow',    mn:'Зүүн тохой',         view:'body-front', e:[67,38.8,3,2.4]},
{id:'l_hand',     mn:'Баруун бугуй, алга', view:'body-front', e:[27,51.5,5,4.5]},
{id:'r_hand',     mn:'Зүүн бугуй, алга',   view:'body-front', e:[73,51.5,5,4.5]},

/* ═══════════ ТОЛГОЙ, НҮҮР  (900×900) ═══════════ */
{id:'face_gen', mn:'Нүүр — ерөнхий', view:'head-front', p:[[36,17],[64,17],[63,40],[56,46],[50,48],[44,46],[37,40]]},
{id:'scalp',    mn:'Толгойн үс, арьс',view:'head-front', e:[50,11,16,7.5]},
{id:'forehead', mn:'Дух',            view:'head-front', p:[[37.5,15],[62.5,15],[64,22],[36,22]]},
{id:'jaw',      mn:'Эрүү',           view:'head-front', p:[[41,40],[59,40],[56.5,45],[50,48.5],[43.5,45]]},
{id:'cheek',    mn:'Хацар',          view:'head-front', m:[[41,31,4.5,4.5],[59,31,4.5,4.5]]},
{id:'temple',   mn:'Чамархай',       view:'head-front', m:[[37,22.5,3.2,3.8],[63,22.5,3.2,3.8]]},
{id:'ears',     mn:'Чих',            view:'head-front', m:[[35.5,28.5,2.8,4],[64.5,28.5,2.8,4]]},
{id:'eyes',     mn:'Нүд',            view:'head-front', m:[[44,24.3,5.2,2.6],[56,24.3,5.2,2.6]]},
{id:'nose',     mn:'Хамар',          view:'head-front', p:[[47.6,25],[52.4,25],[54,34],[46,34]]},
{id:'mouth',    mn:'Ам, уруул',      view:'head-front', p:[[45.5,36],[54.5,36],[55,40],[45,40]]},
{id:'teeth',    mn:'Шүд, буйл',      view:'head-front', p:[[46.5,38.5],[53.5,38.5],[53.5,42],[46.5,42]], z:1},

/* ═══════════ ХҮЗҮҮ, МӨР  (900×900) ═══════════ */
{id:'neck_front',mn:'Хүзүүний урд тал',view:'upper-body-front', p:[[45,21.5],[55,21.5],[56,29.5],[44,29.5]]},
{id:'shoulder_l',mn:'Баруун мөр',    view:'upper-body-front', e:[35.5,33,5.2,4]},
{id:'shoulder_r',mn:'Зүүн мөр',      view:'upper-body-front', e:[64.5,33,5.2,4]},
{id:'collarbone',mn:'Эгэм',          view:'upper-body-front', p:[[39,29.5],[61,29.5],[61,32.5],[39,32.5]]},
{id:'throat',    mn:'Хоолой',        view:'upper-body-front', p:[[46.5,23],[53.5,23],[54,29],[46,29]], z:1},
{id:'thyroid',   mn:'Бамбай булчирхай',view:'upper-body-front', e:[50,29,3.4,1.8], z:2},
{id:'neck_side', mn:'Хүзүүний хажуу',view:'upper-body-front', m:[[43.5,26,2.4,3.8],[56.5,26,2.4,3.8]]},
{id:'armpit',    mn:'Суга',          view:'upper-body-front', m:[[34.8,38.5,3,3.4],[65.2,38.5,3,3.4]]},

/* ═══════════ ЦЭЭЖ, ХЭВЛИЙ  (900×900) ═══════════ */
{id:'chest',    mn:'Цээж — ерөнхий',  view:'torso-front', p:[[36,9],[64,9],[65,23.5],[35,23.5]]},
{id:'upper_abd',mn:'Хэвлийн дээд хэсэг',view:'torso-front', p:[[37.5,23.5],[62.5,23.5],[64,33.5],[36,33.5]]},
{id:'lower_abd',mn:'Хэвлийн доод хэсэг',view:'torso-front', p:[[36,33.5],[64,33.5],[62,44],[38,44]]},
{id:'breast_l', mn:'Баруун хөх',      view:'torso-front', p:[[37,11],[48,10],[48,21],[38,23],[34,17]]},
{id:'breast_r', mn:'Зүүн хөх',        view:'torso-front', p:[[52,10],[63,11],[66,17],[62,23],[52,21]]},
{id:'ribs',     mn:'Хавирга',         view:'torso-front', m:[[39,25,6.5,4.5],[61,25,6.5,4.5]]},
{id:'ruq',      mn:'Баруун дээд квадрант (элэг, цөс)', view:'torso-front', e:[42,27,5.5,3.8]},
{id:'luq',      mn:'Зүүн дээд квадрант (ходоод, дэлүү)',view:'torso-front', e:[58,27,5.5,3.8]},
{id:'rlq',      mn:'Баруун доод квадрант (мухар олгой)',view:'torso-front', e:[43,39,5,3.6]},
{id:'llq',      mn:'Зүүн доод квадрант',view:'torso-front', e:[57,39,5,3.6]},
{id:'flank',    mn:'Хажуу, бүсэлхий', view:'torso-front', m:[[33.5,29,3.6,5],[66.5,29,3.6,5]]},
{id:'sternum',  mn:'Өвчүү',           view:'torso-front', p:[[47.8,10],[52.2,10],[53,24],[47,24]], z:1},
{id:'epigastric',mn:'Гүдэс (өвчүүний доод)',view:'torso-front', e:[50,26.5,5,4], z:1},
{id:'navel',    mn:'Хүйс',            view:'torso-front', e:[50,36,2.6,2], z:3},

/* ═══════════ ААРЦ, ЦАВЬ  (900×900) ═══════════ */
{id:'lower_abd2',mn:'Хэвлийн доод хэсэг',view:'abdomen-pelvis-front', alias:'lower_abd', p:[[38,13],[62,13],[63,20],[37,20]]},
{id:'hip_front', mn:'Ташаа',          view:'abdomen-pelvis-front', m:[[36,17.5,5,4],[64,17.5,5,4]]},
{id:'groin_l',   mn:'Баруун цавь',    view:'abdomen-pelvis-front', p:[[37,19],[45.5,24],[41,31],[34,26]]},
{id:'groin_r',   mn:'Зүүн цавь',      view:'abdomen-pelvis-front', p:[[54.5,24],[63,19],[66,26],[59,31]]},
{id:'suprapubic',mn:'Давсагны хэсэг', view:'abdomen-pelvis-front', e:[50,22,6.5,2.8], z:1},
{id:'genital',   mn:'Бэлэг эрхтэн',   view:'abdomen-pelvis-front', p:[[45,24.5],[55,24.5],[56,32],[44,32]], z:1},

/* ═══════════ ХӨЛ · УРД  (900×900) ═══════════ */
{id:'thigh_l', mn:'Баруун гуя',   view:'legs-front', p:[[32,13],[44,13],[43.5,28],[32.5,28]]},
{id:'thigh_r', mn:'Зүүн гуя',     view:'legs-front', p:[[56,13],[68,13],[67.5,28],[56.5,28]]},
{id:'shin_l',  mn:'Баруун шилбэ', view:'legs-front', p:[[33,38],[41,38],[39.5,68],[34,68]]},
{id:'shin_r',  mn:'Зүүн шилбэ',   view:'legs-front', p:[[59,38],[67,38],[66,68],[60.5,68]]},
{id:'knee_l',  mn:'Баруун өвдөг', view:'legs-front', e:[38,32.5,5,4.5]},
{id:'knee_r',  mn:'Зүүн өвдөг',   view:'legs-front', e:[62,32.5,5,4.5]},
{id:'ankle_l', mn:'Баруун шагай, тавхай',view:'legs-front', e:[35.5,74,5,5.5]},
{id:'ankle_r', mn:'Зүүн шагай, тавхай',  view:'legs-front', e:[64.5,74,5,5.5]},
{id:'toes',    mn:'Хөлийн хуруу', view:'legs-front', m:[[32.5,83.5,4.5,2.8],[67.5,83.5,4.5,2.8]], z:1},

/* ═══════════ БҮТЭН БИЕ · АР  (900×1160) ═══════════ */
{id:'legs_back_gw',mn:'Хөлний ар',   view:'body-back', opens:'legs-back',  p:[[33,52],[49,52],[49,97],[35,97],[32,80],[32,64]]},
{id:'legs_back_gw2',mn:'Хөлний ар',  view:'body-back', opens:'legs-back', alias:'legs_back_gw', p:[[51,52],[67,52],[68,64],[68,80],[65,97],[51,97]]},
{id:'back_gw',    mn:'Нуруу',        view:'body-back', opens:'torso-back', p:[[36,19],[64,19],[65,44],[35,44]]},
{id:'glute_gw',   mn:'Өгзөг',        view:'body-back', opens:'torso-back', p:[[38,44],[62,44],[62,52],[38,52]]},
{id:'arm_back_l', mn:'Баруун гарын ар',view:'body-back', p:[[34,20],[41,21],[31,48],[24,47]]},
{id:'arm_back_r', mn:'Зүүн гарын ар',view:'body-back', p:[[59,21],[66,20],[76,47],[69,48]]},
{id:'head_back',  mn:'Толгойн ар',   view:'body-back', e:[50,10.2,5,5.2]},
{id:'neck_back',  mn:'Хүзүүний ар',  view:'body-back', p:[[46,15.5],[54,15.5],[55,18.8],[45,18.8]]},

/* ═══════════ НУРУУ, ӨГЗӨГ  (900×900) ═══════════ */
{id:'upper_back',mn:'Нурууны дээд хэсэг',view:'torso-back', p:[[31,6],[69,6],[71,26],[29,26]]},
{id:'mid_back',  mn:'Нурууны дунд',  view:'torso-back', p:[[31,26],[69,26],[70,36],[30,36]]},
{id:'lower_back',mn:'Нурууны доод хэсэг',view:'torso-back', p:[[32,36],[68,36],[69,45],[31,45]]},
{id:'scapula',   mn:'Далны яс',      view:'torso-back', m:[[39,16,7,6.5],[61,16,7,6.5]]},
{id:'kidney',    mn:'Бөөрний хэсэг', view:'torso-back', m:[[39.5,33,5,4.5],[60.5,33,5,4.5]]},
{id:'buttock_l', mn:'Баруун өгзөг',  view:'torso-back', e:[43,51,7,7]},
{id:'buttock_r', mn:'Зүүн өгзөг',    view:'torso-back', e:[57,51,7,7]},
{id:'spine',     mn:'Нугалам',       view:'torso-back', p:[[48,5],[52,5],[52.6,47],[47.4,47]], z:1},
{id:'tailbone',  mn:'Ооц, сүүлбэ',   view:'torso-back', e:[50,45.5,3.4,2.6], z:2},

/* ═══════════ ХӨЛ · АР  (900×900) ═══════════ */
{id:'hamstring_l',mn:'Баруун гуяны ар',view:'legs-back', p:[[33,13],[44,13],[43,31],[33.5,31]]},
{id:'hamstring_r',mn:'Зүүн гуяны ар', view:'legs-back', p:[[56,13],[67,13],[66.5,31],[57,31]]},
{id:'calf_l',    mn:'Баруун тугалын булчин',view:'legs-back', p:[[32,41],[42,41],[40.5,61],[33.5,61]]},
{id:'calf_r',    mn:'Зүүн тугалын булчин', view:'legs-back', p:[[58,41],[68,41],[66.5,61],[59.5,61]]},
{id:'knee_back', mn:'Өвдөгний ар',   view:'legs-back', m:[[38,36,5,3.6],[62,36,5,3.6]]},
{id:'achilles',  mn:'Шилбэн шөрмөс', view:'legs-back', m:[[35.5,68,2.8,4],[64.5,68,2.8,4]]},
{id:'heel_l',    mn:'Баруун өсгий',  view:'legs-back', e:[34.5,77,4.5,3.8]},
{id:'heel_r',    mn:'Зүүн өсгий',    view:'legs-back', e:[65.5,77,4.5,3.8]}
];

/* Зурагт хамаарахгүй ерөнхий ангилал */
const BM_EXTRA = [
  {id:'general', mn:'Бүх бие · ерөнхий байдал'},
  {id:'skin',    mn:'Арьс'},
  {id:'mental',  mn:'Сэтгэл зүй, нойр'}
];

/* alias — нэг хэсгийг хоёр хэлбэрээр зурсан бол (жишээ нь зүүн/баруун хөл тусад нь) */
BM_REGIONS.forEach(r=>{ if(r.alias) r.sxId = r.alias; });

const BM_BYID = {};
BM_REGIONS.forEach(r=>{ if(!BM_BYID[r.id]) BM_BYID[r.id]=r; });
BM_EXTRA.forEach(r=>BM_BYID[r.id]=r);

const bmLabel = id => (BM_BYID[id] && BM_BYID[id].mn) || id;
const bmSxId  = id => (BM_BYID[id] && BM_BYID[id].alias) || id;
