/* =====================================================================
   [Chốt 25/10] TRANG "LỚP HỌC THỰC TẾ" — nhật ký lớp học (lop-hoc-thuc-te.html)
   Mục tiêu: tăng uy tín để chốt sales + SEO/AI đọc được nội dung thật.
   Nguồn bài: Fanpage chính → AI chuyển thành bài nhật ký theo KHUNG CỐ ĐỊNH bên dưới
   (khoá · số khoá · ngày · địa điểm/hình thức · số học viên · đơn vị cấp chứng chỉ · mô tả 150–300 chữ · alt ảnh).
   Mỗi bài = 1 đường dẫn riêng (?p=slug → dev đổi thành /lop-hoc-thuc-te/<slug>) + dữ liệu cấu trúc schema.org (Event).
   Album ảnh tự gom theo khoá học / theo tháng từ ảnh của các bài.
   TOÀN BỘ nội dung & hình trên trang là MẪU để duyệt bố cục — dev thay bằng dữ liệu CMS.
   ===================================================================== */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const IMG="assets/img/";
const POOL=VTN.journalPool;
const pic=i=>IMG+POOL[i%POOL.length];
const fmt=d=>{const [y,m,dd]=d.split("-");return `${+dd}/${+m}/${y}`;};
const month=d=>{const [y,m]=d.split("-");return `Tháng ${+m}/${y}`;};

const POSTS=VTN.journal,REVIEWS=VTN.journalReviews;
const COURSE_LINK=c=>`khoa-hoc.html?cat=${c}`;

/* ---------- Album: gom ảnh theo khoá / theo tháng ---------- */
function albums(by){
  const map=new Map();
  POSTS.forEach(p=>{const key=by==="month"?p.date.slice(0,7):p.cat;const name=by==="month"?month(p.date):p.course;
    if(!map.has(key))map.set(key,{id:by+"-"+key,name,photos:[],dates:[],posts:[]});
    const a=map.get(key);p.photos.forEach((ph,i)=>a.photos.push({src:pic(ph),alt:`${p.title} — ảnh ${i+1}`,post:p}));a.dates.push(p.date);a.posts.push(p);});
  return [...map.values()].sort((a,b)=>b.dates.sort().slice(-1)[0].localeCompare(a.dates.sort().slice(-1)[0]));
}

/* ---------- Thẻ bài (dạng bảng tin) ---------- */
function photoGrid(p,max=4){
  const ph=p.photos.slice(0,max),more=p.photos.length-max;
  return `<div class="jr-grid jr-grid--${Math.min(ph.length,4)}">${ph.map((x,i)=>`<button type="button" class="jr-grid__cell" data-lb="${p.slug}" data-i="${i}" aria-label="Xem ảnh ${i+1}"><img src="${pic(x)}" alt="${esc(p.title)} — ảnh ${i+1}" loading="lazy">${i===max-1&&more>0?`<span class="jr-grid__more">+${more}</span>`:""}</button>`).join("")}</div>`;
}
function postCard(p){
  return `<article class="jr-card" data-cat="${p.cat}">
    <header class="jr-card__head"><span class="jr-ava"><img src="${IMG}icologo-class02-avatar.svg" alt=""></span>
      <div><b>Việt Tinh Nguyên</b><small><time datetime="${p.date}">${fmt(p.date)}</time> · <span class="jr-type">${p.type}</span></small></div></header>
    <h2 class="jr-card__title"><a href="?p=${p.slug}">${esc(p.title)}</a></h2>
    <p class="jr-card__text">${esc(p.body[0])}</p>
    <ul class="jr-facts"><li><span>Khoá</span>${esc(p.course)} · K${p.k}</li><li><span>Học viên</span>${p.students}</li><li><span>Chứng chỉ</span>${esc(p.cert)}</li></ul>
    ${photoGrid(p)}
    <footer class="jr-card__foot"><a href="?p=${p.slug}">Xem chi tiết</a><a href="${COURSE_LINK(p.cat)}">Khoá học này</a><button type="button" data-quick="${esc(p.course)}" data-src="Bảng tin · Bài: ${esc(p.title)}">Nhận tư vấn</button></footer>
  </article>`;
}

