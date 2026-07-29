/* ======================================================================
   БИЕИЙН ЗУРАГЛАЛ — прототипд суулгасан хувилбар
   Шаардлагатай: bodymap-data.js, symptoms-mn.js
   Гадагш гаргах: bodyMapScreen(), bodyMapFoot(), bmGoBack(), openSx()
   Төлөв: st.bm = {view, stack, debug} · st.body = {regionId:[шинж тэмдэг]}
   ====================================================================== */

const bmRegionsOf = v => BM_REGIONS.filter(r=>r.view===v).slice().sort((a,b)=>(a.z||0)-(b.z||0));

/* ---------- хэлбэр, талбай, төв ---------- */
function bmShape(r, cls){
  const a = `data-sx="${bmSxId(r.id)}" class="${cls}"`;
  if(r.e) return `<ellipse ${a} cx="${r.e[0]}" cy="${r.e[1]}" rx="${r.e[2]}" ry="${r.e[3]}"/>`;
  if(r.m) return r.m.map(x=>`<ellipse ${a} cx="${x[0]}" cy="${x[1]}" rx="${x[2]}" ry="${x[3]}"/>`).join('');
  if(r.p) return `<polygon ${a} points="${r.p.map(pt=>pt.join(',')).join(' ')}"/>`;
  return '';
}
function bmCentroid(r){
  if(r.e) return [r.e[0], r.e[1]];
  if(r.m) return [r.m.reduce((s,x)=>s+x[0],0)/r.m.length, r.m.reduce((s,x)=>s+x[1],0)/r.m.length];
  if(r.p) return [r.p.reduce((s,x)=>s+x[0],0)/r.p.length, r.p.reduce((s,x)=>s+x[1],0)/r.p.length];
  return [50,50];
}
function bmArea(r){
  if(r.e) return Math.PI*r.e[2]*r.e[3];
  if(r.m) return r.m.reduce((s,x)=>s+Math.PI*x[2]*x[3],0);
  if(r.p){ let a=0,p=r.p;
    for(let i=0;i<p.length;i++){const j=(i+1)%p.length; a+=p[i][0]*p[j][1]-p[j][0]*p[i][1];}
    return Math.abs(a/2); }
  return 9999;
}
const bmInEllipse=(e,x,y)=>{const dx=(x-e[0])/(e[2]||1),dy=(y-e[1])/(e[3]||1);return dx*dx+dy*dy<=1;};
function bmInPoly(poly,x,y){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const xi=poly[i][0],yi=poly[i][1],xj=poly[j][0],yj=poly[j][1];
    if(((yi>y)!==(yj>y)) && (x<(xj-xi)*(y-yi)/((yj-yi)||.00001)+xi)) inside=!inside;
  }
  return inside;
}
function bmInside(r,x,y){
  if(r.e) return bmInEllipse(r.e,x,y);
  if(r.m) return r.m.some(e=>bmInEllipse(e,x,y));
  if(r.p) return bmInPoly(r.p,x,y);
  return false;
}

