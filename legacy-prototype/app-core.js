/* ======================================================================
   ЦӨМ — төлөв, шилжилт, гарц (gate), туслах функцууд
   ====================================================================== */
const NEW = () => ({
  lang:'mn', intent:null,
  who:null, rel:null, relIdx:null,
  bm:{view:'body-front', stack:[], debug:false},
  body:{}, sx:null,
  text:'', sttShown:false, docs:[], docOK:false,
  answers:{}, qi:0, qs:[],
  rfHits:[], rfDismissed:false,
  filters:{sort:null, interp:false},
  hospital:null, statusStep:1,
  auth:{in:false, method:null, user:'', phone:'', otp:'', profiles:JSON.parse(JSON.stringify(PROFILES)), active:0},
  sub:{plan:null},
  board:{docs:[false,false,false], time:null, channel:null, status:0, outcome:null, wechat:0},
  next:null,
  trip:{flight:null, hotel:null, nights:4, pickup:null, interp:null, visa:[false,false,false,false]},
  tests:[false,false,false],
  meds:[false,false]
});
let st = NEW(), stack = [], cur = 'lang';

/* ==================== ТОГТМОЛ ХЭЛТЭРХИЙ ==================== */
const TICK='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5 10-11"/></svg>';
const CHEV='<div class="chev"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></div>';
const MK='<span class="mk">MOCK</span>', VF='<span class="vf">ШАЛГАСАН</span>', LK='<span class="lk">БАГЦ ХЭРЭГТЭЙ</span>';
const T0=n=>'₮'+n.toLocaleString('en-US');
const hl=t=>`<span class="hl">${t}</span>`;
const T={Q:(a,b)=>st.who==='self'?a:b};
const prof=()=>st.auth.profiles[st.auth.active];
const DISCL_SHORT='<div class="discl"><b>Энэ бол онош биш.</b> Урьдчилсан чиглүүлэг бөгөөд эцсийн онош, эмчилгээний шийдвэрийг эмнэлэг дээрх биечилсэн үзлэгээр баталгаажуулна.</div>';

/* ==================== ШИЛЖИЛТ ==================== */
function go(id,jump){ if(jump){stack=[];} else if(id!==cur) stack.push(cur); cur=id; render(); document.getElementById('scroll').scrollTop=0; }
function goBack(){
  if(cur==='s1a' && bmGoBack()) return;      /* эхлээд биеийн зураглалын дотоод буцалт */
  if(stack.length){ cur=stack.pop(); render(); }
}
function resetAll(){ st=NEW(); stack=[]; cur='lang'; render(); }
function progressOf(id){
  const m={lang:2,intent:5,s0:9,s1:15,s1a:22,s1b:22,s1c:22,s2:38,s3:56,s4:60,s5:64,
    sub:66,login:66,login_sms:67,login_otp:68,login_pw:67,register:67,forgot:67,account:68,
    b_profile:70,b_docs:72,b_summary:74,b_time:76,b_channel:78,b_sent:80,b_confirm:82,b_outcome:86,wechat:80,
    checklist:86,s6:88,s9:90,s10:92,trip:96,tripmode:98,after:100};
  if(id==='s2'&&st.qs.length) return 28+Math.round(24*(st.qi/st.qs.length));
  return m[id]||0;
}
function chipTap(){ go(st.auth.in?'account':'login'); }

/* ==================== ГАРЦ ==================== */
const planRank = () => PLAN_RANK[st.sub.plan] || 0;
const hasBoard = () => planRank() >= 3;
function requireAuth(dest){ if(st.auth.in) go(dest); else { st.next=dest; go('login'); } }
function startBoard(){
  if(st.rfHits.length && !st.rfDismissed){ fireRF(st.rfHits); return; }
  if(!hasBoard()){ st.next='b_profile'; go('sub'); return; }
  requireAuth('b_profile');
}
function afterLogin(){ st.auth.in=true; const d=st.next||'account'; st.next=null; go(d,1); }
function choosePlan(id){
  st.sub.plan=id;
  if(id==='free'){ go('s5',1); return; }
  requireAuth(st.next||'b_profile');
}