/* mobile: thẻ gợi ý chen giữa bảng tin (sau bài thứ 3) — như bài "gợi ý" của Facebook/Instagram, để người chỉ lướt vài bài vẫn gặp lời mời tư vấn */
function inlineCTA(){return `<aside class="jr-inline" aria-label="Gợi ý"><span class="jr-ava"><img src="${IMG}icologo-class02-avatar.svg" alt=""></span><div><b>Bạn đang tìm khoá học phù hợp?</b><span>Để lại số điện thoại, tư vấn viên gọi lại sớm nhất.</span></div><button class="btn btn--lime" data-quick="" data-src="Thẻ gợi ý trong bảng tin">NHẬN TƯ VẤN</button></aside>`;}
/* ---------- Views ---------- */
const root=$("#jr-root"),tabs=$$(".jr-tab");
const qs=new URLSearchParams(location.search);
function setURL(params){const u=new URL(location.href);u.search="";Object.entries(params).forEach(([k,v])=>v&&u.searchParams.set(k,v));history.replaceState(null,"",u);}
function show(tab,opts={}){
  tabs.forEach(t=>t.setAttribute("aria-selected",t.dataset.tab===tab));
  $(".jr-tabs").hidden=false;
  if(tab==="feed")feed(opts.cat);else if(tab==="album")albumView(opts.by||"course",opts.album);else reviews();
}
function feed(cat){
  const cats=[...new Map(POSTS.map(p=>[p.cat,p.course])).entries()];
  root.innerHTML=`<div class="jr-chips" role="group" aria-label="Lọc theo khoá học"><button type="button" class="jr-chip" data-cat="" aria-pressed="${!cat}">Tất cả</button>${cats.map(([c,n])=>`<button type="button" class="jr-chip" data-cat="${c}" aria-pressed="${cat===c}">${esc(n)}</button>`).join("")}</div>
    <div class="jr-feed">${POSTS.filter(p=>!cat||p.cat===cat).map((p,i)=>postCard(p)+(i===2?inlineCTA():"")).join("")}</div>`;
  $$(".jr-chip",root).forEach(b=>b.onclick=()=>{setURL({tab:"feed",cat:b.dataset.cat});feed(b.dataset.cat);});
}
function albumView(by,id){
  const list=albums(by);
  if(id){const a=list.find(x=>x.id===id);if(a){
    root.innerHTML=`<button type="button" class="jr-back" data-back>‹ Tất cả album</button><h2 class="jr-h2">${esc(a.name)}</h2><p class="jr-sub">${a.photos.length} ảnh · ${a.posts.length} bài nhật ký</p>
      <div class="jr-photos">${a.photos.map((x,i)=>`<button type="button" class="jr-photo" data-lb-album="${a.id}" data-i="${i}"><img src="${x.src}" alt="${esc(x.alt)}" loading="lazy"></button>`).join("")}</div>`;
    $("[data-back]",root).onclick=()=>{setURL({tab:"album",by});albumView(by);};return;}}
  root.innerHTML=`<div class="jr-seg" role="group" aria-label="Sắp xếp album"><button type="button" data-by="course" aria-pressed="${by==="course"}">Theo khoá học</button><button type="button" data-by="month" aria-pressed="${by==="month"}">Theo tháng</button></div>
    <div class="jr-albums">${list.map(a=>`<button type="button" class="jr-album" data-album="${a.id}"><span class="jr-album__cover">${a.photos.slice(0,3).map(x=>`<img src="${x.src}" alt="" loading="lazy">`).join("")}</span><b>${esc(a.name)}</b><small>${a.photos.length} ảnh · cập nhật ${fmt(a.dates.sort().slice(-1)[0])}</small></button>`).join("")}</div>`;
  $$("[data-by]",root).forEach(b=>b.onclick=()=>{setURL({tab:"album",by:b.dataset.by});albumView(b.dataset.by);});
  $$("[data-album]",root).forEach(b=>b.onclick=()=>{setURL({tab:"album",by,album:b.dataset.album});albumView(by,b.dataset.album);scrollTo({top:$(".jr-tabs").offsetTop-90,behavior:"smooth"});});
}
function reviews(){
  root.innerHTML=`<p class="jr-note">Chỉ đăng cảm nhận học viên <b>đã đồng ý</b> (tick ô đồng ý trong form xin cảm nhận). Tên viết tắt · nghề nghiệp · khoá đã học.</p>
    <div class="jr-reviews">${REVIEWS.map(r=>`<figure class="jr-review"><blockquote>“${esc(r.text)}”</blockquote><figcaption><span class="jr-ava jr-ava--txt">${esc(r.name.split(" ").pop()[0])}</span><span><b>${esc(r.name)}</b><small>${esc(r.job)} · ${esc(r.course)}</small></span><time datetime="${r.date}">${fmt(r.date)}</time></figcaption></figure>`).join("")}</div>`;
}
/* chi tiết 1 bài = 1 trang riêng (SEO) */
function detail(p){
  $(".jr-tabs").hidden=true;
  document.title=`${p.title} · Lớp học thực tế · Việt Tinh Nguyên`;
  const rel=POSTS.filter(x=>x!==p&&x.cat===p.cat).concat(POSTS.filter(x=>x!==p&&x.cat!==p.cat)).slice(0,2);
  root.innerHTML=`<nav class="jr-bc" aria-label="Breadcrumb"><a href="index.html">Trang chủ</a> › <a href="lop-hoc-thuc-te.html">Lớp học thực tế</a> › <span>${esc(p.type)}</span></nav>
   <article class="jr-detail">
    <p class="jr-type jr-type--big">${p.type} · <time datetime="${p.date}">${fmt(p.date)}</time></p>
    <h1 class="jr-h1">${esc(p.title)}</h1>
    <dl class="jr-info"><div><dt>Khoá học</dt><dd><a href="${COURSE_LINK(p.cat)}">${esc(p.course)}</a> · Khoá ${p.k}</dd></div><div><dt>Ngày</dt><dd>${fmt(p.date)}</dd></div>
      <div><dt>Địa điểm / hình thức</dt><dd>${esc(p.place)} · ${esc(p.mode)}</dd></div><div><dt>Số học viên</dt><dd>${p.students}</dd></div><div><dt>Chứng chỉ</dt><dd>${esc(p.cert)}</dd></div></dl>
    ${p.body.map(t=>`<p>${esc(t)}</p>`).join("")}
    <div class="jr-photos jr-photos--detail">${p.photos.map((x,i)=>`<button type="button" class="jr-photo" data-lb="${p.slug}" data-i="${i}"><img src="${pic(x)}" alt="${esc(p.title)} — ảnh ${i+1}" loading="lazy"></button>`).join("")}</div>
    <aside class="jr-cta"><div><b>Quan tâm khoá ${esc(p.course)}?</b><span>Nhận lịch khai giảng gần nhất và học phí ưu đãi.</span></div><a class="btn btn--lime" href="${COURSE_LINK(p.cat)}">XEM KHOÁ HỌC</a><button class="btn btn--primary" data-quick="${esc(p.course)}" data-src="Trang bài · ${esc(p.title)}">NHẬN TƯ VẤN</button></aside>
   </article>
   <h2 class="jr-h2" style="margin-top:56px">Nhật ký khác</h2><div class="jr-feed">${rel.map(postCard).join("")}</div>`;
  /* schema.org — dev sinh ở server */
  const ld=document.createElement("script");ld.type="application/ld+json";ld.id="jr-ld";
  ld.textContent=JSON.stringify({"@context":"https://schema.org","@type":"Event","name":p.title,"startDate":p.date,"eventStatus":"https://schema.org/EventScheduled",
    "eventAttendanceMode":/Trực tuyến/.test(p.mode)?"https://schema.org/OnlineEventAttendanceMode":"https://schema.org/OfflineEventAttendanceMode",
    "location":/Trực tuyến/.test(p.mode)?{"@type":"VirtualLocation","url":"https://viettinhnguyen.vn"}:{"@type":"Place","name":p.place},
    "image":p.photos.map(x=>pic(x)),"description":p.body.join(" "),
    "organizer":{"@type":"Organization","name":"Công ty Giáo dục Việt Tinh Nguyên","url":"https://viettinhnguyen.vn"},
    "about":{"@type":"Course","name":p.course,"provider":{"@type":"Organization","name":"Việt Tinh Nguyên"}}});
  document.head.appendChild(ld);
}

