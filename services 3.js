(function(){
const $=(s,r=document)=>r.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const PROV='بغداد,البصرة,نينوى,أربيل,السليمانية,دهوك,النجف,كربلاء,بابل,كركوك,الأنبار,ديالى,ذي قار,واسط,ميسان,المثنى,القادسية,صلاح الدين,حلبجة'.split(',');
const CATS='ميكانيك,كهرباء,تبريد وتكييف,إطارات,غسيل وتلميع,صبغ وسمكرة,أخرى'.split(',');
const PLUGS=['CCS2','Type 2','GB/T','CHAdeMO'];
const ST={ok:['متاحة','#1e9e5a'],down:['متوقفة','#d64541'],soon:['قيد الإنشاء','#d99a1b']};
const BK={pending:'بانتظار الورشة',accepted:'مقبول',rejected:'مرفوض',proposed:'الورشة اقترحت موعد ثاني',done:'تمت الخدمة',cancelled:'ملغي'};
const REP={down:'المحطة متوقفة',ok:'رجعت تشتغل',busy:'أكو ازدحام',price:'تغيّر السعر'};
let D={},tab='dir',cat='',cur,subs=[],map,layer,me;
const uid=()=>auth.currentUser?.uid,col=n=>db.collection(n);
const need=()=>uid()||(openAuthGate('سجل الدخول أولاً'),false);
const money=n=>Number(n||0).toLocaleString('en-US')+' د.ع';
const opts=(a,v,all)=>(all?`<option value="">${all}</option>`:'')+a.map(x=>{const [k,l]=Array.isArray(x)?x:[x,x];return`<option value="${esc(k)}"${k===v?' selected':''}>${esc(l)}</option>`}).join('');
const inp=(n,l,v='',t='text',x='required')=>`<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${x}></label>`;
const sel=(n,l,a,v)=>`<label>${l}<select name="${n}">${opts(a,v)}</select></label>`;
const pic='<label>صورة (اختياري)<input name="photo" type="file" accept="image/*"></label>';
const btn=(a,id,t,c='')=>`<button type="button" class="${c}" data-a="${a}" data-id="${esc(id)}">${t}</button>`;
const link=(h,t)=>`<a class="b" target="_blank" rel="noopener" href="${esc(h)}">${t}</a>`;
const img=u=>u?`<img src="${esc(u)}" alt="" loading="lazy">`:'';
const box=(h,c='')=>`<article class="sv-card ${c}"><div>${h}</div></article>`;
async function shrink(f){if(!f||!f.size)return'';const i=await createImageBitmap(f),k=Math.min(1,800/Math.max(i.width,i.height)),c=document.createElement('canvas');
  c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.6);}

document.head.insertAdjacentHTML('beforeend',`<style>
.sv{max-width:1100px;margin:auto;padding:16px 14px;color:var(--text)}
.sv-hero{border-inline-start:6px solid var(--gold);padding-inline-start:14px;margin:8px 0 16px}.sv-hero h1{margin:0;font-size:clamp(1.8rem,7vw,3rem)}
.sv input,.sv select,.sv textarea,.sv button,.sv .b{background:var(--card);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:10px 12px;font:inherit;text-decoration:none;min-width:0}
.sv button,.sv .b{cursor:pointer}.sv button.on,.sv button.go{background:var(--gold);color:#111;border-color:var(--gold)}
.sv-row{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.sv-row>input,.sv-row>select{flex:1 1 140px}
.sv-chips{display:flex;gap:8px;overflow-x:auto;margin:10px 0}.sv-chips button{white-space:nowrap;border-radius:99px}
.sv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px;align-items:start;margin-top:12px}
.sv-card{background:var(--card);border:1px solid var(--border);border-radius:14px;overflow:hidden}.sv-card>div{padding:14px}
.sv-card img{width:100%;max-height:200px;object-fit:cover}.sv-card small{display:block;opacity:.75}.sv-card p{white-space:pre-line;margin:8px 0}
.sv-stamp{display:inline-block;border:3px double #1e9e5a;color:#1e9e5a;border-radius:50%;padding:12px 8px;transform:rotate(-12deg);font-weight:700;font-size:.8rem}
.sv-pass{border:2px solid var(--gold)}#evMap{height:60vh;min-height:320px;border-radius:14px;z-index:0;direction:ltr}
.sv-dlg{width:min(94vw,440px);border:1px solid var(--border);border-radius:16px;background:var(--card);padding:4px 14px}.sv-dlg::backdrop{background:#000b}
.sv-dlg form,.sv-dlg label{display:grid;gap:6px}.sv-dlg form{gap:12px;margin:12px 0}.sv-dlg .err{color:#d64541}</style>`);

const dlg=document.createElement('dialog');dlg.className='sv sv-dlg';document.body.appendChild(dlg);
function ask(title,html,save){dlg.innerHTML=`<form><h3>${esc(title)}</h3>${html}<span class="err"></span><button class="go">حفظ</button><button type="button" data-x>إلغاء</button></form>`;
  $('[data-x]',dlg).onclick=()=>dlg.close();
  $('form',dlg).onsubmit=async e=>{e.preventDefault();const f=e.target,b=$('.go',f);b.disabled=true;
    try{const fd=new FormData(f),v=Object.fromEntries(fd),photo=await shrink(v.photo);delete v.photo;await save(v,photo,fd);dlg.close();showToast('تم');}
    catch(x){$('.err',f).textContent='ما انحفظ: '+x.message;b.disabled=false;}};
  dlg.showModal();}

const page=(id,h)=>{const d=document.createElement('div');d.className='page';d.id='page-'+id;d.innerHTML=`<div class="sv">${h}</div>`;$('#page-home').parentNode.appendChild(d);return d;};
const S=page('services',`<header class="sv-hero"><h1>خدمات السيارات</h1><p>لگِ ورشتك، احجز موعدك، واحفظ تاريخ سيارتك.</p></header><nav class="sv-chips" id="svT"></nav>
<div id="svF"><div class="sv-row"><input id="svQ" placeholder="ابحث باسم الورشة أو المنطقة أو الخدمة"><select id="svP">${opts(PROV,'','كل المحافظات')}</select></div><div class="sv-chips" id="svC"></div></div><div class="sv-grid" id="svB"></div>`);
const E=page('charging',`<header class="sv-hero"><h1>خريطة الشحن</h1><p>محطات السيارات الكهربائية. اضغط على مكان بالخريطة حتى تضيف محطة.</p></header>
<div class="sv-row"><select id="evP">${opts(PROV,'','كل المحافظات')}</select><select id="evC">${opts(PLUGS,'','كل المنافذ')}</select><select id="evK">${opts([['0','كل القدرات'],['22','22 kW وأكثر'],['50','سريع 50 kW وأكثر'],['120','فائق 120 kW وأكثر']],'0')}</select>${btn('near','','القريبة مني','go')}</div><div id="evMap"></div><div class="sv-grid" id="evB"></div>`);
const nav=$('.pub-nav-item[data-pg="dealers"]');
if(nav)nav.insertAdjacentHTML('afterend',[['services','🔧','الخدمات'],['charging','⚡','الشحن']].map(([p,i,l])=>`<button class="pub-nav-item" data-pg="${p}" onclick="goPage('${p}')"><span>${i}</span><span class="lbl">${l}</span></button>`).join(''));
PAGE_SEO.services={path:'/services',title:'خدمات وورش السيارات | Iraq Motors',desc:'دليل ورش السيارات في العراق وحجز المواعيد'};
PAGE_SEO.charging={path:'/charging',title:'خريطة شحن السيارات الكهربائية | Iraq Motors',desc:'محطات شحن السيارات الكهربائية في العراق'};

const shops=()=>{const a=D.pub||[];return D.me&&!a.some(w=>w.id===D.me.id)?[...a,D.me]:a;};
const shop=id=>shops().find(w=>w.id===id);
const rate=w=>{const l=(D.rv||[]).filter(r=>r.wsId===w.id);return{l,n:l.length,avg:l.reduce((s,r)=>s+r.stars,0)/(l.length||1)};};
const wa=p=>'https://wa.me/964'+String(p).replace(/\D/g,'').replace(/^(00964|964|0)/,'');
function card(w){const r=rate(w);return`<article class="sv-card">${img(w.image)}<div><h3>${esc(w.name)}</h3><b>${r.n?'★ '+r.avg.toFixed(1)+' ('+r.n+')':'بدون تقييم بعد'}</b>
<small>${esc(w.cat)}، ${esc(w.province)}، ${esc(w.area)}</small><small>الدوام: ${esc(w.hours)}</small><p>${esc(w.services)}</p>
<div class="sv-row">${btn('book',w.id,'احجز موعد','go')}${btn('rate',w.id,'قيّم')}${link(wa(w.phone),'واتساب')}${link('tel:'+w.phone,'اتصال')}${link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(w.name+' '+w.area+' '+w.province),'الموقع')}</div>
${r.n?`<details><summary>آراء الزبائن</summary>${r.l.map(x=>`<p>★ ${esc(x.stars)} ${esc(x.comment)}</p>${img(x.image)}`).join('')}</details>`:''}</div></article>`;}
function bkCard(b,own){const s=b.status;return box(`<h3>${esc(own?b.car:b.wsName)}</h3><b>${BK[s]}</b><p>${esc(b.service)}
${esc(b.date)} الساعة ${esc(b.time)}
${esc(own?b.phone:b.car)}</p>${s==='proposed'?`<p>المقترح: ${esc(b.newDate)} الساعة ${esc(b.newTime)}</p>`:''}<div class="sv-row">
${own?(s==='pending'?btn('accepted',b.id,'اقبل','go')+btn('propose',b.id,'اقترح موعد')+btn('rejected',b.id,'ارفض'):s==='accepted'?btn('done',b.id,'تمت الخدمة','go'):'')
:(s==='proposed'?btn('agree',b.id,'أوافق','go'):'')+(['pending','proposed','accepted'].includes(s)?btn('cancelled',b.id,'ألغِ الحجز'):'')+(s==='done'&&!(D.pp||[]).some(e=>e.bookingId===b.id)?btn('pp',b.id,'أضف لسجل سيارتي','go'):'')}</div>`);}
function passport(){const all=D.pp||[];return btn('pp','','أضف خدمة','go')+[...new Set(all.map(e=>e.car))].map(c=>{const a=all.filter(e=>e.car===c).sort((x,y)=>y.date.localeCompare(x.date));
  return box(`<h2>${esc(c)}</h2><b>${a.length} خدمة، المجموع ${money(a.reduce((s,e)=>s+e.cost,0))}</b>${a.map(e=>`<hr><p>${esc(e.date)}
${esc(e.service)} في ${esc(e.workshop)}
${money(e.cost)}، الممشى ${esc(e.km)} كم</p>${e.bookingId?'<span class="sv-stamp">زيارة موثقة</span>':''}${img(e.image)}<div class="sv-row">${btn('ppDel',e.id,'حذف')}</div>`).join('')}`,'sv-pass');}).join('');}
function renderS(){if(cur!=='services')return;const u=uid(),T={dir:'الدليل',bk:'حجوزاتي',pp:'سجل سيارتي',own:'ورشتي'};if(isAdmin())T.adm='المشرف';
  $('#svT').innerHTML=Object.entries(T).map(([k,v])=>btn('tab',k,v,k===tab?'on':'')).join('');
  $('#svF').hidden=tab!=='dir';$('#svC').innerHTML=['',...CATS].map(c=>btn('cat',c,c||'الكل',c===cat?'on':'')).join('');
  const none=t=>`<p>${t}</p>`;let h;
  if(tab==='dir'){const q=$('#svQ').value.trim(),p=$('#svP').value;
    h=shops().filter(w=>w.approved&&(!p||w.province===p)&&(!cat||w.cat===cat)&&(!q||[w.name,w.area,w.services].join(' ').includes(q))).sort((a,b)=>rate(b).avg-rate(a).avg).map(card).join('')||none('ماكو ورش هنا بعد. سجّل ورشتك من تبويب «ورشتي».');}
  else if(!u)h=none('سجل الدخول حتى تشوف هذا القسم.');
  else if(tab==='bk')h=(D.bk||[]).map(b=>bkCard(b)).join('')||none('ما عندك حجوزات. اختار ورشة من الدليل.');
  else if(tab==='pp')h=passport();
  else if(tab==='own')h=D.me?box(`<h3>${esc(D.me.name)}</h3><b>${D.me.approved?'منشورة بالدليل':'بانتظار موافقة الإدارة'}</b><div class="sv-row">${btn('shop','','عدّل البيانات والأسعار')}</div>`)+(D.own||[]).map(b=>bkCard(b,true)).join(''):btn('shop','','سجّل ورشتك','go');
  else h=shops().map(w=>box(`<h3>${esc(w.name)}</h3><p>${esc(w.province)}، ${esc(w.area)}، ${esc(w.phone)}
${esc(w.services)}</p>${img(w.image)}<div class="sv-row">${w.approved?'منشورة':btn('wsOk',w.id,'وافق','go')}${btn('wsDel',w.id,'احذف')}</div>`)).join('')||none('ماكو طلبات.');
  $('#svB').innerHTML=h;}

const dist=s=>{const r=Math.PI/180,x=Math.sin((s.lat-me[0])*r/2)**2+Math.cos(me[0]*r)*Math.cos(s.lat*r)*Math.sin((s.lng-me[1])*r/2)**2;return 12742*Math.asin(Math.sqrt(x));};
const stat=s=>ST[s.status]||ST.ok;
function renderE(){if(cur!=='charging')return;const p=$('#evP').value,c=$('#evC').value,k=+$('#evK').value;
  const list=(D.sta||[]).filter(s=>(!p||s.province===p)&&(!c||(s.plugs||[]).includes(c))&&s.kw>=k);if(me)list.sort((a,b)=>dist(a)-dist(b));
  if(layer){layer.clearLayers();list.forEach(s=>L.circleMarker([s.lat,s.lng],{radius:11,color:'#fff',weight:2,fillColor:stat(s)[1],fillOpacity:1,bubblingMouseEvents:false}).bindPopup(`<b>${esc(s.name)}</b><br>${stat(s)[0]}، ${esc(s.kw)} kW`).addTo(layer));}
  const reps=isAdmin()?(D.rep||[]).map(r=>box(`<h3>بلاغ: ${esc(r.stationName)}</h3><p>${esc(REP[r.type])} ${esc(r.note)}</p><div class="sv-row">${btn('repOk',r.id,'أكّد','go')}${btn('repNo',r.id,'ارفض')}</div>`)).join(''):'';
  $('#evB').innerHTML=reps+(list.map(s=>`<article class="sv-card">${img(s.image)}<div><h3>${esc(s.name)}</h3><b style="color:${stat(s)[1]}">${stat(s)[0]}</b>${Date.now()-s.busyAt<72e5?' (أكو ازدحام)':''}
<p>${esc(s.kw)} kW، ${esc((s.plugs||[]).join('، '))}
${esc(s.province)}، ${esc(s.area)}
الدوام: ${esc(s.hours||'غير معروف')}
السعر: ${esc(s.price||'غير معروف')}${me?'\nتبعد '+dist(s).toFixed(1)+' كم':''}</p><div class="sv-row">${link(`https://www.google.com/maps/dir/?api=1&destination=${+s.lat},${+s.lng}`,'الاتجاهات')}${s.phone?link('tel:'+s.phone,'اتصال'):''}${btn('report',s.id,'بلّغ عن تحديث')}
${isAdmin()?(s.approved?'':btn('stOk',s.id,'وافق','go'))+btn('stDel',s.id,'احذف'):''}</div></div></article>`).join('')||'<p>ماكو محطات مطابقة. إذا تعرف محطة، اضغط على مكانها بالخريطة.</p>');}

function addStation({lat,lng}){if(!need())return;ask('أضف محطة شحن',inp('name','اسم المحطة')+sel('province','المحافظة',PROV)+inp('area','المنطقة والعنوان')+sel('status','الحالة',Object.entries(ST).map(([k,v])=>[k,v[0]]))+inp('kw','القدرة (kW)','','number','required min="1" max="500"')+
  '<fieldset><legend>المنافذ</legend>'+PLUGS.map(p=>`<span><input type="checkbox" name="plugs" value="${p}"> ${p} </span>`).join('')+'</fieldset>'+inp('hours','ساعات العمل','','text','')+inp('price','السعر','','text','')+inp('phone','رقم التواصل','','tel','')+pic,
  (v,image,fd)=>col('stations').add({...v,plugs:fd.getAll('plugs'),kw:+v.kw,lat,lng,image,approved:isAdmin(),by:uid()}));}

const patch=(c,id,v)=>col(c).doc(id).update(v);
const A={
  tab:k=>{tab=k;renderS();},cat:c=>{cat=c;renderS();},
  book:id=>{if(!need())return;const w=shop(id),list=w.services.split('\n').map(x=>x.trim()).filter(Boolean);
    ask('حجز موعد في '+w.name,sel('service','الخدمة',list)+inp('date','اليوم','','date',`required min="${new Date().toLocaleDateString('en-CA')}"`)+inp('time','الوقت','','time')+inp('car','سيارتك (مثلاً كورولا 2019)')+inp('phone','رقم هاتفك','','tel'),
      v=>col('bookings').add({...v,wsId:w.id,wsName:w.name,userId:uid(),status:'pending'}));},
  rate:id=>{if(!need())return;if(id===uid())return showToast('ما تگدر تقيّم ورشتك');
    ask('قيّم الورشة',sel('stars','التقييم',[['5','★★★★★'],['4','★★★★'],['3','★★★'],['2','★★'],['1','★']])+'<label>رأيك<textarea name="comment" maxlength="500"></textarea></label>'+pic,
      (v,image)=>col('reviews').doc(id+'_'+uid()).set({wsId:id,userId:uid(),stars:+v.stars,comment:v.comment,image}));},
  shop:()=>{const w=D.me||{};ask('بيانات الورشة',inp('name','اسم الورشة',w.name)+sel('cat','التصنيف',CATS,w.cat)+sel('province','المحافظة',PROV,w.province)+inp('area','المنطقة والعنوان',w.area)+inp('phone','الهاتف',w.phone,'tel')+inp('hours','أوقات العمل',w.hours)+
    `<label>الخدمات والأسعار التقريبية، كل خدمة بسطر<textarea name="services" rows="5" required>${esc(w.services)}</textarea></label>`+pic,
    (v,image)=>col('workshops').doc(uid()).set({...v,image:image||w.image||'',approved:!!w.approved},{merge:true}));},
  wsOk:id=>patch('workshops',id,{approved:true}),wsDel:id=>confirm('تحذف الورشة؟')&&col('workshops').doc(id).delete(),
  accepted:id=>patch('bookings',id,{status:'accepted'}),rejected:id=>patch('bookings',id,{status:'rejected'}),done:id=>patch('bookings',id,{status:'done'}),cancelled:id=>patch('bookings',id,{status:'cancelled'}),
  propose:id=>ask('اقترح موعد',inp('newDate','اليوم','','date')+inp('newTime','الوقت','','time'),v=>patch('bookings',id,{...v,status:'proposed'})),
  agree:id=>{const b=D.bk.find(x=>x.id===id);return patch('bookings',id,{status:'accepted',date:b.newDate,time:b.newTime});},
  pp:id=>{if(!need())return;const b=id?D.bk.find(x=>x.id===id):null,ro=b?'readonly':'required';
    ask('أضف لسجل السيارة',inp('car','السيارة',b?.car)+inp('service','الخدمة',b?.service,'text',ro)+inp('workshop','الورشة',b?.wsName,'text',ro)+inp('date','التاريخ',b?.date,'date',ro)+inp('cost','الكلفة (د.ع)','','number','required min="0"')+inp('km','الممشى (كم)','','number','required min="0"')+pic,
      (v,image)=>(b?col('passport').doc(b.id):col('passport').doc()).set({...v,cost:+v.cost,km:+v.km,image,userId:uid(),bookingId:b?.id||''}));},
  ppDel:id=>confirm('تحذف هذا السطر؟')&&col('passport').doc(id).delete(),
  near:()=>navigator.geolocation.getCurrentPosition(p=>{me=[p.coords.latitude,p.coords.longitude];map?.setView(me,11);renderE();},()=>showToast('فعّل صلاحية الموقع')),
  report:id=>{if(!need())return;const s=D.sta.find(x=>x.id===id);ask('تحديث عن '+s.name,sel('type','شنو صار؟',Object.entries(REP))+inp('note','تفاصيل أو السعر الجديد','','text',''),
    v=>col('evReports').add({...v,stationId:id,stationName:s.name,userId:uid()}));},
  repOk:async id=>{const r=D.rep.find(x=>x.id===id),v={down:{status:'down'},ok:{status:'ok',busyAt:0},busy:{busyAt:Date.now()},price:{price:r.note}}[r.type];await patch('stations',r.stationId,v);await col('evReports').doc(id).delete();},
  repNo:id=>col('evReports').doc(id).delete(),stOk:id=>patch('stations',id,{approved:true}),stDel:id=>confirm('تحذف المحطة؟')&&col('stations').doc(id).delete()
};
[S,E].forEach(p=>p.addEventListener('click',async e=>{const b=e.target.closest('button[data-a]');if(!b)return;try{await A[b.dataset.a](b.dataset.id);}catch(x){showToast(esc(x.message));}}));
S.addEventListener('input',renderS);E.addEventListener('change',renderE);

const fail=()=>showToast('تعذر تحميل البيانات');
const docs=s=>s.docs.map(d=>({id:d.id,...d.data()}));
function on(key,q,render,note){subs.push(q.onSnapshot(s=>{if(note&&D[key])s.docChanges().forEach(note);D[key]=docs(s);render();},fail));}
function listen(){subs.forEach(f=>f());subs=[];D={};if(!cur)return;const u=uid(),adm=isAdmin(),open=n=>adm?col(n):col(n).where('approved','==',true);
  if(cur==='charging'){on('sta',open('stations'),renderE);if(adm)on('rep',col('evReports'),renderE);return renderE();}
  on('pub',open('workshops'),renderS);on('rv',col('reviews'),renderS);
  if(u){subs.push(col('workshops').doc(u).onSnapshot(d=>{D.me=d.exists?{id:d.id,...d.data()}:null;renderS();},fail));
    on('bk',col('bookings').where('userId','==',u),renderS,c=>c.type==='modified'&&showToast('تحدّث حجزك: '+BK[c.doc.data().status]));
    on('own',col('bookings').where('wsId','==',u),renderS,c=>c.type==='added'&&showToast('وصل حجز جديد لورشتك'));
    on('pp',col('passport').where('userId','==',u),renderS);}
  renderS();}

let lib;const leaflet=()=>lib||(lib=new Promise((ok,no)=>{const base='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet';
  document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="${base}.css">`);
  const s=document.createElement('script');s.src=base+'.js';s.onload=ok;s.onerror=()=>{lib=null;no();};document.head.appendChild(s);}));
const go=window.goPage;
window.goPage=function(p,skip){go(p,skip);cur=p==='services'||p==='charging'?p:null;listen();
  if(cur==='charging')leaflet().then(()=>{if(!map){map=L.map('evMap').setView([33.2,44],6);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map);layer=L.layerGroup().addTo(map);map.on('click',e=>addStation(e.latlng));}
    map.invalidateSize();renderE();},()=>showToast('تعذر تحميل الخريطة'));};
auth.onAuthStateChanged(()=>{if(cur)listen();});
const path=iqStripBase(location.pathname).replace(/\/$/,'');
if(path==='/services')goPage('services',true);if(path==='/charging')goPage('charging',true);
})();