/* ==================== ЯАРАЛТАЙ ШИНЖ ==================== */
function fireRF(r,silent){
  st.rfHits=[...new Set([...st.rfHits,...r])];
  if(st.rfDismissed&&silent) return false;
  document.getElementById('rfWhy').innerHTML='<b>Бидний анзаарсан шинж:</b><br>'+r.map(x=>'• '+x).join('<br>');
  document.getElementById('rf').style.transform='translateY(0)'; return true;
}
function dismissRF(){ st.rfDismissed=true; document.getElementById('rf').style.transform='translateY(100%)'; }
function demoRF(){ fireRF(['Цээж дарж, чангааж өвдөх','Амьсгаадах']); }

/* ==================== ХУУДАС (sheet) ==================== */
function openSheet(h){const s=document.getElementById('sheet');s.className='sheet on';s.innerHTML='<div class="grab"></div>'+h;document.getElementById('sheetbg').classList.add('on');}
function closeSheet(){const s=document.getElementById('sheet');s.className='sheet';document.getElementById('sheetbg').classList.remove('on');render();}
function sheetBgTap(){ if(st.sx) closeSx(); else closeSheet(); }

/* ==================== АСУУЛТ ==================== */
const anyInput=()=>pickedCount()>0||st.text.trim()||st.docs.length;
function buildQuestions(){
  const q=[];
  if(!/хоног|долоо хоног|сар|өдөр/.test(st.text))
    q.push({id:'dur',t:T.Q('Хэдэн хоног үргэлжилж байна вэ?','Тэр хэдэн хоног ийм зовиуртай байна вэ?'),opts:['Өнөөдөр эхэлсэн','2–7 хоног','2–4 долоо хоног','1 сараас удаан']});
  if(st.rel==='child') q.push({id:'sev_child',t:'Хэвийн байдлаасаа хэр өөр байна вэ?',opts:['Бага зэрэг тайван бус','Тоглохоо больсон','Хоол, ус авахгүй','Унтаа, сэрээхэд хэцүү']});
  else q.push({id:'sev',t:T.Q('Өвдөлт хэр хүчтэй вэ?','Өвдөлт нь хэр хүчтэй вэ?'),type:'slider'});
  q.push({id:'fever',t:T.Q('Одоо халуурч байна уу?','Тэр одоо халуурч байна уу?'),opts:['Үгүй','Тийм','Мэдэхгүй']});
  if(!st.docs.length) q.push({id:'prev',t:'Урьд нь энэ талаар эмчид үзүүлж байсан уу?',opts:['Үгүй','Тийм, Монголд','Тийм, гадаадад']});
  q.push({id:'age',t:'Нас, хүйс',opts:['0–5 нас','6–17 нас','18–39 нас','40–59 нас','60-аас дээш'],extra:['Эрэгтэй','Эмэгтэй']});
  return q.slice(0,6);
}
function startQ(j){st.qs=buildQuestions();st.qi=0;go('s2',j);}
function answerQ(v){
  const q=st.qs[st.qi]; st.answers[q.id]=v;
  const rf=[];
  const risky = pickedRegions().some(k=>/chest|head|face|forehead|temple|sternum|epigastric/.test(k)) || /цээж|толгой/.test(st.text);
  if(q.id==='sev'&&v>=9&&risky) rf.push('Тэсэхийн аргагүй хүчтэй өвдөлт ('+v+'/10)');
  if(q.id==='sev_child'&&(v==='Хоол, ус авахгүй'||v==='Унтаа, сэрээхэд хэцүү')) rf.push('Хүүхэд хоол, ус авахгүй эсвэл сэрээхэд хэцүү');
  if(rf.length&&fireRF(rf,true)){st.qi++;return;}
  st.qi++;
  if(st.qi>=st.qs.length) go('s3'); else render();
}

/* ==================== ЭМНЭЛГИЙН ШҮҮЛТҮҮР ==================== */
function filteredHospitals(){
  let l=HOSPITALS.map((h,i)=>({...h,_i:i}));
  if(st.filters.interp) l=l.filter(h=>h.interp);
  const s=st.filters.sort;
  if(s==='fast') l.sort((a,b)=>a.wait-b.wait||a.dist-b.dist);
  else if(s==='cheap') l.sort((a,b)=>a.priceMin-b.priceMin);
  else if(s==='near') l.sort((a,b)=>a.dist-b.dist);
  return l;
}
function toggleFilter(k){ if(k==='interp') st.filters.interp=!st.filters.interp; else st.filters.sort=st.filters.sort===k?null:k; render(); }