/* ---------- Lightbox ---------- */
const lb=$("#jr-lb");let lbList=[],lbI=0,x0=null;
function lbOpen(list,i){lbList=list;lbI=i;lb.hidden=false;document.body.classList.add("lock");lbDraw();$(".jr-lb__close",lb).focus();}
function lbDraw(){const it=lbList[lbI];$("img",lb).src=it.src;$("img",lb).alt=it.alt;$(".jr-lb__cap",lb).textContent=`${lbI+1} / ${lbList.length} · ${it.alt.split(" — ")[0]}`;}
function lbGo(d){lbI=(lbI+d+lbList.length)%lbList.length;lbDraw();}
function lbClose(){lb.hidden=true;document.body.classList.remove("lock");}
$(".jr-lb__close",lb).onclick=lbClose;$(".jr-lb__prev",lb).onclick=()=>lbGo(-1);$(".jr-lb__next",lb).onclick=()=>lbGo(1);
lb.addEventListener("click",e=>{if(e.target===lb)lbClose();});
addEventListener("keydown",e=>{if(lb.hidden)return;if(e.key==="Escape")lbClose();if(e.key==="ArrowLeft")lbGo(-1);if(e.key==="ArrowRight")lbGo(1);});
lb.addEventListener("pointerdown",e=>{x0=e.clientX;});lb.addEventListener("pointerup",e=>{if(x0!==null&&Math.abs(e.clientX-x0)>50)lbGo(e.clientX<x0?1:-1);x0=null;});
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-lb]");if(b){const p=POSTS.find(x=>x.slug===b.dataset.lb);lbOpen(p.photos.map((x,i)=>({src:pic(x),alt:`${p.title} — ảnh ${i+1}`})),+b.dataset.i);return;}
  const a=e.target.closest("[data-lb-album]");if(a){const al=[...albums("course"),...albums("month")].find(x=>x.id===a.dataset.lbAlbum);lbOpen(al.photos,+a.dataset.i);}
});

