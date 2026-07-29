/* ======================================================================
   ДЭЛГЭЦҮҮД — A хэсэг
   Onboarding → зовиур → асуулт → хураангуй → эмнэлгийн санал
   ====================================================================== */
const SCREENS = {

lang:()=>({body:`
  <div style="text-align:center;padding-top:22px">
    <div style="width:84px;height:84px;border-radius:28px;background:var(--p);border-bottom:5px solid var(--pd);display:grid;place-items:center;margin:0 auto 20px">
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M12 21s7-5.4 7-10.6A7 7 0 0 0 5 10.4C5 15.6 12 21 12 21z"/><path d="M9.5 10.5h5M12 8v5"/></svg></div>
    <h2 class="q" style="margin:0 0 8px">Хэлээ сонгоно уу</h2>
    <p class="sub" style="margin-bottom:22px">选择语言 · Choose language</p></div>
  ${[['mn','Монгол','Үндсэн хэл'],['cn','中文','简体中文'],['en','English','English']].map(l=>`
    <button class="card ${st.lang===l[0]?'sel':''}" onclick="st.lang='${l[0]}';render()">
      <div class="bd"><div class="tt">${l[1]}</div><div class="dd">${l[2]}</div></div>${CHEV}</button>`).join('')}
  ${st.lang!=='mn'?`<div class="mockbar">Прототипт зөвхөн монгол хувилбар бэлэн.</div>`:
   `<div class="whybox"><b>MVP-ийн шийдвэр:</b> интерфейс монголоор. Хятад, англи нь <b>гаралтад</b> — таксинд үзүүлэх хаяг, эмчид үзүүлэх зовиурын товч, бичиг баримтын орчуулга.</div>`}`,
  foot:`<button class="btn" onclick="go('intent')">Үргэлжлүүлэх</button>`}),

intent:()=>({body:`
  <p class="eyebrow">Тавтай морил</p>
  <h2 class="q">Та юунд туслах вэ?</h2>
  <p class="sub">Хамгийн ойрхон нэгийг сонгоно уу. Дараа нь солиж болно.</p>
  ${[['treat','stet','Эмчилгээ хайж байна','Зовиураа хэлээд тохирох эмнэлэг, тасаг олох'],
     ['board','board','Ирэх эсэхээ шийдэж чадахгүй байна','Манай эмч нартай онлайнаар урьдчилж зөвлөлдөх'],
     ['trip','plane','Цаг захиалсан, аялал төлөвлөх','Виз, нислэг, байр, угтах'],
     ['interp','chat','Орчуулагч, хэлний тусламж','Эмнэлэг дээр дагалдах орчуулагч']]
   .map(o=>`<button class="card ${st.intent===o[0]?'sel':''}" onclick="st.intent='${o[0]}';render()">
      <div class="ic">${ICO[o[1]]}</div><div class="bd"><div class="tt">${o[2]}</div><div class="dd">${o[3]}</div></div>${CHEV}</button>`).join('')}
  <div class="note">Бүртгүүлэх шаардлагагүй. Эмнэлгийн санал авах хүртэл ямар ч мэдээлэл хадгалахгүй.</div>`,
  foot:`<button class="btn" ${st.intent?'':'disabled'} onclick="routeIntent()">Эхлэх</button>`}),

s0:()=>({body:`
  <p class="eyebrow">Эмчилгээ хайх</p>
  <h2 class="q">Хэнд туслах гэж байна вэ?</h2>
  <p class="sub">Зөв эмнэлэг, зөв тасаг санал болгоход ашиглана.</p>
  <button class="card ${st.who==='self'?'sel':''}" onclick="st.who='self';st.rel=null;st.relIdx=null;render()">
    <div class="ic">${ICO.person}</div><div class="bd"><div class="tt">Өөртөө</div><div class="dd">Зовиураа өөрөө хэлнэ</div></div>${CHEV}</button>
  <button class="card ${st.who==='other'?'sel':''}" onclick="st.who='other';render()">
    <div class="ic">${ICO.people}</div><div class="bd"><div class="tt">Өөр хүнд</div><div class="dd">Гэр бүл, ах дүү, найз</div></div>${CHEV}</button>
  ${st.who==='other'?`<p class="sub" style="margin:20px 0 10px;font-size:15px">Хэнд вэ?</p>
    <div class="chips">${[['parent','Аав'],['parent','Ээж'],['child','Хүүхэд'],['spouse','Эхнэр / нөхөр'],['sib','Ах дүү'],['other','Бусад']]
      .map((r,i)=>`<button class="chip ${st.relIdx===i?'sel':''}" onclick="st.rel='${r[0]}';st.relIdx=${i};render()">${r[1]}</button>`).join('')}</div>`:''}`,
  foot:`<button class="btn" ${st.who&&(st.who==='self'||st.rel)?'':'disabled'} onclick="go('s1')">Үргэлжлүүлэх</button>`}),

s1:()=>({body:`
  <h2 class="q">${T.Q('Юу зовиурлаж байна вэ?','Түүнд юу зовиурлаж байна вэ?')}</h2>
  <p class="sub">Аль нэгээр нь хэлээрэй. Хэдийг ч ашиглаж болно.</p>
  ${row('s1a',ICO.body,'Биеэсээ заах','Зураг дээр дарж сонгоно',pickedCount()?pickedRegions().length+' хэсэг · '+pickedCount()+' шинж':'')}
  ${row('s1b',ICO.chat,'Өөрөө хэлэх','Монголоор бичих эсвэл ярих',st.text.trim()?'Бичсэн ✓':'')}
  ${row('s1c',ICO.doc,'Бичиг баримт оруулах','Онош, шинжилгээний хариу',st.docs.length?st.docs.length+' файл ✓':'')}
  <button class="btn ghost" onclick="bmList()">Тасгийн жагсаалтаас өөрөө сонгох ›</button>`,
  foot:`<button class="btn" ${anyInput()?'':'disabled'} onclick="startQ()">Үргэлжлүүлэх</button>`}),

s1a:()=>({body:bodyMapScreen(), foot:bodyMapFoot()}),

s1b:()=>({body:`
  <h2 class="q">${T.Q('Зовиураа өөрийнхөөрөө хэлээрэй','Түүний зовиурыг бичээрэй')}</h2>
  <p class="sub">Эмнэлгийн үг хэрэглэх шаардлагагүй.</p>
  <textarea placeholder="Жишээ: «Гурав хоног гэдэс маань дээд талдаа өвдөж, хоол идсэний дараа муудаж байна»" oninput="st.text=this.value">${st.text}</textarea>
  <div class="microw"><button class="mic" id="micbtn" onclick="toggleMic()">${ICO.mic}</button>
    <div class="mtxt" id="mictxt">Бичихэд хэцүү бол<br>дарж ярина уу. ${MK}</div></div>
  ${st.sttShown?`<div class="extract"><b>Ярианаас буулгалаа.</b> ${MK}<br>Дээрх талбарт орсон. Зөв эсэхийг хараад засаарай.</div>`:''}
  ${DISCL_SHORT}`,
  foot:`<button class="btn" ${st.text.trim()?'':'disabled'} onclick="submitText()">Болсон</button>`}),

s1c:()=>({body:`
  <h2 class="q">Онош, шинжилгээний бичиг байна уу?</h2>
  <p class="sub">Байвал маш их тус болно. Байхгүй ч зүгээр.</p>
  <div class="drop" onclick="addDoc()">${ICO.camera}<div class="dt">Зураг авах эсвэл сонгох</div><div class="ds">Монгол, хятад, англи, орос бичиг уншина ${MK}</div></div>
  ${st.docs.map((d,i)=>`<div class="thumb"><div class="px"></div><div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:900;overflow-wrap:break-word">${d.name}</div>
    <div style="font-size:13px;color:var(--muted);margin-top:3px;font-weight:700">${d.status}</div></div>
    <button class="chip sm" onclick="st.docs.splice(${i},1);render()">Устгах</button></div>`).join('')}
  ${st.docOK?`<div class="extract"><b>Бид эндээс ингэж уншлаа:</b> ${MK}<br>«Хэвлийн хэт авиан — элэгний өөхлөлт, II зэрэг» (2026.05)
    <div style="display:flex;gap:8px;margin-top:13px"><button class="chip sm sel" onclick="alert('Баталгаажлаа')">Зөв байна</button><button class="chip sm" onclick="alert('Прототип: гараар засах')">Буруу байна</button></div></div>`:''}
  ${st.docs.length?`<button class="card lock" onclick="requireAuth('account')" style="margin-top:14px">
    <div class="ic">${ICO.lock}</div><div class="bd"><div class="tt">Архивт хадгалах ${st.auth.in?'':LK}</div>
    <div class="dd">${st.auth.in?'Таны бүртгэлд хадгална':'Нэвтэрсэн үед бичиг баримт хадгалагдана'}</div></div>${CHEV}</button>`:''}`,
  foot:`<button class="btn ${st.docs.length?'':'hollow'}" onclick="go('s1')">${st.docs.length?'Болсон':'Алгасах'}</button>`}),

s2:()=>{const q=st.qs[st.qi]; if(!q)return{body:'',foot:''};
  if(q.type==='slider'){const v=st.answers.sev??5,lab=v<=3?'Тэвчиж болно':v<=7?'Хүндэвтэр':'Тэсэхийн аргагүй';
    return{body:`<h2 class="q">${q.t}</h2><p class="sub">Хамгийн ойрын тоог сонгоно уу. · ${st.qi+1}/${st.qs.length}</p>
      <div class="slwrap"><div class="slval">${v}</div><div class="sllab">${lab}</div>
      <input type="range" min="1" max="10" value="${v}" oninput="st.answers.sev=+this.value;render()">
      <div class="slends"><span>1 · бараг мэдрэгдэхгүй</span><span>10</span></div></div>`,
      foot:`<button class="btn" onclick="answerQ(st.answers.sev??5)">Үргэлжлүүлэх</button>`};}
  return{body:`<h2 class="q">${q.t}</h2><p class="sub" style="margin-bottom:16px">${st.qi+1}/${st.qs.length}</p>
    ${q.opts.map(o=>`<button class="card" onclick="answerQ('${o}')"><div class="bd"><div class="tt">${o}</div></div>${CHEV}</button>`).join('')}
    ${q.extra?`<div class="chips" style="margin-top:14px">${q.extra.map(e=>`<button class="chip ${st.answers.sex===e?'sel':''}" onclick="st.answers.sex='${e}';render()">${e}</button>`).join('')}</div>`:''}`,
    foot:`<button class="btn ghost" onclick="answerQ('—')">Мэдэхгүй / алгасах</button>`};},

s3:()=>({body:`
  <h2 class="q">Таны хэлснийг ингэж ойлголоо</h2>
  <p class="sub">Буруу зүйл байвал засаарай.</p>
  <div class="sumcard">${summary()}</div>
  ${pickedRedFlags().length?`<div class="rfbanner" style="margin-top:14px"><b>Яаралтай байж болзошгүй:</b> ${pickedRedFlags().join(', ').toLowerCase()}</div>`:''}
  ${DISCL_SHORT}`,
  foot:`<button class="btn" onclick="go('s4')">Эмнэлэг санал болго</button><button class="btn ghost" onclick="go('s1')">Засах</button>`}),

s4:()=>{setTimeout(runLoading,30);return{body:`
  <h2 class="q" style="margin-top:28px">Санал бэлдэж байна</h2><p class="sub">Хэдхэн секунд.</p>
  <div class="lsteps">
    <div class="lstep cur" id="l0"><div class="dot"></div><div>Зовиурыг задалж байна</div></div>
    <div class="lstep" id="l1"><div class="dot"></div><div>Тохирох тасгийг тодорхойлж байна</div></div>
    <div class="lstep" id="l2"><div class="dot"></div><div>Шанхайн эмнэлгүүдээс тааруулж байна</div></div></div>`,foot:''};},

s5:()=>{const l=filteredHospitals();return{body:`
  ${st.rfHits.length?`<div class="rfbanner"><b>Санамж:</b> Та ${st.rfHits.join(', ').toLowerCase()} гэж дурдсан. Байдал хүндэрвэл цаг хүлээхгүй яаралтай тусламжид хандана уу.</div>`:''}
  <h2 class="q" style="margin-top:6px">Танд тохирох эмнэлгүүд</h2>
  <p class="sub" style="margin-bottom:12px">Зовиурт тань хамгийн ойр тасагтайг эрэмбэлэв.</p>
  <div class="chips" style="margin-bottom:6px">
    <button class="chip sm ${st.filters.sort==='fast'?'sel':''}" onclick="toggleFilter('fast')">Хурдан цаг</button>
    <button class="chip sm ${st.filters.sort==='cheap'?'sel':''}" onclick="toggleFilter('cheap')">Үнэ хямд</button>
    <button class="chip sm ${st.filters.sort==='near'?'sel':''}" onclick="toggleFilter('near')">Ойр</button>
    <button class="chip sm ${st.filters.interp?'sel':''}" onclick="toggleFilter('interp')">Орчуулагчтай</button></div>
  <p class="sub" style="font-size:13px;margin-bottom:14px">${l.length} эмнэлэг${st.filters.sort?' · '+({fast:'хүлээх хугацаагаар',cheap:'үнээр',near:'зайгаар'})[st.filters.sort]+' эрэмбэлэв':''}${st.filters.interp?' · зөвхөн орчуулагчтай':''}</p>

  <div style="background:var(--vio-soft);border:2px solid var(--vio-bd);border-radius:20px;padding:17px;margin-bottom:16px">
    <div style="font-size:17px;font-weight:900;color:var(--vio-d);line-height:1.32">Ирэх эсэхээ шийдэж чадахгүй байна уу?</div>
    <div style="font-size:13.5px;font-weight:700;color:#6353BE;margin-top:8px;line-height:1.55">
      Хятад эмч + Монгол эмч таны бичиг баримт, зовиурыг хамт үзээд Шанхайд ирэх шаардлагатай эсэхийг тайлбарлана.</div>
    <button class="btn vio auto" style="margin-top:14px" onclick="startBoard()">Манай эмч нартай 3 талт зөвлөгөө авах${hasBoard()?'':' '+LK}</button>
    <div style="font-size:12px;font-weight:700;color:#7568C4;margin-top:9px;line-height:1.5">
      Энэ нь Хятадын эмнэлгийн албан цаг биш. Манай компанийн эмч нарын урьдчилсан зөвлөгөө. ${MK}</div>
  </div>

  ${l.length?l.map((h,i)=>`
    <div class="hcard ${i===0?'top':''}">
      <span class="rankpill ${i?'n':''}">${i===0?'Хамгийн тохиромжтой':(i+1)+'-р санал'}</span>
      <div class="mn">${h.mn} ${h.vName?VF:MK}</div><div class="cn">${h.cn}</div>
      <div class="dept">${h.dept}</div>
      <div class="why"><b>Яагаад тохирох вэ:</b> ${h.why} ${h.vWhy?VF:MK}</div>
      <div class="tags">${h.tags.map(t=>`<span class="tag ${t[1]?'g':''}">${t[0]}</span>`).join('')}</div>
      <div class="meta"><div>Ойролцоо үнэ<b>${h.price}${MK}</b></div><div>Хариу<b>${h.wait}ц${MK}</b></div><div>Зай<b>${h.dist} км${MK}</b></div></div>
      <button class="btn" style="margin-top:14px" onclick="pickHospital(${h._i})">Энэ эмнэлгийг сонгох</button>
    </div>`).join('')
   :`<div class="whybox" style="text-align:center;padding:28px 16px">Энэ шүүлтүүрт тохирох эмнэлэг олдсонгүй.<br><br><button class="chip sm" onclick="st.filters={sort:null,interp:false};render()">Шүүлтүүр цэвэрлэх</button></div>`}
  ${DISCL_SHORT}
  <div class="mockbar">Эмнэлгийн нэр, 3А зэрэглэл, мэргэшсэн тасаг баталгаажсан. Үнэ, хүлээх хугацаа, зай зохиомол.</div>`,foot:''};}

};