/* ---------- хулгана / хүрэлт ---------- */
function bmHit(evt){
  const svg=evt.currentTarget, rc=svg.getBoundingClientRect();
  const x=(evt.clientX-rc.left)/rc.width*100, y=(evt.clientY-rc.top)/rc.height*100;
  const hit=bmRegionsOf(st.bm.view).filter(r=>bmInside(r,x,y))
    .sort((a,b)=>((b.z||0)-(a.z||0))||(bmArea(a)-bmArea(b)))[0];
  svg.querySelectorAll('.rg.hot').forEach(el=>el.classList.remove('hot'));
  const info=document.getElementById('bminfo');
  if(!hit){ bmPillOff(); if(info){info.classList.remove('on');info.innerHTML='';} return null; }
  const sid=bmSxId(hit.id);
  svg.querySelectorAll(`[data-sx="${sid}"]`).forEach(el=>el.classList.add('hot'));
  const c=bmCentroid(hit);
  bmPillOn(hit.id,c[0],c[1]);
  if(info){
    const picked=(st.body[sid]||[]).length;
    info.innerHTML=`<b>${bmLabel(hit.id)}</b><span>${hit.opens?'Дэлгэрэнгүй хэсэг нээнэ':sxCount(sid)+' шинж тэмдэгтэй жагсаалт'}${picked?' · '+picked+' сонгосон':''}</span>`;
    info.classList.add('on');
  }
  return hit;
}
function bmMove(e){ bmHit(e); }
function bmClick(e){ const h=bmHit(e); if(h){ if(h.opens) bmGo(h.opens); else openSx(h.id); } }
function bmPillOn(id,x,y){
  const p=document.getElementById('bmpill'); if(!p)return;
  p.textContent=bmLabel(id);
  const right = x<=55;
  p.style.left=(right?Math.min(x+7,86):Math.max(x-7,14))+'%';
  p.style.top=y+'%';
  p.style.transform=right?'translate(0,-50%)':'translate(-100%,-50%)';
  p.classList.add('on');
}
function bmPillOff(){
  const p=document.getElementById('bmpill'); if(p)p.classList.remove('on');
  document.querySelectorAll('.bmsvg .rg.hot').forEach(el=>el.classList.remove('hot'));
  const i=document.getElementById('bminfo'); if(i){i.classList.remove('on');i.innerHTML='';}
}

/* ---------- шилжилт ---------- */
function bmGo(v){ st.bm.stack.push(st.bm.view); st.bm.view=v; render(); }
function bmGoBack(){ if(st.bm.stack.length){ st.bm.view=st.bm.stack.pop(); render(); return true; } return false; }
function bmJump(i){ const c=[...st.bm.stack,st.bm.view]; st.bm.view=c[i]; st.bm.stack=c.slice(0,i); render(); }
function bmRoot(v){ st.bm.view=v; st.bm.stack=[]; render(); }
function bmFlip(){ const f=BM_VIEWS[st.bm.view].flip; if(f) bmRoot(f); }