/* ---------- Sidebar ---------- */
const side=$("#jr-side");
if(side){const al=albums("course");
  $(".jr-side__thumbs",side).innerHTML=al.flatMap(a=>a.photos.slice(0,2)).slice(0,6).map((x,i)=>`<button type="button" class="jr-photo" data-lb-album="${al[0].id}" data-i="0"><img src="${x.src}" alt="${esc(x.alt)}" loading="lazy"></button>`).join("");
  $(".jr-side__courses",side).innerHTML=[...new Map(POSTS.map(p=>[p.cat,p.course])).entries()].map(([c,n])=>`<a href="${COURSE_LINK(c)}">${esc(n)}</a>`).join("");
  $(".jr-side__all",side).onclick=()=>{setURL({tab:"album"});show("album");scrollTo({top:$(".jr-tabs").offsetTop-90,behavior:"smooth"});};
}

/* website: cột phải ghim 2 chiều như "Ưu đãi hot" trang Blog (dùng chung stickySide trong app.js) */
if(side&&window.stickySide)stickySide(side);
/* mobile: hàng "album nổi bật" dạng vòng tròn như Story Highlights của Instagram/Facebook — bấm để mở album */
/* [25/10] mobile: khối giới thiệu "ẩn khi cuộn xuống – hiện khi cuộn lên" (như thanh đầu trang Facebook/Google).
   Khối đầy đủ cao ~370px nên khi nổi dùng BẢN THU GỌN (logo · tên · nút tư vấn) để không che nội dung; thanh tab tự dịch xuống dưới bản thu gọn. */
