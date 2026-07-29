/* ======================================================================
   ДЭЛГЭЦҮҮД — B хэсэг
   Нэвтрэлт · бүртгэл · багц · Doctor Board · WeChat · захиалга · аялал
   SCREENS объектод нэмж бичнэ.
   ====================================================================== */
Object.assign(SCREENS, {

/* ---------------- НЭВТРЭЛТ ---------------- */
login:()=>({body:`
  <p class="eyebrow">Бүртгэл</p>
  <h2 class="q">Нэвтрэх</h2>
  <p class="sub">${st.next==='b_profile'?'Зөвлөгөө захиалахын өмнө нэвтэрнэ үү.':st.next==='s9'?'Захиалгын хүсэлт илгээхийн өмнө нэвтэрнэ үү.':'Хадгалсан мэдээлэлдээ хандахын тулд нэвтэрнэ үү.'}</p>
  <button class="card" onclick="st.auth.method='sms';go('login_sms')">
    <div class="ic">${ICO.phone}</div><div class="bd"><div class="tt">Утас + SMS код</div><div class="dd">Нууц үг санах шаардлагагүй</div></div>${CHEV}</button>
  <button class="card" onclick="st.auth.method='pw';go('login_pw')">
    <div class="ic">${ICO.key}</div><div class="bd"><div class="tt">Нэвтрэх нэр + нууц үг</div><div class="dd">Урьд бүртгүүлсэн бол</div></div>${CHEV}</button>
  <div class="whybox"><b>Яагаад нэвтрэх шаардлагатай вэ:</b> Зөвлөгөө, захиалга, бичиг баримт нь тодорхой хүнд хамаарна. Нэвтэрснээр та аппаа сольсон ч мэдээллээ алдахгүй.</div>
  <button class="btn ghost" style="margin-top:14px" onclick="go('register')">Шинэ хэрэглэгч үү? Бүртгэл үүсгэх</button>`,
  foot:`<button class="btn ghost" onclick="goBack()">Одоохондоо болъё</button>`}),

login_sms:()=>({body:`
  <p class="eyebrow">SMS кодоор нэвтрэх</p>
  <h2 class="q">Утасны дугаараа оруулна уу</h2>
  <p class="sub">4 оронтой код илгээнэ. Нууц үг шаардахгүй.</p>
  <div class="fldlab">УТАСНЫ ДУГААР</div>
  <div class="fld"><span class="cc">+976</span><input inputmode="numeric" maxlength="8" placeholder="99XXXXXX" value="${st.auth.phone}"
    oninput="st.auth.phone=this.value.replace(/\\D/g,'');document.getElementById('sb').disabled=st.auth.phone.length<8"></div>
  <div class="note">Үргэлжлүүлснээр та <u>Үйлчилгээний нөхцөл</u>, <u>Нууцлалын бодлого</u>-г зөвшөөрнө. Эрүүл мэндийн мэдээллийг зөвхөн үйлчилгээний зорилгоор ашиглана.</div>`,
  foot:`<button class="btn" id="sb" ${st.auth.phone.length>=8?'':'disabled'} onclick="go('login_otp')">Код авах</button>
        <button class="btn ghost" onclick="st.auth.method='pw';go('login_pw')">Нууц үгээр нэвтрэх</button>`}),

login_otp:()=>({body:`
  <p class="eyebrow">SMS кодоор нэвтрэх</p>
  <h2 class="q">4 оронтой код</h2>
  <p class="sub">+976 ${st.auth.phone} дугаарт илгээлээ. ${MK}</p>
  <div class="otp">${[0,1,2,3].map(i=>`<div class="b ${st.auth.otp[i]?'fill':''}">${st.auth.otp[i]||''}</div>`).join('')}</div>
  <div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button onclick="tapOtp('${n}')">${n}</button>`).join('')}
    <button class="fn" onclick="st.auth.otp='';render()">Арилгах</button><button onclick="tapOtp('0')">0</button>
    <button class="fn" onclick="st.auth.otp=st.auth.otp.slice(0,-1);render()">⌫</button></div>
  <button class="btn ghost" style="margin-top:14px" onclick="alert('Прототип: код дахин илгээв')">Код ирээгүй юу? Дахин илгээх (0:42)</button>`,foot:''}),

login_pw:()=>({body:`
  <p class="eyebrow">Нэр, нууц үгээр нэвтрэх</p>
  <h2 class="q">Нэвтрэх</h2>
  <p class="sub">Прототипт ямар ч утга оруулж болно. ${MK}</p>
  <div class="fldlab">НЭВТРЭХ НЭР ЭСВЭЛ И-МЭЙЛ</div>
  <div class="fld"><input placeholder="batbold@mail.mn" value="${st.auth.user}" oninput="st.auth.user=this.value;document.getElementById('lb').disabled=!st.auth.user.trim()"></div>
  <div class="fldlab">НУУЦ ҮГ</div>
  <div class="fld"><input type="password" placeholder="••••••••"></div>
  <button class="btn ghost" style="text-align:left" onclick="go('forgot')">Нууц үгээ мартсан уу?</button>`,
  foot:`<button class="btn" id="lb" ${st.auth.user.trim()?'':'disabled'} onclick="afterLogin()">Нэвтрэх</button>
        <button class="btn ghost" onclick="st.auth.method='sms';go('login_sms')">SMS кодоор нэвтрэх</button>`}),

register:()=>({body:`
  <p class="eyebrow">Бүртгэл</p>
  <h2 class="q">Шинэ хэрэглэгч үүсгэх</h2>
  <p class="sub">Хоёр талбар л хангалттай. Үлдсэнийг нь дараа бөглөж болно.</p>
  <div class="fldlab">НЭР</div><div class="fld"><input placeholder="Батболд"></div>
  <div class="fldlab">УТАСНЫ ДУГААР</div><div class="fld"><span class="cc">+976</span><input inputmode="numeric" maxlength="8" placeholder="99XXXXXX"
    oninput="st.auth.phone=this.value.replace(/\\D/g,'');document.getElementById('rb').disabled=st.auth.phone.length<8"></div>
  <div class="fldlab">НУУЦ ҮГ (СОНГОХ)</div><div class="fld"><input type="password" placeholder="Хоосон орхивол SMS-ээр нэвтэрнэ"></div>
  <div class="whybox">Нууц үг оруулахгүй байж болно. Тэр тохиолдолд бүртгэл нь зөвхөн SMS кодоор нээгдэнэ — 55-аас дээш насны хэрэглэгчдэд илүү тохиромжтой.</div>`,
  foot:`<button class="btn" id="rb" ${st.auth.phone.length>=8?'':'disabled'} onclick="go('login_otp')">Бүртгүүлэх</button>
        <button class="btn ghost" onclick="go('login')">Бүртгэлтэй юу? Нэвтрэх</button>`}),

forgot:()=>({body:`
  <p class="eyebrow">Бүртгэл</p>
  <h2 class="q">Нууц үг мартсан</h2>
  <p class="sub">Утасны дугаараа оруулбал сэргээх код илгээнэ.</p>
  <div class="fldlab">УТАСНЫ ДУГААР</div>
  <div class="fld"><span class="cc">+976</span><input inputmode="numeric" maxlength="8" placeholder="99XXXXXX"
    oninput="st.auth.phone=this.value.replace(/\\D/g,'');document.getElementById('fb').disabled=st.auth.phone.length<8"></div>
  <div class="infobox"><b>Нууц үг сэргээхийг хүсэхгүй бол:</b> та ямар ч үед SMS кодоор шууд нэвтэрч болно. Нууц үг заавал биш.</div>`,
  foot:`<button class="btn" id="fb" ${st.auth.phone.length>=8?'':'disabled'} onclick="go('login_otp')">Сэргээх код авах</button>
        <button class="btn ghost" onclick="st.auth.method='sms';go('login_sms')">SMS кодоор шууд нэвтрэх</button>`}),

/* ---------------- БҮРТГЭЛ ---------------- */
account:()=>({body:`
  <p class="eyebrow">Миний бүртгэл</p>
  <h2 class="q" style="margin-bottom:6px">${prof().name}</h2>
  <p class="sub" style="margin-bottom:16px">${st.auth.phone?'+976 '+st.auth.phone:prof().phone} · ${st.sub.plan?PLANS.find(p=>p.id===st.sub.plan).name+' багц идэвхтэй':'Багц аваагүй'}</p>
  ${st.sub.plan&&st.sub.plan!=='free'?`<div class="bigstat ${st.sub.plan==='care'?'v':'ok'}" style="text-align:left;padding:16px">
    <div class="s1">${PLANS.find(p=>p.id===st.sub.plan).name} идэвхтэй</div>
    <div class="s2">${st.sub.plan==='board'?'3 талт онлайн зөвлөгөө авах эрхтэй.':st.sub.plan==='care'?'Зөвлөгөө, аялал, орчуулагч, дараах хяналт бүгд нээлттэй.':'Монгол эмчийн 1 удаагийн үнэлгээ авах эрхтэй.'} ${MK}</div>
  </div>`:`<button class="card" onclick="go('sub')"><div class="ic">${ICO.star}</div>
    <div class="bd"><div class="tt">Багц сонгох</div><div class="dd">Ирэхээсээ өмнө эмч нартай зөвлөлдөх</div></div>${CHEV}</button>`}
  <h2 class="q sm" style="margin-top:24px">Өвчтөний профайл</h2>
  <p class="sub" style="margin-bottom:14px">Нэг бүртгэлд олон хүн байж болно.</p>
  ${st.auth.profiles.map((p,i)=>`
    <button class="card ${st.auth.active===i?'sel':''}" onclick="st.auth.active=${i};render()" style="align-items:flex-start">
      <div class="ic" style="background:${st.auth.active===i?'#fff':'var(--wash)'}">${ICO.person}</div>
      <div class="bd">
        <div class="tt">${p.name} · ${p.rel}</div>
        <div class="dd">${p.age} · ${p.sex} · ${p.phone}</div>
        <div class="dd" style="margin-top:5px">Үндсэн зовиур: ${p.complaint}</div>
        <div class="dd" style="margin-top:3px">Бичиг баримт: ${p.docs} файл ${st.sub.plan&&st.sub.plan!=='free'?'· <b style="color:var(--pd)">Багц идэвхтэй</b>':'· Багцгүй'}</div>
      </div></button>`).join('')}
  <button class="card" onclick="addProfile()"><div class="ic">${ICO.plus}</div>
    <div class="bd"><div class="tt">Профайл нэмэх</div><div class="dd">Аав, ээж, хүүхэд, эхнэр/нөхөр, бусад</div></div>${CHEV}</button>
  <h2 class="q sm" style="margin-top:24px">Хадгалсан зүйлс</h2>
  <button class="card" onclick="go('after')"><div class="ic">${ICO.doc}</div>
    <div class="bd"><div class="tt">Бичиг баримтын архив</div><div class="dd">${prof().docs} файл · орчуулгатай</div></div>${CHEV}</button>
  <button class="card ${st.board.status?'':'lock'}" onclick="${st.board.status?"go('b_sent')":"startBoard()"}">
    <div class="ic">${ICO.board}</div><div class="bd"><div class="tt">Doctor Board зөвлөгөө ${st.board.status?'':LK}</div>
    <div class="dd">${st.board.status?BOARD_STATUS[Math.min(st.board.status,6)].t:'Хараахан захиалаагүй'}</div></div>${CHEV}</button>
  <div class="mockbar">Бүртгэлийн бүх дата зохиомол.</div>`,
  foot:`<button class="btn ghost" onclick="st.auth.in=false;st.sub.plan=null;go('s5',1)">Гарах (демо)</button>`}),

/* ---------------- БАГЦ ---------------- */
sub:()=>({body:`
  ${st.rfHits.length&&!st.rfDismissed?`<div class="emerg">
    <div class="e1">Та яаралтай байж болзошгүй шинж дурдсан</div>
    <div class="e2">Багц авахыг хүлээх шаардлагагүй. Эхлээд яаралтай тусламжид хандана уу.</div>
    <button class="btn red" style="margin-top:12px" onclick="fireRF(st.rfHits)">Яаралтай тусламж харах</button></div>`:''}
  <p class="eyebrow v">Багц</p>
  <h2 class="q">Шанхайд ирэхээсээ өмнө<br>ирэх шаардлагатай эсэхээ тодруул</h2>
  <p class="sub">Зардал гаргаж аялал төлөвлөхөөс өмнө бичиг баримт, зовиураа мэргэжлийн багт харуулна.</p>
  ${PLANS.map(p=>`
    <button class="plan ${st.sub.plan===p.id?'sel':''} ${p.hero?'hero':''}" onclick="choosePlan('${p.id}')">
      <div class="pt"><span class="pn">${p.name}</span>${p.hero?'<span class="pbadge">ХАМГИЙН ТҮГЭЭМЭЛ</span>':''}</div>
      <div class="pp">${p.price?T0(p.price):'Үнэгүй'} ${p.unit?`<small>/ ${p.unit}</small>`:''} ${p.price?MK:''}</div>
      <ul>${p.feats.map(f=>`<li class="${f[1]?'':'off'}">${f[0]}</li>`).join('')}</ul>
    </button>`).join('')}
  <div class="infobox"><b>Энэ нь эмнэлгийн албан цаг биш.</b> Харин Шанхайд ирэх эсэх шийдвэр гаргахад туслах урьдчилсан зөвлөгөө. Эмнэлгийн цаг захиалга нь тусад нь явна.</div>
  ${DISCL_SHORT}`,
  foot:`<button class="btn ghost" onclick="goBack()">Одоохондоо үнэгүй хувилбараар үргэлжлүүлэх</button>`}),

/* ---------------- DOCTOR BOARD ---------------- */
b_profile:()=>({body:`
  <p class="eyebrow v">Doctor Board · 1/5</p>
  <h2 class="q">Хэнд зориулж зөвлөгөө авах вэ?</h2>
  <p class="sub">Зөвлөгөөнд өвчтөн өөрөө эсвэл гэр бүлийн хүн нь оролцож болно.</p>
  ${st.auth.profiles.map((p,i)=>`
    <button class="card ${st.auth.active===i?'sel':''}" onclick="st.auth.active=${i};render()" style="align-items:flex-start">
      <div class="ic" style="background:${st.auth.active===i?'#fff':'var(--wash)'}">${ICO.person}</div>
      <div class="bd"><div class="tt">${p.name} · ${p.rel}</div>
      <div class="dd">${p.age} · ${p.sex}</div>
      <div class="dd" style="margin-top:4px">${p.complaint}</div></div></button>`).join('')}
  <button class="card" onclick="addProfile()"><div class="ic">${ICO.plus}</div>
    <div class="bd"><div class="tt">Шинэ профайл</div><div class="dd">Аав, ээж, хүүхэд, эхнэр/нөхөр, бусад</div></div>${CHEV}</button>`,
  foot:`<button class="btn vio" onclick="go('b_docs')">Үргэлжлүүлэх</button>`}),

b_docs:()=>({body:`
  <p class="eyebrow v">Doctor Board · 2/5</p>
  <h2 class="q">Бичиг баримтаа бэлдье</h2>
  <p class="sub">Эмч нар үүнийг урьдчилж уншина. Бүрэн байх тусам зөвлөгөө нарийвчлалтай болно.</p>
  ${BOARD_DOCS.map((d,i)=>`
    <div class="chkcard"><div class="chk ${st.board.docs[i]?'on':''}" onclick="st.board.docs[${i}]=!st.board.docs[${i}];render()" style="border:none;padding:0">
      <div class="bx">${st.board.docs[i]?TICK:''}</div>
      <div class="cb"><div class="cl">${d.t}</div><div class="cs">${d.s}</div></div></div></div>`).join('')}
  <div class="drop" onclick="addDoc()" style="margin-top:6px">${ICO.camera}<div class="dt">Файл нэмэх</div><div class="ds">Зураг эсвэл PDF ${MK}</div></div>
  ${st.docs.length?`<div class="whybox">${st.docs.length} файл хавсаргасан.</div>`:''}
  <div class="infobox"><b>Бүгд байх албагүй.</b> Байгаа зүйлээ өгөөд, дутууг нь эмч нар зөвлөгөөн дээр асууна.</div>`,
  foot:`<button class="btn vio" ${st.board.docs.some(Boolean)?'':'disabled'} onclick="go('b_summary')">Үргэлжлүүлэх</button>
        <button class="btn ghost" onclick="go('b_summary')">Одоохондоо бичиггүй үргэлжлүүлэх</button>`}),

b_summary:()=>({body:`
  <p class="eyebrow v">Doctor Board · 3/5</p>
  <h2 class="q">Зовиурын хураангуй</h2>
  <p class="sub">Эмч нарт ингэж хүрнэ. Буруу зүйл байвал засаарай.</p>
  <div class="sumcard">${summary()}</div>
  <div class="rows" style="margin-top:16px">
    <div class="row"><div class="k">Өвчтөн</div><div class="v">${prof().name} · ${prof().rel} · ${prof().age}</div></div>
    <div class="row"><div class="k">Бичиг</div><div class="v">${st.board.docs.filter(Boolean).length}/3 төрөл · ${st.docs.length} файл</div></div>
    <div class="row"><div class="k">Санал болгосон</div><div class="v">${HOSPITALS[st.hospital??0].dept}</div></div>
  </div>
  ${DISCL_SHORT}`,
  foot:`<button class="btn vio" onclick="go('b_time')">Зөв байна</button><button class="btn ghost" onclick="go('s1')">Зовиур засах</button>`}),

b_time:()=>({body:`
  <p class="eyebrow v">Doctor Board · 4/5</p>
  <h2 class="q">Тохиромжтой цагаа сонгоно уу</h2>
  <p class="sub">Улаанбаатарын цагаар. Гурван талын цагийг тулгаад баталгаажуулна. ${MK}</p>
  ${BOARD_TIMES.map((t,i)=>`<button class="card ${st.board.time===i?'sel':''}" onclick="st.board.time=${i};render()">
    <div class="ic">${ICO.clock}</div><div class="bd"><div class="tt">${t}</div><div class="dd">Ойролцоогоор 30–40 минут</div></div>${CHEV}</button>`).join('')}
  <div class="whybox">Сонгосон цаг баталгаа биш — Хятад эмчийн хуваарьтай тулгасны дараа эцэслэнэ. Таарахгүй бол өөр хувилбар санал болгоно.</div>`,
  foot:`<button class="btn vio" ${st.board.time!==null?'':'disabled'} onclick="go('b_channel')">Үргэлжлүүлэх</button>`}),

b_channel:()=>({body:`
  <p class="eyebrow v">Doctor Board · 5/5</p>
  <h2 class="q">Хэрхэн холбогдох вэ?</h2>
  <p class="sub">Дараа нь солиж болно.</p>
  ${CHANNELS.map(c=>`<button class="card ${st.board.channel===c.id?'sel':''}" onclick="st.board.channel='${c.id}';render()">
    <div class="ic">${ICO[c.ic]}</div><div class="bd"><div class="tt">${c.t}</div><div class="dd">${c.d}</div></div>${CHEV}</button>`).join('')}
  ${st.board.channel==='wechat'?`<div class="infobox"><b>WeChat нь эмнэлгийн шууд суваг биш.</b> Танай компанийн эмч/координатортой холбогдох суваг.
    <div style="margin-top:10px"><button class="chip sm" onclick="go('wechat')">WeChat холболт тохируулах ›</button></div></div>`:''}
  <div class="whybox">Интернэт тасарвал бид автоматаар утасны дуудлага руу шилжинэ.</div>`,
  foot:`<button class="btn vio" ${st.board.channel?'':'disabled'} onclick="st.board.status=0;go('b_sent')">Зөвлөгөөний хүсэлт илгээх</button>`}),

b_sent:()=>({body:`
  <p class="eyebrow v">Doctor Board</p>
  <h2 class="q" style="margin-bottom:14px">Зөвлөгөөний хүсэлт</h2>
  ${st.board.status>=4?`<div class="bigstat ok"><div class="s1">Зөвлөгөөний цаг баталгаажлаа</div>
      <div class="s2">${BOARD_TIMES[st.board.time??1]} · ${CHANNELS.find(c=>c.id===(st.board.channel||'app')).t} ${MK}</div></div>`
   :`<div class="bigstat v"><div class="s1">Манай баг эмч нарын цагийг тулгаж байна</div>
      <div class="s2">Ихэвчлэн 4–12 цагийн дотор хариу гарна. ${MK}</div></div>`}
  <div class="tl">${BOARD_STATUS.map((s,i)=>`<div class="tli ${i<st.board.status?'done':i===st.board.status?'now':''}">
    <div class="n">${i<st.board.status?'✓':i+1}</div><div class="tx"><div class="t1">${s.t}</div><div class="t2">${s.d}</div></div></div>`).join('')}</div>
  ${st.board.status>=4?`<button class="btn" style="margin-top:16px" onclick="go('b_confirm')">Уулзалтын дэлгэрэнгүй</button>`:''}
  <div class="whybox"><b>Хүлээх шаардлагагүй.</b> Аппаа хааж болно — хариу гармагц SMS ирнэ.</div>`,
  foot:`<button class="btn hollow" onclick="st.board.status=Math.min(6,st.board.status+1);if(st.board.status===6&&!st.board.outcome)st.board.outcome='come';render()">▶ Дараагийн статус (демо)</button>`}),

b_confirm:()=>({body:`
  <p class="eyebrow v">Doctor Board</p>
  <h2 class="q" style="margin-bottom:8px">Зөвлөгөөний цаг баталгаажлаа</h2>
  <p class="sub">${BOARD_TIMES[st.board.time??1]} · Улаанбаатарын цагаар ${MK}</p>
  <h2 class="q sm" style="margin-top:6px">Оролцогчид</h2>
  <div class="party"><div class="av" style="background:var(--red)">陈</div>
    <div><div class="pn">Чэн Юэ эмч ${MK}</div><div class="pr">Манай компанийн Хятад эмч · Гастроэнтерологи</div></div></div>
  <div class="party"><div class="av" style="background:var(--p)">Б</div>
    <div><div class="pn">Б. Оюунаа эмч ${MK}</div><div class="pr">Манай компанийн Монгол эмч / координатор</div></div></div>
  <div class="party"><div class="av" style="background:var(--blue)">${prof().name[0]}</div>
    <div><div class="pn">${prof().name} · ${prof().rel}</div><div class="pr">Өвчтөн эсвэл гэр бүлийн хүн</div></div></div>
  <h2 class="q sm" style="margin-top:22px">Холбогдох суваг</h2>
  <button class="card" onclick="go('wechat')"><div class="ic">${ICO[CHANNELS.find(c=>c.id===(st.board.channel||'app')).ic]}</div>
    <div class="bd"><div class="tt">${CHANNELS.find(c=>c.id===(st.board.channel||'app')).t}</div>
    <div class="dd">Тохируулах, солих</div></div>${CHEV}</button>
  <div class="infobox"><b>Энэ бол Хятадын эмнэлэгтэй хийх уулзалт биш.</b> Манай компанийн эмч нар таны бичиг баримт, зовиурыг хамт үзэж, Шанхайд ирэх шаардлагатай эсэхэд урьдчилсан дүгнэлт өгнө.</div>
  ${DISCL_SHORT}`,
  foot:`<button class="btn vio" onclick="st.board.status=6;if(!st.board.outcome)st.board.outcome='come';go('b_outcome')">▶ Зөвлөгөө дууссан (демо)</button>`}),

b_outcome:()=>{const o=OUTCOMES[st.board.outcome||'come'];return{body:`
  <p class="eyebrow v">Doctor Board · Үр дүн</p>
  <div class="bigstat ${o.tone==='ok'?'ok':o.tone==='v'?'v':''}" style="text-align:left;padding:18px;margin-top:10px">
    <div class="s1">${o.t}</div><div class="s2">${o.c} ${MK}</div></div>
  <h2 class="q sm">Эмч нарын тэмдэглэл</h2>
  <div class="rows">${o.pts.map(p=>`<div class="row"><div class="k">•</div><div class="v" style="font-weight:700">${p}</div></div>`).join('')}</div>
  <div class="chips" style="margin-bottom:8px">
    ${Object.keys(OUTCOMES).map(k=>`<button class="chip sm ${st.board.outcome===k?'sel':''}" onclick="st.board.outcome='${k}';render()">${({come:'Ирэх',tests:'Шинжилгээ',watch:'Хянах',emerg:'Яаралтай'})[k]}</button>`).join('')}</div>
  <p class="sub" style="font-size:12.5px">↑ Прототипийн туршилт: 4 үр дүнг сольж, дараагийн алхам хэрхэн өөрчлөгдөхийг үзнэ үү.</p>
  ${DISCL_SHORT}`,
  foot:o.cta.map(c=>`<button class="${c[2]}" onclick="${c[1]==='__call'?"alert('Прототип: 103 руу залгах')":c[1]==='__map'?"alert('Прототип: ойрын яаралтай тусламж')":`go('${c[1]}')`}">${c[0]}</button>`).join('')};},

wechat:()=>{const w=WECHAT_STATES[st.board.wechat];return{body:`
  <p class="eyebrow">Холболт</p>
  <h2 class="q">WeChat / Дуудлагын холболт</h2>
  <div class="bigstat ${w.c==='p'?'ok':w.c==='blue'?'v':''}" style="text-align:left;padding:17px">
    <div class="s1">${w.t}</div><div class="s2">${w.d} ${MK}</div></div>
  ${st.board.wechat===1?`<div style="background:#fff;border:3px solid var(--ink-d);border-radius:22px;padding:22px;text-align:center;margin-bottom:14px">
    <div style="width:150px;height:150px;margin:0 auto;background:
      repeating-linear-gradient(0deg,var(--ink-d) 0 8px,#fff 8px 16px),
      repeating-linear-gradient(90deg,var(--ink-d) 0 8px,#fff 8px 16px);
      background-blend-mode:difference;border-radius:8px"></div>
    <div style="font-size:13.5px;font-weight:800;color:var(--muted);margin-top:12px;line-height:1.5">WeChat → Scan → энэ кодыг уншуулна ${MK}</div></div>`:''}
  <div class="infobox"><b>WeChat нь эмнэлэгтэй шууд холбогдох суваг биш.</b> Танай компанийн эмч, координатортой зөвлөгөө хийх суваг. Хятадын эмнэлгийн албан цаг эсвэл эмнэлгийн шууд дуудлага гэж ойлгож болохгүй.</div>
  <div class="whybox">WeChat ажиллахгүй бол апп доторх видео дуудлага эсвэл утсаар холбогдох хувилбар санал болгоно.</div>
  <h2 class="q sm" style="margin-top:20px">Сувгаа сонгох</h2>
  <button class="btn" onclick="st.board.wechat=1;st.board.channel='wechat';render()">WeChat QR авах</button>
  <button class="btn hollow" onclick="st.board.channel='app';go('b_confirm')">Апп доторх видео дуудлага сонгох</button>
  <button class="btn hollow" onclick="st.board.channel='phone';go('b_confirm')">Утасны дуудлага сонгох</button>`,
  foot:`<button class="btn ghost" onclick="st.board.wechat=(st.board.wechat+1)%5;render()">▶ Дараагийн холболтын төлөв (демо)</button>`};},

checklist:()=>({body:`
  <p class="eyebrow v">Монголд хийх шинжилгээ</p>
  <h2 class="q">Шинжилгээний шалгах хуудас</h2>
  <p class="sub">Эмч нарын санал болгосон жагсаалт. Хариуг оруулбал нэмэлт төлбөргүй дахин үнэлнэ. ${MK}</p>
  ${TESTS.map((t,i)=>`<div class="chkcard"><div class="chk ${st.tests[i]?'on':''}" onclick="st.tests[${i}]=!st.tests[${i}];render()" style="border:none;padding:0">
    <div class="bx">${st.tests[i]?TICK:''}</div><div class="cb"><div class="cl">${t.t}</div><div class="cs">${t.s}</div></div></div></div>`).join('')}
  <div class="whybox"><b>${st.tests.filter(Boolean).length}/3 өгсөн.</b> Бүгдийг өгсний дараа хариуг оруулж, дахин зөвлөгөө хүсэх боломжтой.</div>
  <div class="infobox">Аяллын төлөвлөгөө одоохондоо түгжээтэй. Шинжилгээний хариу гарсны дараа эмч нар дахин үнэлж, ирэх шаардлагатай эсэхийг тодруулна.</div>
  ${DISCL_SHORT}`,
  foot:`<button class="btn" ${st.tests.every(Boolean)?'':'disabled'} onclick="go('s1c')">Хариу оруулах</button>
        <button class="btn ghost" onclick="alert('Прототип: PDF болгон татах')">Жагсаалтыг татаж авах</button>`}),

/* ---------------- ЗАХИАЛГА ---------------- */
s6:()=>{const h=HOSPITALS[st.hospital??0];return{body:`
  <p class="eyebrow">Захиалгын хүсэлт</p>
  <h2 class="q">Мэдээллээ шалгана уу</h2>
  <div class="rows">
    <div class="row"><div class="k">Эмнэлэг</div><div class="v">${h.mn}<div style="font-weight:700;color:var(--muted);font-size:13px;margin-top:3px">${h.cn}</div></div></div>
    <div class="row"><div class="k">Тасаг</div><div class="v">${h.dept}</div></div>
    <div class="row"><div class="k">Өвчтөн</div><div class="v">${st.auth.in?prof().name+' · '+prof().rel:(st.who==='self'?'Өөрөө':relName())}${st.answers.age?' · '+st.answers.age:''}</div></div>
    <div class="row"><div class="k">Зовиур</div><div class="v" style="font-weight:700">${shortComplaint()}</div></div>
    <div class="row"><div class="k">Бичиг</div><div class="v">${st.docs.length?st.docs.length+' файл':'Байхгүй'}</div></div>
    <div class="row"><div class="k">Ойролцоо үнэ</div><div class="v">${h.price} ${MK}</div></div>
    ${st.board.outcome==='come'?`<div class="row"><div class="k">Doctor Board</div><div class="v" style="color:var(--pd)">Зөвлөгөө дууссан · «ирэх нь зүйтэй»</div></div>`:''}
  </div>
  <div class="whybox"><b>Анхаарна уу:</b> Энэ бол шууд баталгаажсан цаг биш. Хятадын 3А эмнэлгүүд гадаад иргэний цагийг гараар шалгадаг тул манай баг 24 цагийн дотор цагийн боломж мэдэгдэнэ. Урьдчилгаа төлбөр одоо авахгүй.</div>
  ${DISCL_SHORT}`,
  foot:`<button class="btn" onclick="requireAuth('s9')">Хүсэлт илгээх${st.auth.in?'':' · нэвтрэх шаардана'}</button>
        <button class="btn ghost" onclick="go('s5')">Өөр эмнэлэг сонгох</button>`};},

s9:()=>({body:`
  <div style="text-align:center;padding-top:32px">
    <div style="width:92px;height:92px;border-radius:30px;background:var(--p);border-bottom:5px solid var(--pd);display:grid;place-items:center;margin:0 auto 24px">
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5 10-11"/></svg></div>
    <h2 class="q" style="margin:0 0 12px">Хүсэлт илгээгдлээ</h2>
    <p class="sub" style="margin:0 auto 6px;max-width:290px">Манай баг эмнэлэгтэй холбогдож, <b style="color:var(--ink-d)">24 цагийн дотор</b> цагийн боломжийг мэдэгдэнэ.</p></div>
  <div class="rows" style="margin-top:24px">
    <div class="row"><div class="k">Захиалга №</div><div class="v">SH-26072-0418 ${MK}</div></div>
    <div class="row"><div class="k">Эмнэлэг</div><div class="v">${HOSPITALS[st.hospital??0].mn}</div></div>
    <div class="row"><div class="k">Мэдэгдэх</div><div class="v">${st.auth.phone?'+976 '+st.auth.phone:prof().phone} · SMS + апп</div></div></div>`,
  foot:`<button class="btn" onclick="go('s10')">Захиалгын явц харах</button>`}),

s10:()=>({body:`
  <p class="eyebrow">SH-26072-0418</p>
  <h2 class="q" style="margin-bottom:16px">Захиалгын явц</h2>
  ${st.statusStep>=4?`<div class="bigstat ok"><div class="s1">Цаг баталгаажлаа</div><div class="s2">2026.08.11, Мягмар 09:30 ${MK}<br>消化科 · 3-р давхар, 12-р кабинет</div></div>`
   :st.statusStep===3?`<div class="bigstat"><div class="s1">2 цагийн хувилбар ирлээ</div><div class="s2">Аль нэгийг сонгоно уу.</div></div>`
   :`<div class="bigstat"><div class="s1">Хүлээгдэж байна</div><div class="s2">Дунджаар 6–18 цагийн дотор хариу гардаг. ${MK}</div></div>`}
  <div class="tl">${STATUS.map((s,i)=>`<div class="tli ${i<st.statusStep?'done':i===st.statusStep?'now':''}">
    <div class="n">${i<st.statusStep?'✓':i+1}</div><div class="tx"><div class="t1">${s.t}</div><div class="t2">${s.d}</div></div></div>`).join('')}</div>
  ${st.statusStep===3?`<p class="sub" style="margin:20px 0 10px;font-size:15px;color:var(--ink-d)">Санал болгосон цаг ${MK}</p>
    <button class="card" onclick="st.statusStep=4;render()"><div class="bd"><div class="tt">08.11 Мягмар · 09:30</div><div class="dd">Ли Вэй эмч · 消化科 · ¥600</div></div>${CHEV}</button>
    <button class="card" onclick="st.statusStep=4;render()"><div class="bd"><div class="tt">08.13 Пүрэв · 14:00</div><div class="dd">Жан Мин эмч · 消化科 · ¥450</div></div>${CHEV}</button>`:''}
  ${st.statusStep>=4?`<button class="btn" style="margin-top:16px" onclick="go('trip')">Аяллын төлөвлөгөө үүсгэх</button>`:''}`,
  foot:`<button class="btn hollow" onclick="st.statusStep=Math.min(4,st.statusStep+1);render()">▶ Дараагийн статус (демо)</button>`}),

/* ---------------- АЯЛАЛ ---------------- */
trip:()=>{
  if(!tripUnlocked()){
    const o=st.board.outcome;
    return {body:`
      <div style="text-align:center;padding-top:26px">
        <div style="width:84px;height:84px;border-radius:28px;background:#E8ECEA;display:grid;place-items:center;margin:0 auto 20px">${ICO.lockBig}</div>
        <h2 class="q" style="margin:0 0 10px">Аяллын төлөвлөгөө түгжээтэй</h2>
        <p class="sub" style="max-width:300px;margin:0 auto 20px">
          ${o==='tests'?'Эмч нар эхлээд Монголд нэмэлт шинжилгээ өгөхийг зөвлөсөн. Хариу гарсны дараа энэ хэсэг нээгдэнэ.'
           :o==='watch'?'Эмч нар одоогоор Шанхай явах шаардлагагүй гэж үзсэн. Хяналтын төлөвлөгөөгөөр удирдана.'
           :o==='emerg'?'Эхлээд яаралтай тусламж авна уу. Тогтворжсоны дараа бид дахин холбогдоно.'
           :'Зардал гаргаж аялал төлөвлөхөөс өмнө ирэх шаардлагатай эсэхээ эмч нартай тодруулна уу.'}</p></div>
      <h2 class="q sm">Урьдчилан үзэх</h2>
      <p class="sub" style="margin-bottom:12px">Нээгдсэн үед доорх алхмууд идэвхжинэ.</p>
      ${['Эмнэлгийн цаг','Виз, бичиг баримт','Нислэг','Байрлах газар','Нисэх буудлаас угтах','Орчуулагч']
        .map((t,i)=>`<div class="tstep" style="opacity:.55;cursor:default"><div class="sn">${i+1}</div>
          <div class="sb"><div class="st1">${t}</div><div class="st2">Түгжээтэй</div></div></div>`).join('')}
      <div class="whybox"><b>Яагаад ингэж хийсэн бэ:</b> Аялал төлөвлөх нь хамгийн их зардалтай алхам. Эмч нарын дүгнэлтээс өмнө үүнийг нээвэл хэрэглэгч шаардлагагүй зардал гаргах эрсдэлтэй.</div>`,
      foot: o==='tests'?`<button class="btn" onclick="go('checklist')">Шинжилгээний шалгах хуудас</button>`
           :o==='watch'?`<button class="btn" onclick="go('after')">Хяналтын төлөвлөгөө</button>`
           :o==='emerg'?`<button class="btn red" onclick="alert('Прототип: 103 руу залгах')">103 руу залгах</button>`
           :`<button class="btn vio" onclick="startBoard()">Эмч нартай зөвлөлдөх</button>`};
  }
  const b=budget(),t=st.trip;
  return{body:`
  <div class="budget">
    <div class="bl">Нийт төсөв (ойролцоо)</div>
    <div class="bv">${T0(b.total)}</div>
    <div class="bs">${b.chosen}/4 сонголт · ≈ ¥${Math.round(b.total/RATE).toLocaleString()} ${MK}</div></div>
  ${st.sub.plan==='care'?`<div style="background:var(--vio-soft);border:2px solid var(--vio-bd);border-radius:14px;padding:11px 13px;margin:12px 0 6px;font-size:13px;font-weight:800;color:var(--vio-d)">Аяллын дэмжлэг багц идэвхтэй · орчуулагчийн тэргүүн ээлж нээлттэй</div>`
   :`<div style="background:var(--p-soft);border:2px solid var(--p-bd);border-radius:14px;padding:11px 13px;margin:12px 0 6px;font-size:13px;font-weight:800;color:var(--pd)">Doctor Board идэвхтэй · зөвлөгөө дууссан</div>`}
  <h2 class="q sm" style="margin-top:14px">Аяллын төлөвлөгөө</h2>
  <p class="sub" style="margin-bottom:14px">08.11 Мягмар, 09:30 цагийн үзлэгт хүрэхээр тооцов.</p>
  ${tstep(0,'Doctor Board зөвлөгөө дууссан',true,'«Шанхайд ирж үзүүлэх нь зүйтэй»',T0(b.board),'зөвлөгөө',"go('b_outcome')")}
  ${tstep(1,'Эмнэлгийн цаг',true,'08.11 Мягмар 09:30 · '+HOSPITALS[st.hospital??0].dept,T0(b.hospital),'үзлэг',"go('s10')")}
  ${tstep(2,'Виз, бичиг баримт',t.visa.every(Boolean),t.visa.filter(Boolean).length+'/4 бэлэн','','',"openVisa()")}
  ${tstep(3,'Нислэг',t.flight!==null,t.flight!==null?FLIGHTS[t.flight].t:'Сонгоогүй',t.flight!==null?T0(FLIGHTS[t.flight].p):'','ирэх+буцах',"openPick('flight')")}
  ${tstep(4,'Байрлах газар',t.hotel!==null,t.hotel!==null?HOTELS[t.hotel].t+' · '+t.nights+' хоног':'Сонгоогүй',t.hotel!==null?T0(HOTELS[t.hotel].p*t.nights):'',t.nights+' хоног',"openPick('hotel')")}
  ${tstep(5,'Нисэх буудлаас угтах',t.pickup!==null,t.pickup!==null?PICKUP[t.pickup].t:'Сонгоогүй',t.pickup!==null?T0(PICKUP[t.pickup].p):'',"","openPick('pickup')")}
  ${tstep(6,'Орчуулагч',t.interp!==null,t.interp!==null?INTERP[t.interp].t:(st.sub.plan==='care'?'Тэргүүн ээлж нээлттэй':'Сонгоогүй (заавал биш)'),t.interp!==null?T0(INTERP[t.interp].p):'','4 цаг',"openPick('interp')")}
  <div class="whybox"><b>Төсвийн задаргаа</b> ${MK}<br>
    Зөвлөгөө ${T0(b.board)} · Үзлэг ${T0(b.hospital)} · Нислэг ${T0(b.flight)} · Байр ${T0(b.hotel)} · Угтах ${T0(b.pickup)} · Орчуулагч ${T0(b.interp)}<br>
    <span style="color:var(--muted)">Ханш 1¥ ≈ ₮${RATE}. Эм, шинжилгээ, хоолны зардал ороогүй.</span></div>`,
  foot:`<button class="btn" ${tripDone()?'':'disabled'} onclick="go('tripmode')">${tripDone()?'Төлөвлөгөө бэлэн — аяллын горим':'Виз, нислэг, байр, угтахыг гүйцээнэ үү'}</button>`};},

tripmode:()=>({body:`
  <div class="tmhead"><div class="h1">Аяллын горим · 2 дахь өдөр</div>
    <div class="h2">Өнөөдөр 09:30 — эмнэлгийн үзлэг</div>
    <div class="h3">Буудлаас 25 мин · 08:45-д гарахыг зөвлөж байна</div></div>
  <div class="bigcn"><div class="lbl">Таксинд үзүүлэх</div>
    <div class="cn1">${HOSPITALS[st.hospital??0].cn}</div>
    <div class="cn2">${HOSPITALS[st.hospital??0].addr}</div>
    <div style="font-size:12.5px;font-weight:700;color:var(--muted);margin-top:12px">${HOSPITALS[st.hospital??0].mn} ${HOSPITALS[st.hospital??0].vAddr?VF:MK}</div></div>
  <button class="card" onclick="alert('Прототип: офлайн газрын зураг')"><div class="ic">${ICO.map}</div>
    <div class="bd"><div class="tt">Газрын зураг (офлайн)</div><div class="dd">Интернэтгүй ажиллана</div></div>${CHEV}</button>
  <h2 class="q sm" style="margin-top:20px">Хурдан фраз</h2>
  <p class="sub" style="margin-bottom:12px">Дарж чангаар сонсгоно.</p>
  ${PHRASES.map(p=>`<button class="phrase" onclick="alert('Прототип: аудио — ${p.cn}')">
    <div><div class="pm">${p.mn}</div><div class="pc">${p.cn}</div><div class="pp">${p.pp}</div></div>
    <div class="spk">${ICO.spk}</div></button>`).join('')}
  <button class="btn orange" style="margin-top:16px" onclick="alert('Прототип: орчуулагч руу шууд залгах')">Орчуулагч дуудах (SOS)</button>
  <div class="whybox">Энэ горимд бүх зүйл <b>офлайн</b> ажиллана. ${st.sub.plan==='care'?'Аяллын дэмжлэг багцад офлайн багц бүрэн орсон.':'Офлайн багц нь Аяллын дэмжлэг багцад бүрэн орно. '+LK}</div>`,
  foot:`<button class="btn hollow" onclick="go('after')">Эмчилгээний дараах хэсэг →</button>`}),

after:()=>({body:`
  <p class="eyebrow">Эмчилгээний дараа</p>
  <h2 class="q">Таны архив</h2>
  <p class="sub">Бүх бичиг баримт, эмийн заавар нэг дор. Монгол орчуулгатай.</p>
  ${!st.auth.in?`<div class="card lock" onclick="requireAuth('after')" style="cursor:pointer">
    <div class="ic">${ICO.lock}</div><div class="bd"><div class="tt">Архив хадгалахад нэвтрэх шаардана ${LK}</div>
    <div class="dd">Нэвтэрснээр бичиг баримт, сануулга хадгалагдана</div></div>${CHEV}</div>`:''}
  <button class="card" onclick="alert('Прототип: орчуулсан бичиг')"><div class="ic">${ICO.doc}</div>
    <div class="bd"><div class="tt">Оношийн дүгнэлт</div><div class="dd">08.11 · 中文 + Монгол орчуулга ✓ ${MK}</div></div>${CHEV}</button>
  <button class="card" onclick="alert('Прототип: шинжилгээний хариу')"><div class="ic">${ICO.doc}</div>
    <div class="bd"><div class="tt">Цусны шинжилгээ</div><div class="dd">08.11 · Орчуулга ✓ ${MK}</div></div>${CHEV}</button>
  <h2 class="q sm" style="margin-top:24px">Эмийн хуваарь ${st.auth.in?'':LK}</h2>
  <p class="sub" style="margin-bottom:12px">Өнөөдөр · 8 сарын 14 ${MK}</p>
  ${[['Урсодезоксихолын хүчил 250мг','Өглөө, оройд · хоолны дараа'],['Витамин Е 100мг','Өдөрт 1 удаа']].map((m,i)=>`
    <div class="chkcard"><div class="chk ${st.meds[i]?'on':''}" onclick="${st.auth.in?`st.meds[${i}]=!st.meds[${i}];render()`:`requireAuth('after')`}" style="border:none;padding:0">
      <div class="bx">${st.meds[i]?TICK:''}</div><div class="cb"><div class="cl">${m[0]}</div><div class="cs">${m[1]}</div></div></div></div>`).join('')}
  <h2 class="q sm" style="margin-top:24px">Хяналтын үзлэг</h2>
  <button class="card ${hasBoard()?'':'lock'}" onclick="${hasBoard()?"alert('Прототип: онлайн үзлэгийн цаг')":"go('sub')"}">
    <div class="ic">${ICO.video}</div><div class="bd"><div class="tt">Онлайн үзлэг захиалах ${hasBoard()?'':LK}</div>
    <div class="dd">Манай эмч нартай · орчуулагчтай ${MK}</div></div>${CHEV}</button>
  <button class="card" onclick="alert('Прототип: давтан үзлэгийн төлөвлөгөө')"><div class="ic">${ICO.plane}</div>
    <div class="bd"><div class="tt">3 сарын дараах давтан үзлэг</div><div class="dd">11 сард · төлөвлөгөө урьдчилан үүсгэх</div></div>${CHEV}</button>
  ${DISCL_SHORT}
  <div class="mockbar">Энэ хэсгийн бүх дата зохиомол. MVP-ийн 3-р үе шатанд ордог.</div>`,
  foot:`<button class="btn ghost" onclick="resetAll()">Эхнээс нь дахин үзэх</button>`})

});