/* ---------- дэлгэц ---------- */
function bodyMapScreen(){
  const V=BM_VIEWS[st.bm.view], R=bmRegionsOf(st.bm.view);
  const chain=[...st.bm.stack, st.bm.view];
  const picked=Object.keys(st.body).filter(k=>st.body[k]&&st.body[k].length);
  return `
  <h2 class="q" style="margin-bottom:6px">Хаана өвдөж байна вэ?</h2>
  <p class="sub" style="margin-bottom:10px">Хэсэг дээр дарж шинж тэмдгээ сонгоно уу.</p>

  <div class="bmcrumbs">${chain.map((v,i)=>
    i===chain.length-1 ? `<b>${BM_VIEWS[v].mn}</b>`
    : `<button onclick="bmJump(${i})">${BM_VIEWS[v].mn}</button><span>›</span>`).join('')}</div>

  <div class="bmstage">
    <div class="bmtag">${V.mn}</div>
    <div class="bmtools">
      ${V.flip?`<button onclick="bmFlip()" title="Эргүүлэх">${ICO.rotate}</button>`:''}
      ${V.back?`<button onclick="bmRoot('${V.back}')" title="Бүтэн бие">${ICO.figure}</button>`:''}
      <div class="gap"></div>
      <button onclick="bmList()" title="Жагсаалт">${ICO.list}</button>
      <button onclick="openSx('skin')" title="Арьс">АРЬС</button>
      <button class="${st.bm.debug?'on':''}" onclick="st.bm.debug=!st.bm.debug;render()" title="Хүрээ">◫</button>
    </div>
    <div class="bmpill" id="bmpill"></div>
    <div class="bmwrap" onmouseleave="bmPillOff()">
      <img src="${BM_DIR}${V.img}" alt="${V.mn}" onerror="bmImgFail(this)">
      <svg class="bmsvg ${st.bm.debug?'debug':''}" viewBox="0 0 100 100" preserveAspectRatio="none"
           onmousemove="bmMove(event)" onclick="bmClick(event)"
           style="-webkit-mask-image:url('${BM_DIR}${V.img}');mask-image:url('${BM_DIR}${V.img}');
                  -webkit-mask-size:100% 100%;mask-size:100% 100%">
        ${R.map(r=>bmShape(r,'rg'+((st.body[bmSxId(r.id)]||[]).length?' sel':'')+(r.opens?' gw':''))).join('')}
        ${st.bm.debug?R.map(r=>{const c=bmCentroid(r);
          return `<text class="bmdbg" x="${c[0]}" y="${c[1]}" text-anchor="middle">${r.id}</text>`;}).join(''):''}
      </svg>
    </div>
    <div class="bmhint">${R.some(r=>r.opens)
      ? 'Ногооноор тодрох хэсэг гүнзгийрнэ · цэнхэр хэсэг шинж тэмдэг нээнэ'
      : 'Хэсэг дээр дарж шинж тэмдгээ сонгоно уу'}</div>
    <div class="bminfo" id="bminfo"></div>
  </div>

  <div class="chips" style="margin-bottom:12px">
    <button class="chip sm ${(st.body.general||[]).length?'sel':''}" onclick="openSx('general')">Бүх бие · ерөнхий</button>
    <button class="chip sm ${(st.body.skin||[]).length?'sel':''}" onclick="openSx('skin')">Арьс</button>
    <button class="chip sm ${(st.body.mental||[]).length?'sel':''}" onclick="openSx('mental')">Сэтгэл зүй, нойр</button>
  </div>

  ${picked.length?`
    <h2 class="q sm" style="font-size:18px;margin:16px 0 4px">Сонгосон · ${picked.reduce((s,k)=>s+st.body[k].length,0)} шинж тэмдэг</h2>
    <p class="sub" style="margin-bottom:10px;font-size:13.5px">Хэсэг дээр дарж засна.</p>
    ${picked.map(id=>`<button class="card sel" onclick="openSx('${id}')" style="align-items:flex-start">
      <div class="bd"><div class="tt">${bmLabel(id)}</div><div class="dd">${st.body[id].join(' · ')}</div></div>
      ${CHEV}</button>`).join('')}`
   :`<p class="sub" style="text-align:center;padding:4px 20px 0;font-size:13.5px">Хараахан юу ч сонгоогүй байна.</p>`}`;
}
function bodyMapFoot(){
  const n=Object.keys(st.body).reduce((s,k)=>s+(st.body[k]||[]).length,0);
  return `<button class="btn" ${n?'':'disabled'} onclick="go('s1')">${n?'Болсон · '+n+' шинж тэмдэг':'Шинж тэмдэг сонгоно уу'}</button>`;
}
function bmImgFail(el){
  const w=el.closest('.bmstage');
  if(w) w.innerHTML=`<div class="bmerr"><b>Зураг ачаалагдсангүй.</b><br>
    Энэ файлыг <b>hospital app</b> хавтас дотор, <b>body-map-webmd-style</b> хавтасны хажууд байлгана уу.</div>`;
}

/* ---------- хэсгийн жагсаалт ---------- */
function bmList(){
  const R=bmRegionsOf(st.bm.view).filter(r=>!r.alias);
  openSheet(`<h3>${BM_VIEWS[st.bm.view].mn} — хэсгүүд</h3>
    <p class="sh-sub">Зураг дээр дарахын оронд жагсаалтаас сонгож болно.</p>
    ${R.map(r=>{const sid=bmSxId(r.id), sel=(st.body[sid]||[]);
      return `<button class="card ${sel.length?'sel':''}" onclick="bmFromList('${r.id}')">
        <div class="bd"><div class="tt">${r.mn}</div>
        <div class="dd">${r.opens?'Дэд харагдац нээнэ':sel.length?sel.join(', '):sxCount(sid)+' шинж тэмдэг'}</div></div>
        ${CHEV}</button>`;}).join('')}
    <button class="btn ghost" onclick="closeSheet()">Хаах</button>`);
}
function bmFromList(id){
  const r=BM_BYID[id];
  closeSheet();
  if(r&&r.opens) bmGo(r.opens); else openSx(id);
}