const prof=$(".jr-profile");
if(prof){const bar=document.createElement("div");bar.className="jr-pbar";bar.setAttribute("aria-hidden","true");
  bar.innerHTML=`<span class="jr-ava"><img src="${IMG}icologo-class02-avatar.svg" alt=""></span><b>Việt Tinh Nguyên</b><button class="btn btn--primary" data-quick="" data-src="Thanh giới thiệu thu gọn (mobile)" tabindex="-1">NHẬN TƯ VẤN</button>`;
  document.body.appendChild(bar);
  const mq=matchMedia("(max-width:860px)");let lastY=scrollY,acc=0;
  const set=v=>{bar.classList.toggle("is-on",v);document.body.classList.toggle("jr-pbar-on",v);bar.setAttribute("aria-hidden",!v);$("button",bar).tabIndex=v?0:-1;};
  addEventListener("scroll",()=>{const y=scrollY,dy=y-lastY;lastY=y;
    if(!mq.matches||!lb.hidden){set(false);acc=0;return;}
    const past=prof.getBoundingClientRect().bottom<0;if(!past){set(false);acc=0;return;}
    acc=(Math.sign(dy)===Math.sign(acc))?acc+dy:dy;
    if(acc<-24)set(true);else if(acc>24)set(false);},{passive:true});
  mq.addEventListener("change",()=>set(false));}
const hl=$(".jr-highlights");
if(hl){hl.innerHTML=albums("course").map(a=>`<button type="button" class="jr-hl" data-hl="${a.id}"><span><img src="${a.photos[0].src}" alt=""></span><small>${esc(a.name.replace(/^(Nghiệp vụ|Phương pháp giảng dạy) /,""))}</small></button>`).join("");
  $$("[data-hl]",hl).forEach(b=>b.onclick=()=>{setURL({tab:"album",by:"course",album:b.dataset.hl});show("album",{by:"course",album:b.dataset.hl});scrollTo({top:$(".jr-tabs").offsetTop-8,behavior:"smooth"});});}
/* ---------- [25/10] Form "Nhận tư vấn" ngắn — dùng chung luồng "Gọi lại cho tôi" (COURSE-05) ----------
   Họ tên + SĐT + Khoá học đăng ký (tự điền theo bài/khoá đang xem — khách xoá & nhập tay được, có gợi ý danh sách khoá)
   + NGUỒN tự gắn (ẩn với khách): "Lớp học thực tế · <vị trí nút> · <bài>" → dev lưu vào sheet/CRM để đo hiệu quả trang.
   Gửi xong: điện thoại → tự mở Zalo tư vấn 0382602840 · máy tính → nút "Mở Zalo tư vấn". */
const QF=document.createElement("div");QF.className="modal";QF.id="m-quick";QF.setAttribute("role","dialog");QF.setAttribute("aria-modal","true");QF.setAttribute("aria-label","Nhận tư vấn");QF.dataset.sec="CLASS-POPUP · Nhận tư vấn (form ngắn)";
QF.innerHTML=`<div class="modal__overlay" data-qclose></div>
 <div class="modal__box qf-box">
  <button type="button" class="modal__close" data-qclose aria-label="Đóng"><svg viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="12.5" stroke="#c6e217" stroke-width="2"/><path d="M9.5 9.5l9 9M18.5 9.5l-9 9" stroke="#c6e217" stroke-width="2.2" stroke-linecap="round"/></svg></button>
  <form class="qf-form" novalidate>
   <h2>NHẬN TƯ VẤN</h2>
   <p class="qf-lead">Để lại số điện thoại, tư vấn viên gọi lại cho bạn sớm nhất <span style="white-space:nowrap">(trong giờ hành chính)</span></p>
   <div class="field"><label for="qf-name">Họ và tên</label><input id="qf-name" name="name" autocomplete="name" required><span class="field__err">Vui lòng nhập họ và tên</span></div>
   <div class="field"><label for="qf-phone">Số điện thoại</label><input id="qf-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" required><span class="field__err">Số điện thoại gồm 9–11 chữ số</span></div>
   <div class="field"><label for="qf-course">Khoá học đăng ký</label><input id="qf-course" name="course"></div>
   <input type="hidden" name="source">
   <button class="btn btn--lime qf-submit" type="submit">GỌI LẠI CHO TÔI</button>
   <p class="qf-dev">[Bản dựng] Nguồn ghi nhận: <b data-qsrc></b></p>
  </form>
  <div class="qf-done" hidden><span class="reg-card__tick" aria-hidden="true"></span><p><b>Đã nhận!</b><br>Việt Tinh Nguyên sẽ gọi bạn sớm.</p><p class="qf-zalo-note">Đang mở Zalo để bạn kết nối với tư vấn viên…</p>
   <a class="btn btn--lime" href="https://zalo.me/0382602840" target="_blank" rel="noopener">MỞ ZALO TƯ VẤN</a><button type="button" class="qf-again">Gửi số khác</button></div>
 </div>`;