/* ==================== ТӨСӨВ, АЯЛАЛ ==================== */
function boardFee(){ const p=PLANS.find(x=>x.id===st.sub.plan); return p&&p.price?p.price:0; }
function budget(){
  const t=st.trip,h=HOSPITALS[st.hospital??0],b={};
  b.flight=t.flight!==null?FLIGHTS[t.flight].p:0;
  b.hotel=t.hotel!==null?HOTELS[t.hotel].p*t.nights:0;
  b.pickup=t.pickup!==null?PICKUP[t.pickup].p:0;
  b.interp=t.interp!==null?INTERP[t.interp].p:0;
  b.hospital=Math.round((h.priceMin+h.priceMax)/2*RATE);
  b.board=boardFee();
  b.total=b.flight+b.hotel+b.pickup+b.interp+b.hospital+b.board;
  b.chosen=[t.flight,t.hotel,t.pickup,t.interp].filter(x=>x!==null).length;
  return b;
}
const tripUnlocked=()=>st.board.outcome==='come';
function tripDone(){const t=st.trip;return t.flight!==null&&t.hotel!==null&&t.pickup!==null&&t.visa.every(Boolean);}

/* ==================== ТУСЛАХ ДҮРСЛЭЛ ==================== */
function row(t,ic,title,desc,badge){return `<button class="card ${badge?'sel':''}" onclick="go('${t}')"><div class="ic">${ic}</div><div class="bd"><div class="tt">${title}</div><div class="dd">${badge||desc}</div></div>${CHEV}</button>`;}
function tstep(n,title,ok,sub,price,plab,fn){
  return `<button class="tstep ${ok?'ok':''}" ${fn?`onclick="${fn}"`:'style="cursor:default"'}>
    <div class="sn">${ok?'✓':n}</div><div class="sb"><div class="st1">${title}</div><div class="st2">${sub}</div></div>
    ${price?`<div class="sp"><b>${price}</b>${plab?`<span>${plab}</span>`:''}</div>`:(fn?`<div class="sp"><b style="color:var(--muted)">Сонгох ›</b></div>`:'')}</button>`;
}
function routeIntent(){
  if(st.intent==='treat') go('s0');
  else if(st.intent==='board'){ st.hospital=0; startBoard(); }
  else { st.hospital=0; st.board.outcome=null; go('trip'); }
}
function pickHospital(i,j){st.hospital=i;go('s6',j);}
function relName(){return {parent:'Эцэг эх',child:'Хүүхэд',spouse:'Эхнэр / нөхөр',sib:'Ах дүү',other:'Бусад'}[st.rel]||'Өөр хүн';}
function shortComplaint(){
  if(pickedCount()) return pickedText();
  if(st.text.trim()) return st.text.trim();
  return prof().complaint;
}
function summary(){
  const p=[], subj = st.who==='self' ? 'Танд'
    : st.auth.in ? (prof().rel==='Өөрөө'?'Танд':prof().name+'-д')
    : (st.rel==='child'?'Хүүхдэд тань':st.rel==='parent'?'Эцэг эхэд тань':'Таны хүнд');
  let s=subj+', ';
  if(st.answers.age)s+=hl(st.answers.age)+', ';
  if(st.answers.dur)s+=hl(st.answers.dur.toLowerCase())+'ийн турш ';
  if(pickedCount()) s+=hl(pickedText('; '))+' ';
  if(st.text.trim())s+='('+st.text.trim()+') ';
  if(!pickedCount()&&!st.text.trim())s+=hl(prof().complaint.toLowerCase())+' ';
  s+='шинжтэй байна.'; p.push(s);
  if(st.answers.fever==='Тийм')p.push('Одоогоор '+hl('халуурч')+' байна.');
  if(st.answers.sev)p.push('Өвдөлтийн хүчийг '+hl(st.answers.sev+'/10')+' гэж үнэлсэн.');
  if(st.docs.length)p.push('Оруулсан бичигт '+hl('элэгний өөхлөлт, II зэрэг')+' гэсэн онош байна.');
  if(st.answers.prev&&st.answers.prev!=='Үгүй'&&st.answers.prev!=='—')p.push('Урьд нь '+hl(st.answers.prev.replace('Тийм, ',''))+' эмчид үзүүлж байсан.');
  return p.join(' ');
}