/* ---------- шинж тэмдгийн хуудас ---------- */
function openSx(id){ st.sx={id:bmSxId(id), q:'', tab:'common'}; drawSx(); }
function sxRows(){
  const all=(SX[st.sx.id]||[]).map(s=>({l:s[0],rf:s[1]||0}));
  const q=st.sx.q.trim().toLowerCase();
  if(q) return all.filter(x=>x.l.toLowerCase().includes(q));
  return st.sx.tab==='common' ? all.slice(0,8) : all;
}
function drawSx(){
  const id=st.sx.id, sel=st.body[id]||[], rows=sxRows(), total=(SX[id]||[]).length;
  const sh=document.getElementById('sheet');
  sh.className='sheet full on';
  sh.innerHTML=`
    <div class="grab" style="margin:10px auto 4px"></div>
    <div class="sxhead">
      <div class="sxtop"><h3>${bmLabel(id)}</h3>
        <button class="sxx" onclick="closeSx()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6E7D83" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="sxsearch">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#A9B5B8" stroke-width="2.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg>
        <input placeholder="Шинж тэмдэг хайх" value="${esc(st.sx.q)}" oninput="st.sx.q=this.value;drawSx();focusSx()"></div>
      <div class="sxtabs">
        <button class="${st.sx.tab==='all'?'on':''}" onclick="st.sx.tab='all';drawSx()">Бүгд (${total})</button>
        <button class="${st.sx.tab==='common'?'on':''}" onclick="st.sx.tab='common';drawSx()">Түгээмэл</button></div>
    </div>
    <div class="sxlist">
      ${rows.length?rows.map(r=>`
        <div class="sxrow ${sel.includes(r.l)?'on':''}" onclick="pickSx(${esc(JSON.stringify(r.l))})">
          <div class="sxbx">${sel.includes(r.l)?TICK:''}</div>
          <div class="sxlab">${r.l}</div>
          ${r.rf?'<div class="sxrf">ЯАРАЛТАЙ</div>':''}</div>`).join('')
        :`<div class="sxempty">«${esc(st.sx.q)}» олдсонгүй.<br>Өөр үгээр хайх эсвэл зовиураа өөрөө бичнэ үү.</div>`}
    </div>
    <div class="sxfoot">
      <button class="btn" onclick="closeSx()">${sel.length?'Болсон · '+sel.length+' сонгосон':'Болсон'}</button>
      ${sel.length?`<button class="btn ghost" onclick="delete st.body['${id}'];drawSx()">Сонголтыг цэвэрлэх</button>`:''}
    </div>`;
  document.getElementById('sheetbg').classList.add('on');
}
function pickSx(label){
  const id=st.sx.id;
  st.body[id]=st.body[id]||[];
  const i=st.body[id].indexOf(label);
  if(i>=0) st.body[id].splice(i,1); else st.body[id].push(label);
  if(!st.body[id].length) delete st.body[id];
  drawSx();
}
function closeSx(){
  const id=st.sx.id;
  document.getElementById('sheet').className='sheet';
  document.getElementById('sheetbg').classList.remove('on');
  st.sx=null; render();
  const fresh=(SX[id]||[]).filter(s=>s[1]&&(st.body[id]||[]).includes(s[0])).map(s=>s[0]);
  if(fresh.length) setTimeout(()=>fireRF(fresh,true),260);
}
function focusSx(){ const i=document.querySelector('.sxsearch input'); if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);} }
const esc = s => String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');

/* ---------- бусад дэлгэцэд ашиглах туслахууд ---------- */
const pickedRegions = () => Object.keys(st.body).filter(k=>st.body[k]&&st.body[k].length);
const pickedCount   = () => pickedRegions().reduce((s,k)=>s+st.body[k].length,0);
function pickedText(sep){
  return pickedRegions().map(id=>bmLabel(id)+' — '+st.body[id].join(', ').toLowerCase()).join(sep||'; ');
}
function pickedRedFlags(){
  const out=[];
  pickedRegions().forEach(id=>(SX[id]||[]).forEach(s=>{ if(s[1]&&st.body[id].includes(s[0])) out.push(s[0]); }));
  return [...new Set(out)];
}