document.body.appendChild(QF);
const qform=$(".qf-form",QF),qdone=$(".qf-done",QF),qc=qform.course;let qLast=null;
const qMob=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform));
/* Nút chung (khối giới thiệu, cột phải, thanh thu gọn, thẻ gợi ý) không gắn khoá → lấy khoá theo nội dung đang xem:
   trang bài → khoá của bài · bảng tin đang lọc 1 khoá → khoá đó · album theo khoá → khoá đó · còn lại để trống như form chuẩn */
function ctxCourse(){const u=new URLSearchParams(location.search),byCat=c=>(POSTS.find(x=>x.cat===c)||{}).course||"";
  const p=u.get("p")&&POSTS.find(x=>x.slug===u.get("p"));if(p)return p.course;
  if(u.get("cat"))return byCat(u.get("cat"));
  const al=u.get("album");if(al&&al.indexOf("course-")===0)return byCat(al.slice(7));return "";}
function quickOpen(course,src){qLast=document.activeElement;qform.hidden=false;qdone.hidden=true;QF.classList.remove("is-done");
  qc.value=course||ctxCourse();qform.source.value="Lớp học thực tế · "+(src||"Trang");$("[data-qsrc]",QF).textContent=qform.source.value;
  $$(".field",qform).forEach(f=>f.classList.remove("has-error"));QF.classList.add("open");document.body.classList.add("lock");setTimeout(()=>qform.name.focus(),80);}
function quickClose(){QF.classList.remove("open");document.body.classList.remove("lock");qLast&&qLast.focus&&qLast.focus();}
$$("[data-qclose]",QF).forEach(b=>b.onclick=quickClose);
addEventListener("keydown",e=>{if(e.key==="Escape"&&QF.classList.contains("open"))quickClose();});
qform.phone.addEventListener("input",()=>{qform.phone.value=qform.phone.value.replace(/[^0-9]/g,"");});
qform.addEventListener("submit",e=>{e.preventDefault();
  const okN=qform.name.value.trim().length>1,okP=/^[0-9]{9,11}$/.test(qform.phone.value);
  qform.name.closest(".field").classList.toggle("has-error",!okN);qform.phone.closest(".field").classList.toggle("has-error",!okP);
  if(!okN){qform.name.focus();return;}if(!okP){qform.phone.focus();return;}
  const b=$(".qf-submit",qform),t=b.textContent;b.disabled=true;b.textContent="ĐANG GỬI…";
  /* dev: POST {name, phone, course, source, page_url, thời gian} → sheet/CRM */
  setTimeout(()=>{b.disabled=false;b.textContent=t;qform.hidden=true;qdone.hidden=false;QF.classList.toggle("is-mobile",qMob);qform.reset();
    if(qMob)setTimeout(()=>{try{location.href="https://zalo.me/0382602840";}catch(_){}} ,1200);},800);});
$(".qf-again",QF).onclick=()=>{qdone.hidden=true;qform.hidden=false;qform.name.focus();};
document.addEventListener("click",e=>{const b=e.target.closest("[data-quick]");if(!b)return;e.preventDefault();e.stopPropagation();quickOpen(b.dataset.quick,b.dataset.src);},true);

/* ---------- Khởi động ---------- */
tabs.forEach(t=>t.onclick=()=>{setURL({tab:t.dataset.tab});show(t.dataset.tab);});
const one=POSTS.find(p=>p.slug===qs.get("p"));
if(one)detail(one);else show(qs.get("tab")||"feed",{cat:qs.get("cat"),by:qs.get("by"),album:qs.get("album")});
})();