/* ==================== ОРОЛТ ==================== */
function tapOtp(n){ if(st.auth.otp.length>=4)return; st.auth.otp+=n; render(); if(st.auth.otp.length===4) setTimeout(afterLogin,360); }
function addProfile(){
  openSheet(`<h3>Профайл нэмэх</h3><p class="sh-sub">Хамаарлыг сонгоно уу. Нэр, насыг дараа бөглөнө.</p>
    <div class="chips">${['Өөрөө','Аав','Ээж','Хүүхэд','Эхнэр / нөхөр','Бусад'].map(r=>
      `<button class="chip" onclick="doAddProfile('${r}')">${r}</button>`).join('')}</div>
    <button class="btn ghost" style="margin-top:14px" onclick="closeSheet()">Болих</button>`);
}
function doAddProfile(rel){
  st.auth.profiles.push({name:'Шинэ профайл', rel, age:'— нас', sex:'—', phone:'+976 ••••••••', complaint:'Хараахан оруулаагүй', docs:0});
  st.auth.active=st.auth.profiles.length-1; closeSheet();
}
function toggleMic(){
  const b=document.getElementById('micbtn'),t=document.getElementById('mictxt');
  if(!b||b.classList.contains('rec'))return;
  b.classList.add('rec'); t.innerHTML='<b>Сонсож байна…</b><br>Дуусахад дахин дарна уу.';
  setTimeout(()=>{st.text=(st.text?st.text+' ':'')+'Гурав хоног гэдэс дээд талдаа өвдөж, хоол идсэний дараа муудаж байна.';st.sttShown=true;render();},1800);
}
function submitText(){
  const t=st.text.toLowerCase(),r=[];
  if(/амьсгаад|амьсгал/.test(t))r.push('Амьсгалын хүндрэл дурдсан');
  if(/ухаан|балартах/.test(t))r.push('Ухаан балартах шинж дурдсан');
  if(/цус/.test(t))r.push('Цус алдалт дурдсан');
  if(/хазай|харвал/.test(t))r.push('Харвалтын шинж дурдсан');
  if(r.length){fireRF(r,true);return;} go('s1');
}
function addDoc(){
  const d={name:'Шинжилгээний хариу '+(st.docs.length+1)+'.jpg',status:'Уншиж байна…'};
  st.docs.push(d);st.docOK=false;render();
  setTimeout(()=>{d.status='Уншсан ✓ — Хэвлийн хэт авиан';st.docOK=true;render();},1400);
}
function runLoading(){
  const ids=['l0','l1','l2'];let i=0;
  const tick=()=>{
    if(i>0){const p=document.getElementById(ids[i-1]);if(p){p.classList.remove('cur');p.classList.add('on');const d=p.querySelector('.dot');if(d)d.textContent='✓';}}
    if(i<ids.length){const c=document.getElementById(ids[i]);if(c)c.classList.add('on','cur');i++;setTimeout(tick,850);}
    else if(cur==='s4')go('s5');
  }; tick();
}

/* ==================== АЯЛЛЫН СОНГОЛТ ==================== */
const PICKSET={
  flight:{list:FLIGHTS,title:'Нислэг сонгох',sub:'08.10 явж, 08.14 буцахаар. Үнэ нь ирэх+буцах.',key:'flight'},
  hotel:{list:HOTELS,title:'Байрлах газар',sub:'Эмнэлгээс ойрхон газрууд.',key:'hotel'},
  pickup:{list:PICKUP,title:'Нисэх буудлаас угтах',sub:'Pudong буудлаас буудал хүртэл.',key:'pickup'},
  interp:{list:INTERP,title:'Орчуулагч',sub:'Эмнэлэг дээр дагалдана. Заавал биш.',key:'interp'}};
function openPick(kind){
  const P=PICKSET[kind], c=st.trip[P.key];
  openSheet(`<h3>${P.title} <span class="mk">MOCK</span></h3>
    <p class="sh-sub">${P.sub}${kind==='interp'&&st.sub.plan==='care'?'<br><b style="color:var(--vio-d)">Аяллын дэмжлэг багц: тэргүүн ээлж нээлттэй.</b>':''}</p>
    ${kind==='hotel'?`<div class="stepper"><button onclick="st.trip.nights=Math.max(1,st.trip.nights-1);openPick('hotel')">−</button>
      <div class="sv">${st.trip.nights} хоног</div><button onclick="st.trip.nights=Math.min(21,st.trip.nights+1);openPick('hotel')">+</button></div>`:''}
    ${P.list.map((o,i)=>`<button class="card ${c===i?'sel':''}" onclick="st.trip['${P.key}']=${i};${kind==='hotel'?"openPick('hotel')":'closeSheet()'}">
      <div class="bd"><div class="tt">${o.t}</div><div class="dd">${o.d}</div></div>
      <div class="price">${o.p?T0(kind==='hotel'?o.p*st.trip.nights:o.p):'Үнэгүй'}</div></button>`).join('')}
    <button class="btn" style="margin-top:8px" onclick="closeSheet()">Болсон</button>`);
}
function openVisa(){
  openSheet(`<h3>Виз, бичиг баримт</h3><p class="sh-sub">Эмчилгээний зорилгоор явахад шаардлагатай.</p>
    ${VISA.map((v,i)=>`<div class="chk ${st.trip.visa[i]?'on':''}" onclick="st.trip.visa[${i}]=!st.trip.visa[${i}];openVisa()">
      <div class="bx">${st.trip.visa[i]?TICK:''}</div><div class="cb"><div class="cl">${v.t}</div><div class="cs">${v.s}</div></div></div>`).join('')}
    <div class="whybox">Визийн төрөл, шаардлага өөрчлөгддөг. Мэдүүлэхээс өмнө Элчин сайдын яамны албан мэдээллийг заавал шалгана уу. <span class="mk">MOCK</span></div>
    <button class="btn" style="margin-top:12px" onclick="closeSheet()">Болсон</button>`);
}

/* ==================== ДЕМО ТОВЧЛОЛ ==================== */
function demoLogin(){ st.auth.in=true; go('account',1); }
function demoBoard(k){
  st.auth.in=true; st.sub.plan='board'; st.hospital=st.hospital??0;
  st.board.docs=[true,true,true]; st.board.time=1; st.board.channel='app';
  st.board.status = k===0?0 : k===1?2 : 4;
  go(k===2?'b_confirm':'b_sent',1);
}
function demoOutcome(o){
  st.auth.in=true; st.sub.plan='board'; st.hospital=st.hospital??0;
  st.board.status=6; st.board.outcome=o; go('b_outcome',1);
}
function demoTripLocked(){ st.auth.in=true; st.sub.plan='board'; st.board.outcome='tests'; st.hospital=st.hospital??0; go('trip',1); }
function demoTripOpen(){ st.auth.in=true; st.sub.plan='care'; st.board.outcome='come'; st.board.status=6; st.hospital=st.hospital??0; st.statusStep=4; go('trip',1); }

/* ==================== ДҮРСЛЭЛИЙН ГОЛ ДАМЖУУЛАГЧ ==================== */
function render(){
  document.getElementById('prog').style.width=progressOf(cur)+'%';
  document.getElementById('back').disabled = !stack.length && !(cur==='s1a'&&st.bm.stack.length);
  const chip=document.getElementById('achip'), txt=document.getElementById('achiptxt');
  let cls='achip', label='Зочин';
  if(st.auth.in){
    cls='achip in'; label=prof().name;
    if(st.sub.plan==='board'){cls='achip sub';label='Doctor Board';}
    else if(st.sub.plan==='care'){cls='achip care';label='Travel Care';}
    else if(st.sub.plan==='precheck'){cls='achip in';label='Pre-check';}
  }
  chip.className=cls; txt.textContent=label;
  const V=SCREENS[cur]();
  document.getElementById('scroll').innerHTML=V.body;
  const f=document.getElementById('footer');
  f.innerHTML=V.foot||''; f.className='footer'+(V.foot?'':' plain');
}
