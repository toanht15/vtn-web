/* VTN — Bản dựng HTML v0.3 · tương tác dùng chung
   Không dùng framework/fetch → mở trực tiếp file .html vẫn chạy. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const IMG="assets/img/";
const page=document.body.dataset.page;
const params=new URLSearchParams(location.search);
const norm=s=>(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d").replace(/\s+/g," ").trim();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const catById=id=>VTN.categories.find(c=>c.id===id);
const blogCat=id=>VTN.blogCats.find(c=>c.id===id)||VTN.blogCats[0];
const postById=id=>VTN.posts.find(p=>p.id==id)||VTN.posts[0];
const X_ICON=(c="#c6e217")=>`<svg viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="12.5" stroke="${c}" stroke-width="2"/><path d="M10 10l8 8M18 10l-8 8" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/></svg>`;

/* ---------------- Toast ---------------- */
let toastT;
function toast(msg){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";t.setAttribute("role","status");document.body.appendChild(t);}
  t.textContent=msg;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),2600);}
window.vtnToast=toast;

/* ---------------- Header / Footer ---------------- */
const NAV=[["index.html","Trang chủ","index"],["khoa-hoc.html","Khoá học","course"],["blog.html","Blog","blog"],["lop-hoc-thuc-te.html","Lớp học thực tế","journal"],   /* [Chốt 25/10] trang Lớp học thực tế (nhật ký lớp học) */
  ["lien-he.html","Liên hệ","contact"],["gioi-thieu.html","Giới thiệu","about"]];
function navLinks(){const active=page==="post"?"blog":page;return NAV.map(([h,t,k])=>`<a href="${h}"${k===active?' aria-current="page"':""}>${t}</a>`).join("");}
function renderHeader(){
  if(document.body.hasAttribute("data-no-chrome"))return;
  const h=document.createElement("header");h.className="header";h.dataset.sec="NAV";
  h.innerHTML=`<div class="container header__inner">
    <a class="header__logo" href="index.html" aria-label="Việt Tinh Nguyên — Trang chủ"><img src="${IMG}logo-home01-nav.svg" alt="Việt Tinh Nguyên" width="175" height="32"></a>
    <nav class="nav" aria-label="Điều hướng chính">${navLinks()}</nav>
    <button class="burger" aria-label="Mở menu" aria-expanded="false"><span></span></button></div>`;
  document.body.prepend(h);
  const d=document.createElement("div");d.className="drawer";d.innerHTML=`<div class="drawer__overlay"></div><nav class="drawer__panel" aria-label="Menu di động"><button class="drawer__close" aria-label="Đóng menu">×</button>${navLinks()}</nav>`;
  document.body.appendChild(d);
  const open=v=>{d.classList.toggle("open",v);document.body.classList.toggle("lock",v);$(".burger",h).setAttribute("aria-expanded",v);};
  $(".burger",h).onclick=()=>open(true);$(".drawer__overlay",d).onclick=()=>open(false);$(".drawer__close",d).onclick=()=>open(false);
}
function renderFooter(){
  if(document.body.hasAttribute("data-no-chrome"))return;
  const f=document.createElement("footer");f.className="footer";f.dataset.sec="FOOTER";
  f.innerHTML=`<div class="footer__main"><div class="container footer__grid">
    <div class="footer__col"><h3>Về chúng tôi</h3><a href="gioi-thieu.html">Giới thiệu</a><a href="khoa-hoc.html">Khóa học</a><a href="blog.html">Blog</a><a href="lop-hoc-thuc-te.html">Lớp học thực tế</a><a href="lien-he.html">Liên hệ</a>${socials()}</div>
    <div class="footer__col"><h3>Khoá học nổi bật</h3>
      <a href="khoa-hoc.html?cat=cdnn">CDNN Giáo viên</a><a href="khoa-hoc.html?cat=nvsp">NVSP các cấp</a><a href="khoa-hoc.html?cat=vtlt">Văn thư lưu trữ</a>
      <a href="khoa-hoc.html?cat=ta">Tiếng anh (A1 - B2)</a><a href="khoa-hoc.html?cat=th">Tin học</a><a href="khoa-hoc.html?cat=kt">Kế toán</a></div>
    <div class="footer__col footer__col--acc"><h3>Tư vấn hỗ trợ</h3><div class="footer__body"><div><a href="tel:0382602840">Phòng Đào tạo: 0382.602.840</a><a href="mailto:hotro247@viettinhnguyen.com">Email: hotro247@viettinhnguyen.com</a>
      <p>Địa chỉ: Block B - Tầng 16, Luxcity<br>528 Huỳnh Tấn Phát,<br>Phường Tân Thuận, TP. Hồ Chí Minh</p></div></div></div>
    <div class="footer__col footer__col--acc footer__col--partner"><h3>Hợp tác tuyển sinh</h3><div class="footer__body"><div><a href="tel:0785427056">Liên hệ: 0785.427.056</a><a href="mailto:doitac.ctv@viettinhnguyen.com">Email: doitac.ctv@viettinhnguyen.com</a></div></div>
      <div class="footer__cta"><p class="footer__help">Bạn có bất cứ thắc mắc gì và cần được tư vấn. Hãy để lại số điện thoại của bạn. Chúng tôi sẽ liên hệ với bạn ngay để kịp thời hỗ trợ bạn.</p>
      <button class="btn btn--accent" data-open-form>NHẬN TƯ VẤN NGAY</button></div></div></div></div>
  <div class="footer__legal"><div class="container footer__legal-grid">
    <div class="footer__company"><img src="${IMG}logo-home10-footer.svg" alt="Việt Tinh Nguyên"><div><p>Công ty TNHH Giáo dục Việt Tinh Nguyên<br><span class="legal-x">Mã số thuế: 0318813550<br>Trụ sở chính: 243/4/25 Hoàng Diệu, Phường<br>Khánh Hội, TP. Hồ Chí Minh<br>Tên thương hiệu: Việt Tinh Nguyên<br></span>© Copyright Việt Tinh Nguyên 2026</p>
      <button type="button" class="legal-toggle" aria-expanded="false" aria-controls="legal-more">Thông tin doanh nghiệp</button></div></div>
    <div class="legal-more" id="legal-more"><div><p>Đơn vị tư vấn tuyển sinh và hỗ trợ hồ sơ, kết nối học viên toàn quốc với các chương trình bồi dưỡng nghiệp vụ ngắn hạn do Trường Đại học, Học viện và Viện đối tác tổ chức:<br>- Ngạch công chức và Quản lý nhà nước<br>- Nghiệp vụ sư phạm và Chức danh nghề nghiệp<br>- Văn thư – Lưu trữ, Kế toán, Tâm lý, Kỹ năng và Đào tạo nghề</p><p>Chứng chỉ do Trường/Viện đối tác cấp theo đúng quy định.</p></div></div></div></div>`;
  document.body.appendChild(f);
  /* [Chốt 24/10] Footer mobile gọn: "Tư vấn hỗ trợ" & "Hợp tác tuyển sinh" thành mục thu/mở (mặc định thu); desktop luôn mở */
  const mq=matchMedia("(max-width:860px)"),heads=$$(".footer__col--acc>h3",f);
  const setup=()=>heads.forEach(h=>{if(mq.matches){h.setAttribute("role","button");h.tabIndex=0;h.setAttribute("aria-expanded",h.parentNode.classList.contains("is-open"));}else{h.removeAttribute("role");h.removeAttribute("tabindex");h.removeAttribute("aria-expanded");}});
  heads.forEach(h=>{const tg=()=>{if(!mq.matches)return;const o=h.parentNode.classList.toggle("is-open");h.setAttribute("aria-expanded",o);};h.addEventListener("click",tg);h.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tg();}});});
  mq.addEventListener("change",setup);setup();
  /* [Chốt 24/10] Phần pháp lý mobile: chỉ hiện tên công ty + ©; bấm "Thông tin doanh nghiệp" để xem MST, trụ sở, mô tả */
  const lt=$(".legal-toggle",f);lt.onclick=()=>{const o=$(".footer__legal",f).classList.toggle("is-open");lt.setAttribute("aria-expanded",o);};
}
function socials(extra=""){
  return `<div class="socials ${extra}">${[["fb","Facebook"],["linkedin","LinkedIn"],["threads","Threads"],["instagram","Instagram"]].map(([k,n])=>`<a href="#" data-social="${n}" aria-label="${n}"><img src="${IMG}${k}-home10-icon.svg" alt=""></a>`).join("")}</div>`;
}
window.vtnSocials=socials;

/* ---------------- Modals ---------------- */
function renderModals(){
  const wrap=document.createElement("div");
  wrap.innerHTML=`
  <div class="modal" id="m-form" role="dialog" aria-modal="true" aria-labelledby="m-form-t" data-sec="POPUP-FORM">
    <div class="modal__overlay" data-close></div>
    <div class="modal__box form-box">
      <button class="modal__close" data-close aria-label="Đóng">${X_ICON()}</button>
      <h2 id="m-form-t">ĐĂNG KÝ KHOÁ HỌC</h2>
      <form novalidate>
        <div class="field"><label for="f-name">Họ và tên</label><input id="f-name" name="name" autocomplete="name" required><span class="field__err">Vui lòng nhập họ và tên</span></div>
        <div class="row">
          <div class="field"><label for="f-dob">Ngày tháng năm sinh</label><input id="f-dob" name="dob" type="date"></div>
          <div class="field"><span style="font-size:18px;font-weight:700">Giới tính</span>${genderHTML("pf")}</div>
        </div>
        <div class="field"><label for="f-phone">Số điện thoại</label><input id="f-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" required><span class="field__err">Số điện thoại gồm 9–11 chữ số</span></div>
        <div class="field"><label for="f-course">Khoá học đăng ký</label><input id="f-course" name="course"></div>
        <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required><span class="field__err">Email chưa đúng định dạng</span></div>
        <button class="btn btn--lime" type="submit">NHẬN TƯ VẤN NGAY</button>
      </form>
      <div class="form-ok" role="status"><b>Đã gửi thông tin!</b>Việt Tinh Nguyên sẽ liên hệ bạn sớm nhất.<br><small>(Bản dựng: dữ liệu không được gửi đi)</small></div>
    </div>
  </div>
  <div class="modal" id="m-post" role="dialog" aria-modal="true" aria-label="Nội dung bài viết" data-sec="POPUP-BLOG">
    <div class="modal__overlay" data-close></div>
    <div class="modal__box post-box">
      <button class="modal__close" data-close aria-label="Đóng">${X_ICON("#5246f2")}</button>
      <div class="post-box__progress" aria-hidden="true"><i></i></div>
      <div class="post-box__scroll" tabindex="0"></div>
    </div>
  </div>
  <div class="modal" id="m-ai" role="dialog" aria-modal="true" aria-label="Trợ lý Việt Tinh Nguyên" data-sec="POPUP-AI">
    <div class="modal__overlay" data-close></div>
    <!-- [Chốt 25/10] UI tham khảo Gemini web: đầu khung có tên trợ lý · màn chào + câu hỏi gợi ý khi chưa chat · tin bot không bong bóng, có avatar ·
         ô nhập bo 20px, tự cao theo nội dung (Enter gửi · Shift+Enter xuống dòng), nút gửi tròn đặc · dòng lưu ý AI dưới ô nhập -->
    <div class="modal__box ai-box is-empty">
      <div class="ai-head"><span class="ai-ava"><img src="${IMG}bot.svg" alt=""></span><b>Trợ lý Việt Tinh Nguyên</b><span class="ai-head__tag">AI</span></div>
      <button class="modal__close" data-close aria-label="Đóng">${X_ICON("#5246f2")}</button>
      <div class="ai-welcome"><h3><span>Xin chào!</span><br>Mình có thể giúp gì cho bạn?</h3>
        <div class="ai-chips">${["Học phí khoá Văn thư lưu trữ?","Lịch khai giảng gần nhất?","Chứng chỉ có giá trị bao lâu?","Ưu đãi đang có"].map(t=>`<button type="button" class="ai-chip" data-ask="${t}">${t}</button>`).join("")}</div></div>
      <div class="ai-log" aria-live="polite"></div>
      <form class="ai-input"><textarea name="q" rows="1" placeholder="Hỏi trợ lý Việt Tinh Nguyên" autocomplete="off" aria-label="Nhập câu hỏi"></textarea><button type="submit" aria-label="Gửi" disabled><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form>
      <p class="ai-note">Trợ lý AI có thể nhầm lẫn. Học phí, lịch khai giảng vui lòng xác nhận lại với tư vấn viên.</p>
    </div>
  </div>`;
  document.body.append(...wrap.children);
  $$(".modal").forEach(m=>$$("[data-close]",m).forEach(b=>b.addEventListener("click",()=>closeModal(m))));
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){const m=$(".modal.open");if(m)closeModal(m);}});
  initForm($("#m-form form"));
  const aiF=$("#m-ai .ai-input"),aiT=aiF.q,aiB=$("button",aiF);
  const aiFit=()=>{aiT.style.height="auto";aiT.style.height=Math.min(aiT.scrollHeight,160)+"px";aiB.disabled=!aiT.value.trim();};
  aiT.addEventListener("input",aiFit);
  aiT.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();aiF.requestSubmit();}});
  aiF.addEventListener("submit",e=>{e.preventDefault();if(aiT.value.trim()){aiAsk(aiT.value.trim());aiT.value="";aiFit();}});
  $$("#m-ai [data-ask]").forEach(c=>c.onclick=()=>aiAsk(c.dataset.ask));
}
let lastFocus;
function openModal(m){lastFocus=document.activeElement;m.classList.add("open");document.body.classList.add("lock");setTimeout(()=>{const f=$("input,button:not([data-close]),.post-box__scroll",m.querySelector(".modal__box"));f&&f.focus();},60);}
function closeModal(m){m.classList.remove("open");if(!$(".modal.open"))document.body.classList.remove("lock");lastFocus&&lastFocus.focus&&lastFocus.focus();}

function genderHTML(p){return `<div class="gender" data-v="nam" role="radiogroup" aria-label="Giới tính"><span class="gender__thumb"></span>
  <label class="on"><input type="radio" name="${p}-g" value="nam" checked>Nam</label><label><input type="radio" name="${p}-g" value="nu">Nữ</label></div>`;}
function initGender(root){$$(".gender",root).forEach(g=>$$("input",g).forEach(i=>i.addEventListener("change",()=>{g.dataset.v=i.value;$$("label",g).forEach(l=>l.classList.toggle("on",$("input",l).checked));})));}
window.vtnGenderHTML=genderHTML;

function initForm(form){
  if(!form)return; initGender(form);
  const box=form.closest(".form-box,.reg-card");
  const rules={name:v=>v.trim().length>1,phone:v=>/^[0-9]{9,11}$/.test(v.replace(/\s/g,"")),email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())};
  $$("input[name=phone]",form).forEach(i=>i.addEventListener("input",()=>{i.value=i.value.replace(/[^0-9]/g,"");}));   /* [SPEC] SĐT chỉ nhận số */
  $$("input",form).forEach(i=>i.addEventListener("blur",()=>{if(rules[i.name]&&i.value)i.closest(".field").classList.toggle("has-error",!rules[i.name](i.value));}));
  form.addEventListener("submit",e=>{
    e.preventDefault();let ok=true;
    Object.keys(rules).forEach(n=>{const i=form.elements[n];if(!i||i.disabled)return;const bad=!rules[n](i.value);i.closest(".field").classList.toggle("has-error",bad);if(bad&&ok){i.focus();ok=false;}});
    if(!ok)return;   /* [SPEC] giữ lại dữ liệu khi lỗi */
    const b=$("button[type=submit]",form),t=b.innerHTML;b.disabled=true;b.innerHTML=`<span class="spinner" style="border-top-color:#333"></span> ĐANG GỬI…`;
    setTimeout(()=>{b.disabled=false;b.innerHTML=t;if(box.classList.contains("form-box")){box.classList.add("is-sent");setTimeout(()=>{form.reset();$$(".gender",form).forEach(g=>{g.dataset.v="nam";$$("label",g).forEach((l,k)=>l.classList.toggle("on",!k));});},300);}else if(box.classList.contains("is-quick")){box.classList.add("is-done");$(".reg-card__done",box).hidden=false;
        /* [Chốt 24/10] điện thoại/máy tính bảng: lưu lead xong → tự chuyển sang Zalo tư vấn (zalo.me mở app Zalo nếu đã cài, hiện nút Kết bạn) */
        const za=$(".reg-card__zalo",box),mob=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform));
        box.classList.toggle("is-mobile",mob);if(za&&mob)setTimeout(()=>{try{location.href=za.href;}catch(_){}},1200);const keep=form.elements.interest&&form.elements.interest.value;form.reset();if(keep)form.elements.interest.value=keep;$(".reg-card__done",box).focus&&$(".reg-card__again",box).focus({preventScroll:true});}
      else{toast("Đã gửi đăng ký! (bản dựng: chưa gửi dữ liệu)");form.reset();}},900);
  });
}
function openForm(course){const m=$("#m-form");$(".form-box",m).classList.remove("is-sent");if(course!==undefined)$("#f-course").value=course||"";openModal(m);}
window.vtnOpenForm=openForm;

/* Popup bài blog (Hình 5) */
/* [Chốt 24/10] ĐỌC THOÁNG TRÊN MOBILE — không cắt nội dung, chỉ đổi cách trình bày:
   ước tính thời gian đọc (≈200 từ/phút; dev tính từ nội dung thật) · chia đoạn quá dài thành đoạn ngắn theo ranh giới câu (~3 câu/đoạn) · thanh tiến độ đọc */
const readMins=p=>Math.max(1,Math.round((p.words||620)/200));
function airyBody(root,all){if(!all&&!matchMedia("(max-width:860px)").matches)return;   /* all=true: popup blog (mọi cỡ màn hình) */
  $$(".post-body p",root).forEach(p=>{if(p.dataset.split||p.textContent.length<320||p.children.length)return;
    const ss=p.textContent.match(/[^.!?…]+[.!?…]+["”)]?\s*|[^.!?…]+$/g)||[p.textContent];if(ss.length<4)return;
    const chunks=[];for(let i=0;i<ss.length;i+=3)chunks.push(ss.slice(i,i+3).join("").trim());
    const frag=document.createDocumentFragment();chunks.forEach(c=>{const n=document.createElement("p");n.textContent=c;n.dataset.split=1;frag.appendChild(n);});p.replaceWith(frag);});}
function postHTML(p,full){
  return `<div class="ph post-box__img" data-ratio="Ảnh bài viết 3:2"></div>
  <div class="post-meta"><span class="tag">${p.catName}</span><span>${p.date==="Hôm nay"?"24/5/2026":p.date}</span><i class="post-meta__br" aria-hidden="true"></i><span class="post-meta__dot">•</span><span>${p.views} lượt xem</span><span class="post-meta__read">· ${readMins(p)} phút đọc</span>
  <button class="post-meta__share" data-share aria-label="Chia sẻ bài viết"><img src="${IMG}share.svg" alt=""></button></div>
  <h2 class="post-title">${esc(p.title)}</h2>
  <div class="post-body"><h4>Lorem ipsum dolor sit amet</h4><p>Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium</p>
  <h4>Doloremque laudantium,</h4><p>doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo. Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit, sed quia non numquam eius modi tempora incidunt ut labore et dolore magnam aliquam quaerat voluptatem. Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.${full?" Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo. Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.":""}</p></div>`;
}
window.vtnPostHTML=postHTML;
/* [Chốt 24/10] POPUP-BLOG mobile: vuốt xuống ở đầu bài (khi đang ở trên cùng) để đóng tấm */
let postSwipe=false;function initPostSwipe(m){if(postSwipe)return;postSwipe=true;const box=$(".post-box",m),sc=$(".post-box__scroll",m);let y0=null,dy=0;
  box.addEventListener("touchstart",e=>{if(innerWidth>860||sc.scrollTop>0)return;y0=e.touches[0].clientY;dy=0;},{passive:true});
  box.addEventListener("touchmove",e=>{if(y0===null)return;dy=e.touches[0].clientY-y0;if(dy>0){box.style.transition="none";box.style.transform=`translateY(${dy}px)`;}},{passive:true});
  box.addEventListener("touchend",()=>{if(y0===null)return;box.style.transition="";box.style.transform="";if(dy>110)closeModal(m);y0=null;});}
function openPost(id){initPostSwipe($("#m-post"));const m=$("#m-post"),p=postById(id);const s=$(".post-box__scroll",m);s.innerHTML=postHTML(p,true);airyBody(s,true);s.scrollTop=0;
  const bar=$(".post-box__progress i",m);s.onscroll=()=>{const k=s.scrollTop/Math.max(1,s.scrollHeight-s.clientHeight);bar.style.transform=`scaleX(${k})`;};s.onscroll();openModal(m);}
window.vtnOpenPost=openPost;

/* Popup AI (Hình 6) — bản dựng giả lập trả lời; dev nối API thật */
/* [Chốt 25/10] so khớp chặt hơn: từ ≤3 ký tự (vd "su", "ho", "chi") phải trùng NGUYÊN âm tiết, từ dài hơn khớp đầu từ · truy vấn nhiều từ phải khớp đủ các từ
   · từ viết tắt được mở rộng (NVSP = nghiệp vụ sư phạm, CDNN = chức danh nghề nghiệp) */
const ABBR={nvsp:"nghiep vu su pham",cdnn:"chuc danh nghe nghiep",ktt:"ke toan truong",tlhd:"tam ly hoc duong"};
/* từ hỏi/từ đệm bỏ qua khi tìm (để câu hỏi tự nhiên như "học phí khoá văn thư bao nhiêu" vẫn ra khoá Văn thư) · truy vấn >2 từ chỉ cần khớp ≥60% số từ */
const QSTOP=new Set(["phi","khoa","bao","nhieu","gi","nao","the","la","co","khong","toi","muon","can","hoi","ve","cho","cua","va","voi","dau","khi","thi","duoc","mot","cac","nhung","trong","tim","hieu","them"]);
const qWords=n=>n.split(" ").filter(w=>w.length>1&&!QSTOP.has(w));
const need=k=>k<=2?k:Math.ceil(k*.6);
const tokHit=(toks,w)=>w.length<=3?toks.includes(w):toks.some(t=>t.startsWith(w));
const expand=t=>t.replace(/\b(nvsp|cdnn|ktt|tlhd)\b/g,(m)=>m+" "+ABBR[m]);
/* [Chốt 25/10] KHÔNG hiển thị / tìm theo tên trường (website chỉ giới thiệu khoá VTN đang tuyển sinh, không gắn trường) */
function searchCourses(q,limit=8){
  const n=norm(q);if(n.length<2)return[];
  const words=qWords(n);if(!words.length)return[];
  return VTN.search.map(([name,school,cat])=>{const full=expand(norm(name)),toks=full.split(/[^a-z0-9&]+/);let sc=0,hit=0;if(expand(norm(name)).includes(n))sc+=10;words.forEach(w=>{if(tokHit(toks,w)){sc+=2;hit++;}});return{name,school,cat,sc,hit};})
    .filter(r=>r.sc>=10||r.hit>=need(words.length)).sort((a,b)=>b.sc-a.sc).slice(0,limit);
}
/* [Chốt 25/10] Tìm bài viết cho thanh tìm kiếm chung: khớp tiêu đề (+10 nếu chứa nguyên cụm) · mỗi từ khớp đầu từ trong tiêu đề (+2) / hashtag (+2) / tên chuyên mục (+1).
   Dev: dùng chung 1 chỉ mục tìm kiếm (search index) cho khoá học + bài viết; bài mới đăng trên CMS tự vào chỉ mục. */
/* [Chốt 25/10] nhóm "Bài viết & lớp học": gộp bài blog + bài Lớp học thực tế (nhãn nhỏ cho biết nguồn) — không thêm nhóm thứ 4 để dropdown gọn */
const searchDocs=()=>(VTN.posts||[]).map(p=>({...p,url:`bai-viet.html?id=${p.id}`})).concat((VTN.journal||[]).map((j,i)=>({id:1000+i,title:j.title,catName:"Lớp học thực tế",tags:[j.course,j.type,"lop hoc thuc te","chung chi"],url:`lop-hoc-thuc-te.html?p=${j.slug}`})));
function searchPosts(q,limit=3){
  const n=norm(q);if(n.length<2)return[];
  const words=qWords(n);if(!words.length)return[];
  return searchDocs().map(p=>{const tt=norm(p.title).split(/[^a-z0-9&]+/),tg=norm((p.tags||[]).join(" ")).replace(/#/g," ").split(/\s+/),ct=norm(p.catName).split(" ");let sc=0;
      let hit=0;if(norm(p.title).includes(n))sc+=10;words.forEach(w=>{const a=tokHit(tt,w),b=tg.some(t=>t.includes(w)),c=tokHit(ct,w);if(a)sc+=2;if(b)sc+=2;if(c)sc+=1;if(a||b||c)hit++;});return{p,sc,hit};})
    .filter(r=>r.sc>=10||r.hit>=need(words.length)).sort((a,b)=>b.sc-a.sc||a.p.id-b.p.id).slice(0,limit).map(r=>r.p);
}
function aiAsk(q){
  const log=$("#m-ai .ai-log");$("#m-ai .ai-box").classList.remove("is-empty");
  log.insertAdjacentHTML("beforeend",`<div class="msg-user">${esc(q)}</div><div class="msg-bot"><span class="ai-ava" aria-hidden="true"><img src="${IMG}bot.svg" alt=""></span><div class="msg-bot__body typing-wrap"><span class="typing"><i></i><i></i><i></i></span></div></div>`);
  log.scrollTop=log.scrollHeight;
  setTimeout(()=>{
    const hits=searchCourses(q,4);const t=$(".typing-wrap",log);
    t.classList.remove("typing-wrap");
    t.innerHTML=hits.length
      ? `Cảm ơn bạn đã quan tâm! Việt Tinh Nguyên có một số khoá liên quan tới “${esc(q)}”:<ul>${hits.map(h=>`<li><a href="khoa-hoc.html?q=${encodeURIComponent(h.name)}">${esc(h.name)}</a></li>`).join("")}</ul>Bạn muốn mình gửi lịch khai giảng và học phí chi tiết không?<br><button class="btn btn--primary" data-open-form="${esc(hits[0].name)}">NHẬN TƯ VẤN NGAY</button>`
      : `Cảm ơn bạn đã hỏi về “${esc(q)}”. Hiện mình chưa tìm thấy khoá học trùng khớp trong danh mục. Bạn để lại thông tin, chuyên viên tư vấn của Việt Tinh Nguyên sẽ liên hệ hỗ trợ ngay nhé.<br><button class="btn btn--primary" data-open-form="${esc(q)}">NHẬN TƯ VẤN NGAY</button>`;
    t.insertAdjacentHTML("beforeend",`<div class="msg-bot__dev">[Bản dựng] Câu trả lời giả lập — dev thay bằng API trợ lý AI (Gemini).</div>`);
    log.scrollTop=log.scrollHeight;
  },900);
}
function openAI(q){const m=$("#m-ai");$(".ai-log",m).innerHTML="";$(".ai-box",m).classList.add("is-empty");openModal(m);if(q)aiAsk(q);else setTimeout(()=>$("textarea",m).focus(),80);}
window.vtnOpenAI=openAI;

/* ---------------- Search (HOME-02 / COURSE-02) ---------------- */
function initSearch(){
  $$(".search").forEach(form=>{
    const input=$("input",form),box=$(".suggest",form);let active=-1,items=[],timer;
    const close=()=>{box.classList.remove("open");input.setAttribute("aria-expanded","false");active=-1;};
    const go=name=>{location.href="khoa-hoc.html?q="+encodeURIComponent(name);};
    function render(){
      const q=input.value;if(norm(q).length<2){close();return;}      /* [SPEC] gợi ý sau ≥2 ký tự */
      box.innerHTML=`<div class="suggest__loading"><span class="spinner"></span>Đang tìm…</div>`;box.classList.add("open");input.setAttribute("aria-expanded","true");
      clearTimeout(timer);timer=setTimeout(()=>{
        /* [Chốt 25/10] 1 ô tìm duy nhất — gợi ý chia 3 nhóm: Khoá học (tối đa 5) · Bài viết (tối đa 3) · Hỏi trợ lý AI */
        items=searchCourses(q,5);active=-1;const posts=searchPosts(q,3);
        const nq=norm(q);
        const hl=s=>{const i=norm(s).indexOf(nq);return i<0?esc(s):esc(s.slice(0,i))+"<mark>"+esc(s.slice(i,i+q.length))+"</mark>"+esc(s.slice(i+q.length));};
        box.innerHTML=(items.length?`<div class="suggest__group">Khoá học</div>`+items.map((r,i)=>`<button type="button" class="suggest__item" role="option" data-i="${i}"><span>${hl(r.name)}</span></button>`).join(""):"")
          +(posts.length?`<div class="suggest__group">Bài viết &amp; lớp học</div>`+posts.map(p=>`<a class="suggest__item suggest__item--post" role="option" href="${p.url}"><span>${hl(p.title.replace(/\.$/,""))}</span><small>${esc(p.catName)}</small></a>`).join(""):"")
          +(!items.length&&!posts.length?`<div class="suggest__empty">Chưa có khoá học hay bài viết trùng khớp với “${esc(q)}”.</div>`:"")
          +`<div class="suggest__group">Hoặc hỏi trực tiếp</div><button type="button" class="suggest__ai" data-ai><img src="${IMG}bot.svg" alt="">Hỏi trợ lý Việt Tinh Nguyên${items.length||posts.length?"":" · hoặc nhận tư vấn"}</button>`;
        $$(".suggest__item[data-i]",box).forEach(b=>b.onclick=()=>go(items[b.dataset.i].name));
        $("[data-ai]",box).onclick=()=>{close();openAI(input.value.trim());};
      },220);
    }
    input.addEventListener("input",render);
    input.addEventListener("focus",()=>{if(norm(input.value).length>=2)render();});
    input.addEventListener("keydown",e=>{
      const opts=$$(".suggest__item,.suggest__ai",box);if(!box.classList.contains("open")||!opts.length)return;
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();active=(active+(e.key==="ArrowDown"?1:-1)+opts.length)%opts.length;opts.forEach((o,i)=>o.classList.toggle("is-active",i===active));}
      if(e.key==="Escape")close();
    });
    document.addEventListener("click",e=>{if(!form.contains(e.target))close();});
    form.addEventListener("submit",e=>{
      e.preventDefault();const opts=$$(".suggest__item,.suggest__ai",box);
      if(active>=0&&opts[active]){opts[active].click();return;}
      const q=input.value.trim();if(!q){input.focus();return;}
      const exact=VTN.search.find(r=>norm(r[0])===norm(q));
      close();
      if(exact)go(exact[0]); else openAI(q);   /* Nội dung không nằm trong dropdown → Popup AI */
    });
    /* Floating khi cuộn qua vị trí gốc */
    const anchor=form.parentElement;
    const io=new IntersectionObserver(([en])=>{const past=!en.isIntersecting&&en.boundingClientRect.top<0;const was=form.classList.contains("is-floating");if(past===was)return;
      form.classList.toggle("is-floating",past);
      if(!past){close();form.classList.remove("is-docking");void form.offsetWidth;form.classList.add("is-docking");}   /* về vị trí cũ: trượt lên + hiện dần */
    },{rootMargin:"-10px 0px 0px 0px"});
    form.addEventListener("animationend",e=>{if(e.animationName==="dockIn")form.classList.remove("is-docking");});
    /* [Chốt 25/10] giữ chỗ = chiều cao THẬT của thanh (cập nhật khi font tải xong / xoay màn hình) — trước đây đo 1 lần lúc font chưa tải → dư ~19px trên mobile */
    const holdH=()=>{if(!form.classList.contains("is-floating"))anchor.style.minHeight=form.offsetHeight+"px";};holdH();if(window.ResizeObserver)new ResizeObserver(holdH).observe(form);io.observe(anchor);
    /* [Chốt 24/10] Mobile — thanh nổi ở đáy KHÔNG che nội dung:
       cuộn xuống (đang đọc) → thanh trượt xuống ẩn · cuộn lên (muốn tìm) → thanh hiện lại ·
       áp dụng tới hết trang (kể cả footer) · đang gõ / mở gợi ý → luôn hiện ·
       ngừng cuộn ~1.2s (người dùng đã tìm thấy & đang đọc) → thanh tự hiện lại; riêng khi đã chạm đáy trang thì không tự hiện để không che thông tin công ty (cuộn lên mới hiện). */
    const mob=matchMedia("(max-width:860px)");let lastY=scrollY,acc=0,idle;
    /* bàn phím ảo: giữ thanh nổi ngay trên bàn phím & giới hạn chiều cao danh sách gợi ý theo phần màn hình còn thấy */
    const vv=window.visualViewport;const fit=()=>{if(!mob.matches||!form.classList.contains("is-floating")){form.style.bottom="";return;}
      const vh=vv?vv.height:innerHeight,kb=vv?Math.max(0,innerHeight-(vv.offsetTop+vv.height)):0;form.style.bottom=(12+kb)+"px";
      form.style.setProperty("--sg-max",Math.max(160,vh-form.offsetHeight-12-34)+"px");};
    if(vv){vv.addEventListener("resize",fit);vv.addEventListener("scroll",fit);}input.addEventListener("focus",fit);input.addEventListener("input",fit);addEventListener("resize",fit);
    const setAway=v=>form.classList.toggle("is-away",v);
    addEventListener("scroll",()=>{const y=scrollY,dy=y-lastY;lastY=y;
      if(!mob.matches||!form.classList.contains("is-floating")){setAway(false);acc=0;return;}
      if(form.contains(document.activeElement)||box.classList.contains("open")){setAway(false);return;}
      acc=(Math.sign(dy)===Math.sign(acc))?acc+dy:dy;
      if(acc>24)setAway(true);else if(acc<-24)setAway(false);
      clearTimeout(idle);idle=setTimeout(()=>{const atEnd=scrollY>=document.documentElement.scrollHeight-innerHeight-4;
        if(mob.matches&&form.classList.contains("is-floating")&&!atEnd){setAway(false);acc=0;}},1200);},{passive:true});
  });
}
function searchHTML(){return `<form class="search" role="search" autocomplete="off">
  <label for="q-main">Tôi&nbsp;muốn&nbsp;tìm&nbsp;hiểu&nbsp;thêm&nbsp;về <span style="white-space:nowrap">khóa bồi dưỡng</span></label>
  <div class="search__field"><input id="q-main" role="combobox" aria-expanded="false" aria-autocomplete="list" placeholder="Nhập thông tin bạn muốn tìm kiếm">
  <button class="search__btn" type="submit" aria-label="Tìm kiếm"><img src="${IMG}search-home02-icon.svg" alt=""></button></div>
  <div class="suggest" role="listbox"></div></form>`;}
$$("[data-search]").forEach(el=>el.innerHTML=searchHTML());

/* ---------------- Global clicks ---------------- */
document.addEventListener("click",e=>{
  const f=e.target.closest("[data-open-form]");if(f){e.preventDefault();openForm(f.getAttribute("data-open-form")||"");return;}
  const p=e.target.closest("[data-open-post]");if(p){e.preventDefault();openPost(p.getAttribute("data-open-post"));return;}
  const s=e.target.closest("[data-social]");if(s){e.preventDefault();toast(`${s.dataset.social}: chờ URL chính thức của VTN`);return;}
  const sh=e.target.closest("[data-share]");if(sh){e.preventDefault();const url=location.href.split("#")[0];(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>toast("Đã sao chép liên kết bài viết"),()=>toast("Chia sẻ: sao chép liên kết trên thanh địa chỉ"));}
});

/* ---------------- Reveal + review tools ---------------- */
function initReveal(){
  const els=$$(".reveal");if(!("IntersectionObserver"in window)){els.forEach(e=>e.classList.add("in"));return;}
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target);}}),{threshold:.12});
  els.forEach(e=>io.observe(e));
}
function reviewTools(){
  const t=document.createElement("div");t.className="review-tools";
  t.innerHTML=`<button type="button" aria-pressed="false" title="Hiện/ẩn mã section để ghi feedback">Mã section</button><a href="ghi-chu.html">Ghi chú duyệt</a>`;
  document.body.appendChild(t);const b=$("button",t);
  let on=false;try{on=localStorage.getItem("vtn-sec")==="1";}catch(e){}
  const set=v=>{on=v;document.body.classList.toggle("show-sec",v);b.setAttribute("aria-pressed",v);try{localStorage.setItem("vtn-sec",v?"1":"0");}catch(e){}};
  set(on);b.onclick=()=>set(!on);
  if($(".career[data-mode]"))careerDemo(t);
}
/* [Chốt 24/10] HOME-07 (mọi cỡ màn hình) — cụm chữ luôn nằm trong mảng #c6e217 với khoảng cách an toàn như thiết kế.
   Mảng = path SVG (desktop/tablet: khối tròn 1920×384 · mobile: vòm 1200×1200). Kiểm tra các điểm trên viền nhãn & tiêu đề:
   phải nằm trong mảng và cách mép mảng ≥ m (desktop 28/384 · mobile 36/1200, đúng như hình thiết kế); không đạt → giảm --fit từng bước. */
function careerFit(){
  const c=$(".career[data-mode]");if(!c)return;const box=$(".career__text",c);
  const poly=svg=>{const p=$("path",svg),L=p.getTotalLength(),a=[];for(let i=0;i<=240;i++){const q=p.getPointAtLength(L*i/240);a.push([q.x,q.y]);}return a;};
  const shapes=[["blob",poly($(".career__blob",c)),1920,384,28],["dome",poly($(".career__dome",c)),1200,1200,36]];
  const inside=(P,x,y)=>{let o=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)o=!o;}return o;};
  const dist=(P,x,y)=>{let m=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const[x1,y1]=P[j],[x2,y2]=P[i],dx=x2-x1,dy=y2-y1,t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1)));m=Math.min(m,Math.hypot(x-x1-t*dx,y-y1-t*dy));}return m;};
  const fit=()=>{c.style.removeProperty("--fit");if(c.dataset.mode!=="text")return;
    const sh=shapes.find(s=>getComputedStyle($(".career__"+s[0],c)).display!=="none");if(!sh)return;const[,P,VW,VH,m]=sh;
    for(let f=1;f>=.5;f-=.03){c.style.setProperty("--fit",f.toFixed(2));
      const cr=c.getBoundingClientRect(),kx=VW/cr.width,ky=VH/cr.height;
      const ok=[...box.children].filter(e=>e.offsetParent).every(e=>{const r=e.getBoundingClientRect(),x1=(r.left-cr.left)*kx,x2=(r.right-cr.left)*kx,y1=(r.top-cr.top)*ky,y2=(r.bottom-cr.top)*ky;
        return [[x1,y1],[x2,y1],[x1,y2],[x2,y2],[(x1+x2)/2,y1],[(x1+x2)/2,y2],[x1,(y1+y2)/2],[x2,(y1+y2)/2]].every(([x,y])=>inside(P,x,y)&&dist(P,x,y)>=m);});
      if(ok)return;}};
  addEventListener("resize",fit);new MutationObserver(fit).observe(box,{childList:true,subtree:true,characterData:true});
  new MutationObserver(fit).observe(c,{attributes:true,attributeFilter:["data-mode"]});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);fit();
  c._fit=fit;
}
/* [Chốt 24/10] DEMO CMS cho banner HOME-07 (chỉ có trong bản mẫu): đổi chế độ, sửa chữ, chỉnh cỡ chữ để duyệt trước khi dev làm trang quản trị */
function careerDemo(tools){
  const c=$(".career[data-mode]"),pic=$("picture",c),src=$("source",pic),img=$("img",pic),tag=$(".career__tag",c),ttl=$(".career__title",c);
  const orig={src:src.getAttribute("srcset"),img:img.getAttribute("src")};
  const btn=document.createElement("button");btn.type="button";btn.textContent="Banner HOME-07";btn.title="Thử chế độ & cỡ chữ banner HOME-07";tools.insertBefore(btn,tools.lastChild);
  const p=document.createElement("div");p.className="cms-demo";p.hidden=true;p.setAttribute("role","dialog");p.setAttribute("aria-label","Tuỳ chỉnh banner HOME-07 (demo)");
  p.innerHTML=`<div class="cms-demo__head"><b>Banner HOME-07 · demo CMS</b><button type="button" data-x aria-label="Đóng">×</button></div>
   <div class="cms-demo__seg" role="radiogroup" aria-label="Chế độ"><button type="button" data-m="text" aria-pressed="true">Hình + chữ</button><button type="button" data-m="image" aria-pressed="false">Chỉ hình</button></div>
   <div data-f="text"><label>Nhãn<input data-k="tag" value=""></label>
   <label>Tiêu đề (Enter = xuống dòng, tối đa 2 dòng)<textarea data-k="title" rows="2"></textarea></label>
   <label>Cỡ nhãn <output data-o="tag">100%</output><input type="range" min="70" max="140" step="5" value="100" data-r="tag"></label>
   <label>Cỡ tiêu đề <output data-o="title">100%</output><input type="range" min="70" max="140" step="5" value="100" data-r="title"></label></div>
   <div data-f="image" hidden><p>Dùng hình đã thiết kế sẵn chữ (desktop 1920×384 · mobile 1080×1080). Bắt buộc nhập mô tả ảnh (alt) cho SEO & trình đọc màn hình.</p>
   <label>Alt<input data-k="alt" value=""></label></div>`;
  document.body.appendChild(p);
  const iTag=$('[data-k="tag"]',p),iTtl=$('[data-k="title"]',p),iAlt=$('[data-k="alt"]',p);
  const txt=el=>el.innerHTML.replace(/<br\s*\/?>/gi,"\n").replace(/<[^>]+>/g,"").replace(/\u00a0/g," ");
  iTag.value=txt(tag);iTtl.value=txt(ttl);iAlt.value=c.dataset.artAlt;
  const setMode=m=>{c.dataset.mode=m;$$("[data-m]",p).forEach(x=>x.setAttribute("aria-pressed",x.dataset.m===m));$('[data-f="text"]',p).hidden=m!=="text";$('[data-f="image"]',p).hidden=m!=="image";
    if(m==="image"){src.setAttribute("srcset",c.dataset.artMobile);img.src=c.dataset.artDesktop;img.alt=iAlt.value;c.setAttribute("aria-label",iAlt.value);}
    else{src.setAttribute("srcset",orig.src);img.src=orig.img;img.alt="";c.removeAttribute("aria-label");}};
  $$("[data-m]",p).forEach(x=>x.onclick=()=>setMode(x.dataset.m));
  iTag.oninput=()=>{tag.textContent=iTag.value;};
  iTtl.oninput=()=>{const ls=iTtl.value.split("\n").slice(0,2);ttl.innerHTML=ls.map(esc).join("<br>");};
  iAlt.oninput=()=>{img.alt=iAlt.value;c.setAttribute("aria-label",iAlt.value);};
  $$("[data-r]",p).forEach(r=>r.oninput=()=>{c.style.setProperty(r.dataset.r==="tag"?"--tag-k":"--title-k",r.value/100);$(`[data-o="${r.dataset.r}"]`,p).textContent=r.value+"%";c._fit&&c._fit();});
  btn.onclick=()=>{p.hidden=!p.hidden;if(!p.hidden)c.scrollIntoView({behavior:"smooth",block:"center"});};
  $("[data-x]",p).onclick=()=>{p.hidden=true;};
}

/* ============ BANNER ĐẦU TRANG (HOME-01, COURSE-01…) ============
   [Chốt 22/10] Dùng chung 1 hiệu ứng. Chỉ có 1 banner → đứng yên: không tự chuyển, không mũi tên/chấm, không vuốt. */
function initHeroCarousel(hero){
  /* [SPEC] chuyển slide banner — trượt ngang, tự chuyển 5s, dừng khi hover/focus, mũi tên, chấm, vuốt, phím ←/→ */
  if(!hero)return;
  if(new URLSearchParams(location.search).get("banner")==="1")$$(".hero__slide",hero).slice(1).forEach(x=>x.remove());   /* xem thử chế độ 1 banner: thêm ?banner=1 */
  const hTrack=$(".hero__track",hero),slides=$$(".hero__slide",hero),dots=$(".hero__dots",hero);let cur=0,tm,paused=false;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  dots.innerHTML=slides.map((_,i)=>`<button aria-label="Chuyển tới banner ${i+1}" aria-pressed="${!i}"></button>`).join("");
  const show=i=>{cur=(i+slides.length)%slides.length;hTrack.style.transform=`translateX(${-cur*100}%)`;slides.forEach((s,k)=>{s.classList.toggle("is-active",k===cur);s.setAttribute("aria-hidden",k!==cur);});$$("button",dots).forEach((d,k)=>d.setAttribute("aria-pressed",k===cur));};
  const auto=()=>{clearInterval(tm);if(!paused&&!reduce&&slides.length>1)tm=setInterval(()=>show(cur+1),5000);};
  if(slides.length<2){dots.hidden=true;$$(".hero__arrow",hero).forEach(a=>a.hidden=true);}
  else{
    $$("button",dots).forEach((d,i)=>d.onclick=()=>{show(i);auto();});
    $(".hero__arrow--prev",hero).onclick=()=>{show(cur-1);auto();};$(".hero__arrow--next",hero).onclick=()=>{show(cur+1);auto();};
    hero.addEventListener("mouseenter",()=>{paused=true;auto();});hero.addEventListener("mouseleave",()=>{paused=false;auto();});
    hero.addEventListener("focusin",()=>{paused=true;auto();});hero.addEventListener("focusout",()=>{paused=false;auto();});
    hero.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){show(cur-1);auto();}if(e.key==="ArrowRight"){show(cur+1);auto();}});
    let x0=null,dx=0;
    hero.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;x0=e.clientX;dx=0;hero.classList.add("is-dragging");});
    addEventListener("pointermove",e=>{if(x0===null)return;dx=e.clientX-x0;hTrack.style.transform=`translateX(calc(${-cur*100}% + ${dx}px))`;});
    addEventListener("pointerup",()=>{if(x0===null)return;hero.classList.remove("is-dragging");if(Math.abs(dx)>60)show(cur+(dx<0?1:-1));else show(cur);x0=null;auto();});
    hero.addEventListener("dragstart",e=>e.preventDefault());
    show(0);auto();
  }

}

/* [Chốt 25/10] HOME-08 · slider "Lớp học gần đây" trình bày GIỐNG thẻ HOME-09:
   khung rộng = 1 thẻ HOME-09 · vòng lặp vô tận (nhân bản ảnh ở 2 đầu) → điện thoại luôn lộ 1 phần ảnh trước/sau ở 2 bên ·
   trượt 700ms, tự chuyển 5s (dừng khi hover/focus), kéo/vuốt theo tay, bấm ảnh lộ 2 bên để trượt tới · số khung/lượt lấy từ CSS --cs-per */
function peekSlider(list,reduce){
  const box=list.closest(".class-strip");const vp=document.createElement("div");vp.className="cs-slider";list.parentNode.insertBefore(vp,list);vp.appendChild(list);
  vp.insertAdjacentHTML("beforeend",`<button type="button" class="hero__arrow hero__arrow--prev" aria-label="Lớp học trước"></button><button type="button" class="hero__arrow hero__arrow--next" aria-label="Lớp học sau"></button>`);
  const dots=document.createElement("div");dots.className="dots cs-dots";vp.after(dots);
  const orig=[...list.children],N=orig.length;if(N<2)return;
  const mk=el=>{const c=el.cloneNode(true);c.setAttribute("aria-hidden","true");c.tabIndex=-1;c.dataset.clone="1";return c;};
  orig.forEach(el=>list.appendChild(mk(el)));[...orig].reverse().forEach(el=>list.prepend(mk(el)));
  const all=[...list.children];let pos=N,tm,paused=false,base=0,busy=false,x0=null,dx=0,moved=false;
  /* [Chốt 25/10] website (≥1241px): --cs-per:0 = đứng yên, hiện đủ 4 ảnh (không slider) · tablet: 2 ảnh/lượt · điện thoại: 1 ảnh + lộ 2 bên */
  const per=()=>{const v=parseInt(getComputedStyle(box).getPropertyValue("--cs-per"));return isNaN(v)?1:v;};
  const idx=()=>(((pos-N)%N)+N)%N;
  const place=anim=>{const k=per();if(!k){list.style.transform="";all.forEach(el=>{if(!el.dataset.clone){el.tabIndex=0;el.removeAttribute("aria-hidden");}});return;}
    const w=all[N].getBoundingClientRect().width,gap=parseFloat(getComputedStyle(list).columnGap)||0,vw=vp.clientWidth;
    base=(vw-(k*w+(k-1)*gap))/2-pos*(w+gap);list.style.transition=anim?"":"none";list.style.transform=`translateX(${base}px)`;if(!anim){void list.offsetWidth;list.style.transition="";}
    all.forEach((el,j)=>{const on=j>=pos&&j<pos+k;if(!el.dataset.clone){el.tabIndex=on?0:-1;el.setAttribute("aria-hidden",!on);}});
    [...dots.children].forEach((d,i)=>d.setAttribute("aria-pressed",i===idx()));};
  const norm=()=>{if(pos<N||pos>=2*N){pos=idx()+N;place(false);}busy=false;};
  list.addEventListener("transitionend",e=>{if(e.target===list&&e.propertyName==="transform")norm();});
  const go=d=>{if(busy)norm();if(!d){place(true);return;}pos+=d;busy=true;place(true);if(reduce)norm();};
  const auto=()=>{clearInterval(tm);if(!paused&&!reduce&&per())tm=setInterval(()=>go(1),5000);};
  dots.innerHTML=orig.map((_,i)=>`<button type="button" aria-label="Lớp học ${i+1}"></button>`).join("");
  [...dots.children].forEach((d,i)=>d.onclick=()=>{go(i-idx());auto();});
  $(".hero__arrow--prev",vp).onclick=()=>{go(-1);auto();};$(".hero__arrow--next",vp).onclick=()=>{go(1);auto();};
  vp.addEventListener("mouseenter",()=>{paused=true;auto();});vp.addEventListener("mouseleave",()=>{paused=false;auto();});
  vp.addEventListener("focusin",()=>{paused=true;auto();});vp.addEventListener("focusout",()=>{paused=false;auto();});
  list.addEventListener("pointerdown",e=>{if(e.button>0||!per())return;if(busy)norm();x0=e.clientX;dx=0;moved=false;vp.classList.add("is-dragging");clearInterval(tm);});
  addEventListener("pointermove",e=>{if(x0===null)return;dx=e.clientX-x0;if(Math.abs(dx)>6)moved=true;list.style.transform=`translateX(${base+dx}px)`;});
  const end=()=>{if(x0===null)return;vp.classList.remove("is-dragging");x0=null;if(Math.abs(dx)>50)go(dx<0?1:-1);else place(true);auto();};
  addEventListener("pointerup",end);addEventListener("pointercancel",end);list.addEventListener("dragstart",e=>e.preventDefault());
  /* kéo xong không mở bài · bấm ảnh đang lộ 2 bên → trượt tới ảnh đó */
  list.addEventListener("click",e=>{const a=e.target.closest(".class-strip__item");if(!a)return;if(moved){e.preventDefault();return;}
    const j=all.indexOf(a),k=per();if(k&&(j<pos||j>=pos+k)){e.preventDefault();go(j<pos?j-pos:j-(pos+k-1));auto();}});
  let lastW=innerWidth;addEventListener("resize",()=>{if(innerWidth!==lastW){lastW=innerWidth;place(false);auto();}});
  place(false);auto();
}
/* ============ PAGE: HOME ============ */
function initHome(){
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  initHeroCarousel($(".hero--carousel"));
  /* [Chốt 25/10] HOME-08 · dải "Lớp học gần đây": 4 bài mới nhất của trang Lớp học thực tế làm bằng chứng cho các con số */
  const cs=$(".class-strip__list");
  if(cs&&VTN.journal){const P=VTN.journalPool,fd=d=>{const [y,m,dd]=d.split("-");return `${+dd}/${+m}/${y}`;};
    cs.innerHTML=VTN.journal.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4).map(j=>`<a class="class-strip__item" href="lop-hoc-thuc-te.html?p=${j.slug}"><img src="${IMG}${P[j.photos[0]%P.length]}" alt="${esc(j.title)}" loading="lazy"><span><b>${esc(j.type)} · ${fd(j.date)}</b>${esc(j.course)} · K${j.k}</span></a>`).join("");}
  if(cs)peekSlider(cs,reduce);

  /* HOME-04 danh mục dọc + card khoá */
  const track=$(".catlist__track"),vp=$(".catlist__viewport");
  track.innerHTML=VTN.categories.map((c,i)=>`<button class="catlist__item" role="tab" aria-selected="${!i}" data-cat="${c.id}"><span>${c.short}</span></button>`).join("");
  /* [Chốt 24/10] Desktop: danh mục dọc, mũi tên trên–dưới · Mobile (≤860px): danh mục ngang, mũi tên trái–phải (không còn thanh cuộn), vuốt được */
  let off=0;const up=$(".catlist__arrow--up"),dn=$(".catlist__arrow--down"),hz=matchMedia("(max-width:860px)");
  const cItems=()=>$$(".catlist__item",track);
  const cPos=b=>hz.matches?b.offsetLeft:b.offsetTop, cSize=()=>hz.matches?[track.scrollWidth,vp.clientWidth]:[track.scrollHeight,vp.clientHeight];
  const clamp=()=>{const [t,v]=cSize(),max=Math.max(0,t-v);off=Math.min(Math.max(0,off),max);track.style.transform=hz.matches?`translateX(${-off}px)`:`translateY(${-off}px)`;up.disabled=off<=0;dn.disabled=off>=max-1;};
  const cGo=d=>{const ps=cItems().map(cPos);if(d>0){const n=ps.find(p=>p>off+1);off=n===undefined?off:n;}else{const n=ps.filter(p=>p<off-1).pop();off=n===undefined?0:n;}clamp();};
  up.onclick=()=>cGo(-1);dn.onclick=()=>cGo(1);setTimeout(clamp,50);
  hz.addEventListener("change",()=>{off=0;clamp();});addEventListener("resize",clamp);
  /* [Chốt 24/10] ấn giữ & kéo (chuột hoặc ngón tay): danh mục trượt theo tay, thả ra thì bám vào mục gần nhất
     · desktop kéo lên/xuống · mobile kéo trái/phải */
  let cx=null,cdx=0,off0=0;
  vp.addEventListener("pointerdown",e=>{if(e.button>0)return;cx=hz.matches?e.clientX:e.clientY;cdx=0;off0=off;track.style.transition="none";vp.classList.add("is-dragging");});
  addEventListener("pointermove",e=>{if(cx===null)return;cdx=(hz.matches?e.clientX:e.clientY)-cx;const [t,v]=cSize(),max=Math.max(0,t-v);let o=off0-cdx;if(o<0)o*=.35;if(o>max)o=max+(o-max)*.35;   /* kéo quá đầu/cuối: nhún nhẹ */
    track.style.transform=hz.matches?`translateX(${-o}px)`:`translateY(${-o}px)`;});
  const cEnd=()=>{if(cx===null)return;cx=null;track.style.transition="";vp.classList.remove("is-dragging");
    const want=off0-cdx,ps=cItems().map(cPos);off=ps.reduce((a,b)=>Math.abs(b-want)<Math.abs(a-want)?b:a,0);clamp();};
  addEventListener("pointerup",cEnd);addEventListener("pointercancel",cEnd);
  vp.addEventListener("click",e=>{if(Math.abs(cdx)>5){e.stopPropagation();e.preventDefault();cdx=0;}},true);vp.addEventListener("dragstart",e=>e.preventDefault());
  $$(".catlist__item").forEach(b=>b.onclick=()=>{$$(".catlist__item").forEach(x=>x.setAttribute("aria-selected",x===b));renderExplore(b.dataset.cat);
    if(hz.matches){const [,v]=cSize();off=b.offsetLeft-(v-b.offsetWidth)/2;clamp();}});   /* mobile: mục vừa chọn trượt vào giữa */
  renderExplore("vtlt");

  /* HOME-05 tabs */
  const grid=$(".news-grid");
  const tabMap={"moi-nhat":null,"su-kien":"su-kien","uu-dai":"uu-dai","tin-tuc":"tin-tuc"};
  const renderNews=key=>{
    let list=VTN.posts.slice();if(tabMap[key])list=list.filter(p=>p.cat===tabMap[key]);
    while(list.length<6)list=list.concat(list);list=list.slice(0,6);
    grid.innerHTML=list.map(p=>`<button class="news-card fade-swap" data-open-post="${p.id}"><div class="ph" data-ratio="3:2 · 384×256"></div><div class="news-card__body">
      <h3 class="news-card__title">${esc(p.title)}</h3><p class="news-card__desc">${p.excerpt}</p>
      <div class="news-card__meta"><span>${p.date}</span><span class="tag">${p.catName}</span></div></div></button>`).join("");
    if(newsSlider)newsSlider.refresh(true);   /* đổi tab → về slide 1 */
  };
  let newsSlider=null;
  $$(".tabs button").forEach(b=>b.onclick=()=>{$$(".tabs button").forEach(x=>x.setAttribute("aria-selected",x===b));renderNews(b.dataset.tab);});
  renderNews("moi-nhat");
  careerFit();
  newsSlider=mobileSlider(grid,"Bài");   /* [Chốt 24/10] mobile: slider như banner HOME-01 */

  /* HOME-06 ưu đãi */
  $(".offer-grid").innerHTML=VTN.posts.filter(p=>p.cat==="uu-dai").slice(0,3).map(p=>offerCard(p,`data-open-post="${p.id}"`)).join("");
  mobileSlider($(".offer-grid"),"Ưu đãi");   /* [Chốt 24/10] mobile: slider như banner HOME-01 (thay thanh cuộn ngang) */

  /* HOME-08 đếm số */
  const countUp=el=>{const to=+el.dataset.to;let t0;const tick=t=>{t0=t0||t;const k=Math.min(1,(t-t0)/1200);el.textContent="+"+Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);};
  const nums=$$(".stat strong");const io=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;io.unobserve(en.target);countUp(en.target);}),{threshold:.5});
  nums.forEach(n=>io.observe(n));
  /* [Chốt 24/10] HOME-08 mobile (≤860px): mỗi lần hiện 1 số liệu, ~3.5s mờ dần sang số tiếp theo, lặp vòng; số đếm lại mỗi lần hiện.
     3 chấm bên dưới để bấm xem số liệu mong muốn. Chạm/rê → tạm dừng. Desktop: 3 cột như cũ. */
  (()=>{const box=$(".stats"),items=$$(".stat",box),mq=matchMedia("(max-width:860px)"),reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots=document.createElement("div");dots.className="dots stats-dots";box.after(dots);
    dots.innerHTML=items.map((s,i)=>`<button type="button" aria-label="Số liệu ${i+1}: ${s.querySelector("span").textContent}" aria-pressed="${!i}"></button>`).join("");
    let cur=0,tm,paused=false,inView=false;
    const show=(i,count)=>{cur=(i+items.length)%items.length;items.forEach((s,k)=>{s.classList.toggle("is-on",k===cur);if(mq.matches)s.setAttribute("aria-hidden",k!==cur);else s.removeAttribute("aria-hidden");});
      $$("button",dots).forEach((b,k)=>b.setAttribute("aria-pressed",k===cur));if(count&&mq.matches)countUp($("strong",items[cur]));};
    const auto=()=>{clearInterval(tm);if(mq.matches&&inView&&!paused&&!reduce)tm=setInterval(()=>show(cur+1,true),3500);};
    $$("button",dots).forEach((b,i)=>b.onclick=()=>{show(i,true);auto();});
    box.addEventListener("pointerdown",()=>{paused=true;auto();});box.addEventListener("pointerup",()=>{paused=false;auto();});
    box.addEventListener("mouseenter",()=>{paused=true;auto();});box.addEventListener("mouseleave",()=>{paused=false;auto();});
    new IntersectionObserver(es=>{inView=es[0].isIntersecting;auto();},{threshold:.3}).observe(box);
    mq.addEventListener("change",()=>{show(cur,false);auto();});show(0,false);
  })();

  /* HOME-09 carousel 8 bước — [Chốt 22/10] vòng lặp vô tận: nhân bản thẻ ở 2 đầu nên trước/sau luôn có thẻ, không chừa chỗ trống.
     Hiệu ứng giống banner HOME-01: trượt 700ms, tự chuyển 5s, dừng khi hover/focus, kéo/vuốt theo tay, phím ←/→ */
  const stepsBox=$(".steps"),st=$(".steps__track"),sd=$(".steps-dots");
  const orig=$$("img",st),N=orig.length;
  orig.forEach(img=>{const c=img.cloneNode();c.alt="";c.setAttribute("aria-hidden","true");c.dataset.clone="1";st.appendChild(c);});
  [...orig].reverse().forEach(img=>{const c=img.cloneNode();c.alt="";c.setAttribute("aria-hidden","true");c.dataset.clone="1";st.prepend(c);});
  const all=$$("img",st);let pos=N,stm,sPaused=false,base=0,busy=false;
  const per=()=>innerWidth<=860?1:2;const pages=()=>N;   /* [Chốt 22/10] mỗi lần bấm/vuốt lùi-tiến 1 bước → 8 chấm, 1 chấm = 1 bước (bước nằm ở ô trái của cặp đang hiển thị) */
  const metrics=()=>{const w=all[N].getBoundingClientRect().width,gap=parseFloat(getComputedStyle(st).gap)||0;return{w,gap,vw:st.parentElement.clientWidth};};
  const place=(anim)=>{const {w,gap,vw}=metrics(),k=per(),groupW=k*w+(k-1)*gap;base=(vw-groupW)/2-pos*(w+gap);
    st.style.transition=anim?"":"none";st.style.transform=`translateX(${base}px)`;if(!anim){void st.offsetWidth;st.style.transition="";}
    const pg=(((pos-N)%N)+N)%N;$$("button",sd).forEach((d,i)=>d.setAttribute("aria-pressed",i===pg));
    const pv=$(".steps__nav--prev");pv.classList.toggle("is-off",pg===0);pv.setAttribute("aria-disabled",pg===0);pv.tabIndex=pg===0?-1:0;};   /* [Chốt 22/10] đang ở bước 01 → ẩn nút lùi */
  const normalize=()=>{if(pos<N||pos>=2*N){pos=((pos-N)%N+N)%N+N;place(false);}busy=false;};
  st.addEventListener("transitionend",e=>{if(e.target===st&&e.propertyName==="transform")normalize();});
  const curIdx=()=>(((pos-N)%N)+N)%N;
  const sStep=d=>{if(busy)normalize();if(d<0)d=Math.max(d,-curIdx());   /* không cho lùi từ 01 sang 08: lùi tối đa về 01 */
    if(!d){place(true);return;}pos+=d;busy=true;place(true);if(reduce)normalize();};
  const goPage=i=>{if(busy)normalize();const d=i-curIdx();if(!d)return;pos+=d;busy=true;place(true);if(reduce)normalize();};   /* chấm: đi thẳng tới bước đó (không vòng ngược qua 01→08) */
  const renderDots=()=>{sd.innerHTML=Array.from({length:pages()},(_,i)=>`<button aria-label="Bước ${i+1}"></button>`).join("");$$("button",sd).forEach((d,i)=>d.onclick=()=>{goPage(i);sAuto();});};
  const sAuto=()=>{clearInterval(stm);if(!sPaused&&!reduce)stm=setInterval(()=>sStep(1),5000);};
  renderDots();
  $(".steps__nav--prev").onclick=()=>{sStep(-1);sAuto();};$(".steps__nav--next").onclick=()=>{sStep(1);sAuto();};
  stepsBox.addEventListener("mouseenter",()=>{sPaused=true;sAuto();});stepsBox.addEventListener("mouseleave",()=>{sPaused=false;sAuto();});
  stepsBox.addEventListener("focusin",()=>{sPaused=true;sAuto();});stepsBox.addEventListener("focusout",()=>{sPaused=false;sAuto();});
  stepsBox.tabIndex=0;stepsBox.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){sStep(-1);sAuto();}if(e.key==="ArrowRight"){sStep(1);sAuto();}});
  let sx=null,sdx=0;
  st.addEventListener("pointerdown",e=>{if(e.button>0)return;if(busy)normalize();sx=e.clientX;sdx=0;stepsBox.classList.add("is-dragging");clearInterval(stm);});
  addEventListener("pointermove",e=>{if(sx===null)return;sdx=e.clientX-sx;st.style.transform=`translateX(${base+sdx}px)`;});
  const sEnd=()=>{if(sx===null)return;stepsBox.classList.remove("is-dragging");sx=null;if(Math.abs(sdx)>50)sStep(sdx<0?1:-1);else place(true);sAuto();};
  addEventListener("pointerup",sEnd);addEventListener("pointercancel",sEnd);   /* [Chốt 24/10] mobile: ấn giữ & kéo để chuyển bước (touch-action: pan-y để trình duyệt không chiếm thao tác kéo ngang) */
  st.addEventListener("dragstart",e=>e.preventDefault());
  /* Bấm vào thẻ đang lộ một phần ở 2 bên → trượt tới thẻ đó */
  st.addEventListener("click",e=>{const img=e.target.closest("img");if(!img||Math.abs(sdx)>5)return;const i=all.indexOf(img),k=per();if(i<pos)sStep(i-pos);else if(i>pos+k-1)sStep(i-(pos+k-1));sAuto();});
  let lastPer=per();addEventListener("resize",()=>{if(per()!==lastPer){lastPer=per();pos=N;renderDots();}place(false);});
  const ready=()=>{place(false);sAuto();};orig[0].complete?ready():orig[0].addEventListener("load",ready);
}
let cdTimer;
function renderExplore(id){
  const c=VTN.courses[id],cat=catById(id),card=$(".course-card");
  clearInterval(cdTimer);
  if(!c){card.innerHTML=`<div class="course-card__body" style="grid-column:1/-1;justify-content:center;align-items:flex-start"><h3 class="course-card__title">${cat.name}</h3>
    <p class="course-card__info" style="flex:0">Hiện chưa có lịch khai giảng cho danh mục này. Để lại thông tin, Việt Tinh Nguyên sẽ báo bạn ngay khi có khoá mới.</p>
    <div class="course-card__cta"><button class="btn btn--lime" data-open-form="${esc(cat.name)}">NHẬN TƯ VẤN NGAY</button></div></div>`;card.classList.remove("fade-swap");void card.offsetWidth;card.classList.add("fade-swap");return;}
  const info=c.demo&&!c.lecturers?`<p><b>Giảng viên:</b> [Đang cập nhật]</p><p><b>Thời gian học:</b> [Đang cập nhật]</p><p><b>Đối tượng học:</b> [Nội dung mẫu — dev lấy từ DB khoá học]</p><p><b>Chứng chỉ:</b> do Trường/Viện đối tác cấp theo đúng quy định.</p>`
   :`<p><b>Giảng viên:</b> ${c.lecturers}</p><p><b>Thời gian học:</b> ${c.time}</p><p><b>Đối tượng học:</b> ${c.audience}</p><p><b>Chứng chỉ:</b> ${c.cert}</p>`;
  card.innerHTML=`<div class="course-card__body"><h3 class="course-card__title"><a href="khoa-hoc.html?cat=${id}">${c.title}</a></h3>
    <div class="course-card__info">${info}</div>
    <div class="course-card__cta"><button class="btn btn--lime" data-open-form="${esc(c.title)}">NHẬN TƯ VẤN NGAY</button>
    <div class="countdown"><span class="countdown__label">Thời gian đăng ký còn lại</span><br><strong data-cd>00:00:00</strong></div></div></div>
    <img class="course-card__img" src="${IMG}${c.img}" alt="Minh hoạ khoá ${esc(cat.name)}" width="330" height="495">`;
  card.classList.remove("fade-swap");void card.offsetWidth;card.classList.add("fade-swap");
  const end=Date.now()+(c.deadline||3)*86400000+5*3600000;const el=$("[data-cd]",card);
  const tick=()=>{let s=Math.max(0,Math.floor((end-Date.now())/1000));const d=Math.floor(s/86400);s%=86400;const p=n=>String(n).padStart(2,"0");el.textContent=(d?d+" ngày ":"")+p(Math.floor(s/3600))+":"+p(Math.floor(s%3600/60))+":"+p(s%60);};
  tick();cdTimer=setInterval(tick,1000);
}
function offerCard(p,attr,tagName="button"){
  return `<${tagName} class="offer-card" ${attr}><div class="ph" data-ratio="3:2"></div><div class="offer-card__body"><h3 class="offer-card__title">${esc(p.title)}</h3><img class="offer-card__go" src="${IMG}arrow-home06-button.svg" alt=""></div></${tagName}>`;
}

/* ============ PAGE: COURSE ============ */
function initCourse(){
  /* COURSE-01 banner — cùng hiệu ứng HOME-01 (xem thử 1 banner: ?banner=1) */
  initHeroCarousel($(".hero--carousel"));
  const track=$(".catbar__track"),vp=$(".catbar__viewport");
  let cur=params.get("cat");const q=params.get("q");let qHit=null;
  if(q){const m=VTN.search.find(r=>norm(r[0])===norm(q))||searchCourses(q,1)[0]&&VTN.search.find(r=>r[0]===searchCourses(q,1)[0].name);qHit=m;if(m&&m[2])cur=m[2];}
  if(!cur&&!q)cur="kns";
  track.innerHTML=VTN.categories.map(c=>`<button class="catbar__item" role="tab" aria-selected="${c.id===cur}" data-cat="${c.id}"><span>${c.short}</span></button>`).join("");
  $(".catbar__arrow--prev").onclick=()=>vp.scrollBy({left:-300});$(".catbar__arrow--next").onclick=()=>vp.scrollBy({left:300});
  /* [Chốt 24/10] ấn giữ & kéo thanh danh mục (chuột trên desktop; ngón tay trên mobile vẫn vuốt tự nhiên) · kéo xong không chọn nhầm mục */
  let bx=null,bs=0,bdx=0;
  vp.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"||e.button>0)return;bx=e.clientX;bs=vp.scrollLeft;bdx=0;vp.style.scrollBehavior="auto";vp.classList.add("is-dragging");});
  addEventListener("pointermove",e=>{if(bx===null)return;bdx=e.clientX-bx;vp.scrollLeft=bs-bdx;});
  addEventListener("pointerup",()=>{if(bx===null)return;bx=null;vp.style.scrollBehavior="";vp.classList.remove("is-dragging");});
  vp.addEventListener("click",e=>{if(Math.abs(bdx)>5){e.preventDefault();e.stopPropagation();bdx=0;}},true);vp.addEventListener("dragstart",e=>e.preventDefault());
  $$(".catbar__item").forEach(b=>b.onclick=()=>{$$(".catbar__item").forEach(x=>x.setAttribute("aria-selected",x===b));history.replaceState(null,"","?cat="+b.dataset.cat);renderCourse(b.dataset.cat);});
  const sel=$(`.catbar__item[data-cat="${cur}"]`);if(sel)setTimeout(()=>sel.scrollIntoView({inline:"center",block:"nearest"}),60);
  if(cur)renderCourse(cur);else renderCourse(null,q);
  initForm($(".reg-card form"));
  /* [Chốt 24/10] mọi cỡ màn hình: chế độ "GỌI LẠI CHO TÔI" — chỉ Họ tên + SĐT; Email/Giới tính ẩn & không bắt buộc (email disabled) */
  const rc=$(".reg-card");if(rc){rc.classList.add("is-quick");const em=$("input[name=email]",rc);if(em)em.disabled=true;
    $(".reg-card__again",rc).onclick=()=>{rc.classList.remove("is-done");$(".reg-card__done",rc).hidden=true;$("input[name=name]",rc).focus({preventScroll:true});};}
  /* COURSE-06: nút Khám phá thêm */
  const relGo=d=>{const R=relState,last=relPages()-1;if(d>0&&R.page>=last){$("#chon-khoa").scrollIntoView({behavior:"smooth",block:"start"});return;}R.page=Math.max(0,Math.min(last,R.page+d));relPlace();};
  $(".related-more").onclick=()=>relGo(1);
  $(".rel__nav--next").onclick=()=>relGo(1);$(".rel__nav--prev").onclick=()=>relGo(-1);
  /* vuốt trên mobile / kéo chuột */
  const rv=$(".rel__viewport");let rx=null,rdx=0;
  /* [Chốt 24/10] ấn giữ & kéo (chuột hoặc ngón tay): hàng khoá trượt theo tay, thả ra → sang trang kế/trước (kéo quá đầu/cuối thì nhún nhẹ) */
  const relBox=$(".rel");
  rv.addEventListener("pointerdown",e=>{if(e.button>0)return;rx=e.clientX;rdx=0;relBox.classList.add("is-dragging");});
  addEventListener("pointermove",e=>{if(rx===null)return;rdx=e.clientX-rx;const R=relState,last=relPages()-1;let d=rdx;if((R.page===0&&d>0)||(R.page>=last&&d<0))d*=.35;
    $(".rel__track").style.transform=`translateX(calc(${-R.page} * (100% + var(--gap)) + ${d}px))`;});
  const relEnd=()=>{if(rx===null)return;rx=null;relBox.classList.remove("is-dragging");const R=relState,last=relPages()-1;
    if(rdx<-40&&R.page<last)R.page++;else if(rdx>40&&R.page>0)R.page--;relPlace();};
  addEventListener("pointerup",relEnd);addEventListener("pointercancel",relEnd);
  rv.addEventListener("click",e=>{if(Math.abs(rdx)>5){e.preventDefault();e.stopPropagation();rdx=0;}},true);rv.addEventListener("dragstart",e=>e.preventDefault());
  let relK=relPer();addEventListener("resize",()=>{const k=relPer();if(k!==relK){relState.page=Math.floor(relState.page*relK/k);relK=k;}relPlace();});
}
/* [Chốt 22/10] COURSE-06 — Khoá học liên quan được "phán đoán" từ dữ liệu:
   điểm = cùng danh mục (+10) · cùng trường đối tác (+3) · mỗi từ khoá trùng trong tên khoá (+2); sắp xếp điểm giảm dần.
   [Chốt 22/10] Hiện 1 hàng 3 khoá (mobile 1). "Khám phá thêm" / mũi tên → trượt sang 3 khoá kế tiếp TẠI CHỖ (không nối dài trang).
   Dưới hàng: "1–3 / 45 khoá" + thanh tiến độ. Trang cuối: nút đổi thành "Chọn khoá học khác" → cuộn lên COURSE-03.
   Dev: mỗi trang có thể gọi API ?offset=&limit=3 thay vì tải hết. */
const relState={list:[],page:0};
const relPer=()=>matchMedia("(max-width:860px)").matches?1:3;
const relPages=()=>Math.max(1,Math.ceil(relState.list.length/relPer()));
function relPlace(){
  const R=relState,k=relPer(),n=R.list.length,last=relPages()-1;R.page=Math.min(R.page,last);
  $(".rel__track").style.transform=`translateX(calc(${-R.page} * (100% + var(--gap))))`;
  const a=R.page*k+1,b=Math.min(n,a+k-1);
  $(".rel__count").innerHTML=`<b>${a===b?a:a+"–"+b}</b> / ${n} khoá`;
  $(".rel__bar i").style.width=(b/n*100)+"%";
  $(".rel__nav--prev").classList.toggle("is-off",R.page===0);
  $(".rel__nav--next").classList.toggle("is-off",R.page>=last);
  $(".related-more").textContent=R.page>=last?"Chọn khoá học khác":"Khám phá thêm";
  $(".related-note").textContent=`Đang xem khoá ${a} đến ${b} trong ${n} khoá liên quan`;
  $(".rel__pager").hidden=n<=k;
  $$(".rel__track>*").forEach((el,i)=>{const on=Math.floor(i/k)===R.page;el.inert=!on;el.setAttribute("aria-hidden",!on);});
}
function relatedFor(id,q){
  const cat=id?catById(id):null,ref=cat?cat.name:(q||"");
  const mine=VTN.search.filter(r=>(id&&r[2]===id)||(q&&norm(r[0])===norm(q)));
  const schools=new Set(mine.map(r=>r[1]).filter(x=>x!=="Đối tác"));   /* bỏ nhóm "Đối tác" chung chung */
  const stop=new Set(["nghiep","cac","cho","khoa","hoc","cap","mon","tai","viec","doi"]);
  const toks=new Set(norm(ref+" "+mine.map(r=>r[0]).join(" ")).split(/[^a-z0-9]+/).filter(t=>t.length>=3&&!stop.has(t)));
  return VTN.search.filter(r=>norm(r[0])!==norm(q||"")).map(r=>{let sc=0;if(id&&r[2]===id)sc+=10;if(schools.has(r[1]))sc+=3;norm(r[0]).split(/[^a-z0-9]+/).forEach(t=>{if(toks.has(t))sc+=2;});return{r,sc};})
    .filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc).map(x=>x.r);
}
function drawRelated(){
  const R=relState;
  $(".related-grid").innerHTML=R.list.map(r=>offerCard({title:r[0]},`href="khoa-hoc.html?q=${encodeURIComponent(r[0])}" title="${esc(r[0])}"`,"a").replace('class="offer-card"','class="offer-card fade-swap"')).join("");
  relPlace();
}
function renderRelated(id,q){
  const sec=$('[data-sec^="COURSE-06"]');relState.list=relatedFor(id,q);relState.page=0;
  sec.hidden=!relState.list.length;   /* [SPEC] không có khoá liên quan → ẩn section */
  if(relState.list.length)drawRelated();
}
function renderCourse(id,q){
  renderRelated(id,q);
  const c=id?VTN.courses[id]:null,cat=id?catById(id):null,box=$(".course-detail__content");
  const interest=$(".reg-card input[name=interest]"),regCourse=()=>{const e=$("[data-reg-course]");if(e)e.textContent=interest.value||"—";};
  if(!c){
    box.innerHTML=`<div class="empty fade-swap"><p><b>${esc(cat?cat.name:q)}</b><br>Khoá học này đang cập nhật lịch khai giảng. Để lại thông tin để Việt Tinh Nguyên tư vấn lịch học gần nhất cho bạn.</p><button class="btn btn--primary" data-open-form="${esc(cat?cat.name:q)}">NHẬN TƯ VẤN NGAY</button></div>`;
    interest.value=cat?cat.name:q;regCourse();return;
  }
  interest.value=c.title.split(" – ")[0];regCourse();   /* [SPEC] auto-fill theo khoá đang xem */
  const program=(c.program||["[Chương trình đang cập nhật — dev lấy từ DB khoá học]"]).map(x=>`<span style="display:block">${x}</span>`).join("");
  box.innerHTML=`<div class="fade-swap"><h1 class="course-detail__title">${c.title}</h1>
   <div class="course-detail__meta"><p><b>Giảng viên:</b> ${c.lecturers||"[Đang cập nhật]"}</p><p><b>Số buổi học:</b> ${c.sessions||"[Đang cập nhật]"}</p></div>
   <button class="pill" aria-expanded="true" data-toggle="sec-info">Thông tin khoá học <i class="pill__chev"></i></button>
   <div class="course-detail__sec" id="sec-info"><div class="sec-in"><p><b>Chứng chỉ:</b> ${c.cert||"do Trường/Viện đối tác cấp theo đúng quy định."}</p><p><b>Hình thức học:</b> ${c.format||"[Đang cập nhật]"}</p><p><b>Học phí:</b> ${c.fee||"[Đang cập nhật]"}</p>
   <p><b>Mọi thông tin liên hệ:</b><br>Công ty Giáo dục Việt Tinh Nguyên<br>Cơ sở Sài Gòn: 154/30/3 Phạm Văn Hai, P. Tân Sơn Hoà, TP. HCM<br>Website: https://www.viettinhnguyen.vn/<br>Hotline: 038.260.2840 (Phòng Đào tạo)</p></div></div>
   <button class="pill" aria-expanded="true" data-toggle="sec-prog">Chương trình giảng dạy <i class="pill__chev"></i></button>
   <div class="course-detail__sec" id="sec-prog"><div class="sec-in">${program}</div></div>
   <div class="course-detail__sec is-closed" id="sec-more"><div class="sec-in"><p><b>Đối tượng học:</b> ${c.audience||"[Đang cập nhật]"}</p><p><b>Hồ sơ đăng ký:</b> [Nội dung mẫu — mô tả dài của khoá, dev lấy từ DB. Phần này ẩn mặc định, mở bằng “Tìm hiểu thêm”.]</p></div></div>
   <div class="course-detail__foot"><button class="link-more" aria-expanded="false">Tìm hiểu thêm <img src="${IMG}showmore-course04-button-01.svg" alt=""></button>
   <button class="btn btn--primary" data-open-form="${esc(c.title)}">NHẬN TƯ VẤN NGAY</button></div></div>`;
  const more=$(".link-more",box),extra=$("#sec-more",box);
  more.onclick=()=>{const open=extra.classList.contains("is-closed");extra.classList.toggle("is-closed",!open);more.setAttribute("aria-expanded",open);more.firstChild.textContent=open?"Thu gọn ":"Tìm hiểu thêm ";};
  /* [Chốt 22/10] đóng/mở mượt + khi thu gọn, phần nội dung rời khỏi dòng → 2 nút "Thông tin khoá học" & "Chương trình giảng dạy" nằm ngang hàng nhau (nút trượt mượt về vị trí mới) */
  const pills=$$("[data-toggle]",box);
  const flip=fn=>{const a=pills.map(x=>x.getBoundingClientRect());fn();pills.forEach((x,i)=>{const b=x.getBoundingClientRect(),dx=a[i].left-b.left,dy=a[i].top-b.top;if((dx||dy)&&x.animate)x.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:"none"}],{duration:380,easing:"cubic-bezier(.22,.61,.36,1)"});});};
  pills.forEach(p=>p.onclick=()=>{const sct=$("#"+p.dataset.toggle);const v=p.getAttribute("aria-expanded")==="true";p.setAttribute("aria-expanded",!v);clearTimeout(sct._t);
    if(v){sct.classList.add("is-closed");sct._t=setTimeout(()=>flip(()=>{sct.hidden=true;}),400);}
    else{flip(()=>{sct.hidden=false;});requestAnimationFrame(()=>requestAnimationFrame(()=>sct.classList.remove("is-closed")));}
  });
}

/* ============ PAGE: BLOG ============ */
function crumbsHTML(activeCat){
  return `<nav class="crumbs" aria-label="Chuyên mục blog"><a class="crumb" href="index.html" aria-label="Trang chủ"><span class="crumb__ic"><img src="${IMG}home1.svg" alt=""></span></a><i class="crumb-chev"></i>
  <a class="crumb" href="blog.html"${activeCat==="all"?' aria-current="page"':""}><span class="crumb__ic"><img src="${IMG}blog.svg" alt=""></span>Blog</a><i class="crumb-chev crumb-chev--cats"></i>
  <span class="crumbs__cats">${VTN.blogCats.map((c,i)=>`${i?'<span class="crumb-sep">|</span>':""}<a class="crumb" href="blog.html?cat=${c.id}"${c.id===activeCat?' aria-current="page"':""}><span class="crumb__ic"><img src="${IMG}${c.icon}" alt=""></span>${c.name}</a>`).join("")}</span></nav>`;
}
/* [Chốt 24/10] mobile: hàng chuyên mục dạng "chip" cuộn ngang 1 dòng (vuốt hoặc ấn giữ kéo), chip đang xem tự trượt vào giữa */
function initCrumbs(){
  const row=$(".crumbs__cats");if(!row)return;
  const act=$(".crumb[aria-current]",row);if(act&&matchMedia("(max-width:860px)").matches)row.scrollLeft=act.offsetLeft-(row.clientWidth-act.offsetWidth)/2;
  let x=null,s0=0,dx=0;
  row.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"||e.button>0)return;x=e.clientX;s0=row.scrollLeft;dx=0;});
  addEventListener("pointermove",e=>{if(x===null)return;dx=e.clientX-x;row.scrollLeft=s0-dx;});
  addEventListener("pointerup",()=>{x=null;});
  row.addEventListener("click",e=>{if(Math.abs(dx)>5){e.preventDefault();e.stopPropagation();dx=0;}},true);row.addEventListener("dragstart",e=>e.preventDefault());
}
function postCard(p){return `<a class="post-card" href="bai-viet.html?id=${p.id}"><div class="ph" data-ratio="3:2"></div><div class="post-card__row"><div><div class="meta"><span>${p.date==="Hôm nay"?"24/5/2026":p.date}</span><i></i><span>${p.views} lượt xem</span></div><h3 class="post-card__title">${esc(p.title)}</h3></div><span class="go" aria-hidden="true"></span></div></a>`;}
function sideOffers(){return VTN.posts.filter(p=>p.cat==="uu-dai").slice(0,3).map(p=>offerCard(p,`href="bai-viet.html?id=${p.id}"`,"a")).join("");}
/* [Chốt 24/10] SIDEBAR GHIM 2 CHIỀU (BLOG-04, POST-04)
   Sidebar cao hơn màn hình → nếu ghim cứng ở trên sẽ không xem được nửa dưới. Cách xử lý:
   - Cuộn XUỐNG: sidebar cuộn theo trang cho tới khi lộ hết đáy, rồi ghim ở mép DƯỚI màn hình.
   - Cuộn LÊN: sidebar trượt xuống theo trang cho tới khi lộ đỉnh, rồi ghim ở mép TRÊN (dưới thanh tìm kiếm nổi).
   - Sidebar thấp hơn màn hình → ghim trên như bình thường. Mobile (≤860px): không ghim.
   Kỹ thuật: position:sticky + đổi giá trị top theo hướng cuộn (top kẹp trong khoảng [vh − cao − 24, 110]). */
function stickySide(el){
  if(!el)return;const TOP=110,BOT=24,mq=matchMedia("(min-width:861px)");let t=TOP,lastY=scrollY;
  const upd=()=>{if(!mq.matches){el.style.top="";lastY=scrollY;return;}
    const min=Math.min(TOP,innerHeight-el.offsetHeight-BOT),d=scrollY-lastY;lastY=scrollY;
    t=Math.max(min,Math.min(TOP,t-d));el.style.top=t+"px";};
  addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd);
  if(window.ResizeObserver)new ResizeObserver(upd).observe(el);upd();
}
window.stickySide=stickySide;   /* dùng lại cho cột phải trang Lớp học thực tế */
/* [Chốt 24/10] MOBILE SLIDER (BLOG-03 danh sách bài, HOME-05 Hôm nay có gì mới?, HOME-06 Ưu đãi hot) — ≤860px: 1 bài/slide, hiệu ứng như banner HOME-01
   (trượt ngang 700ms, tự chuyển 5s, dừng khi chạm/rê, mũi tên, chấm, vuốt kéo theo tay). Desktop: giữ lưới 2 cột.
   ≤8 bài → chấm tròn; nhiều hơn (sau “Xem thêm”) → “3 / 12” + thanh tiến độ để không tràn chấm. */
function mobileSlider(list,label,mqStr){   /* mqStr: khoảng màn hình bật slider (mặc định ≤860px) */
  const wrap=document.createElement("div");wrap.className="mslider";list.parentNode.insertBefore(wrap,list);wrap.appendChild(list);
  wrap.insertAdjacentHTML("beforeend",`<div class="mslider__navs"><button type="button" class="hero__arrow hero__arrow--prev" aria-label="${label} trước"></button><button type="button" class="hero__arrow hero__arrow--next" aria-label="${label} sau"></button></div>`);
  const foot=document.createElement("div");foot.className="mslider__foot";wrap.after(foot);
  const mq=matchMedia(mqStr||"(max-width:860px)"),reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;let cur=0,tm,paused=false,x0=null,dx=0;
  const items=()=>[...list.children];
  /* [Chốt 24/10] số thẻ/khung lấy từ CSS --ms-per: điện thoại 1 · màn 601–860px 2 */
  const per=()=>Math.max(1,parseInt(getComputedStyle(wrap).getPropertyValue("--ms-per"))||1);
  const pos=()=>Math.max(1,items().length-per()+1);
  const tx=(c,d)=>{const k=per();return `translateX(calc(${-c} * ((100% - ${k-1} * var(--ms-gap)) / ${k} + var(--ms-gap)) + ${d||0}px))`;};
  const draw=()=>{const P=pos();
    foot.innerHTML=P<=8?`<div class="dots mslider__dots">${Array.from({length:P},(_,i)=>`<button type="button" aria-label="${label} ${i+1}" aria-pressed="${i===cur}"></button>`).join("")}</div>`
      :`<div class="rel__pager"><span class="rel__count"><b>${cur+1}</b> / ${P} bài</span><span class="rel__bar"><i style="width:${(cur+1)/P*100}%"></i></span></div>`;};
  const show=i=>{const its=items(),P=pos(),k=per();
    if(!mq.matches){list.style.transform="";its.forEach(c=>{c.inert=false;c.removeAttribute("aria-hidden");});return;}
    cur=((i%P)+P)%P;list.style.transform=tx(cur);its.forEach((c,j)=>{const on=j>=cur&&j<cur+k;c.inert=!on;c.setAttribute("aria-hidden",!on);});draw();};
  const auto=()=>{clearInterval(tm);if(mq.matches&&!paused&&!reduce&&pos()>1)tm=setInterval(()=>show(cur+1),5000);};
  let lastPer=per();addEventListener("resize",()=>{const k=per();if(k!==lastPer){lastPer=k;show(Math.min(cur,pos()-1));auto();}});
  $(".hero__arrow--prev",wrap).onclick=()=>{show(cur-1);auto();};$(".hero__arrow--next",wrap).onclick=()=>{show(cur+1);auto();};
  foot.addEventListener("click",e=>{const b=e.target.closest(".mslider__dots button");if(!b)return;show([...b.parentNode.children].indexOf(b));auto();});
  /* [Chốt 24/10] ấn giữ & kéo (ngón tay hoặc chuột) trên chính thẻ để chuyển slide — trừ mũi tên/chấm */
  wrap.addEventListener("pointerdown",e=>{if(!mq.matches||e.button>0||e.target.closest(".hero__arrow,.mslider__dots"))return;x0=e.clientX;dx=0;paused=true;auto();wrap.classList.add("is-dragging");});
  addEventListener("pointermove",e=>{if(x0===null)return;dx=e.clientX-x0;list.style.transform=tx(cur,dx);});
  const end=()=>{if(x0===null)return;wrap.classList.remove("is-dragging");if(Math.abs(dx)>50)show(cur+(dx<0?1:-1));else show(cur);x0=null;paused=false;auto();};
  addEventListener("pointerup",end);addEventListener("pointercancel",end);   /* nghe trên cửa sổ: kéo chuột ra ngoài thẻ vẫn nhận */
  wrap.addEventListener("click",e=>{if(Math.abs(dx)>5){e.preventDefault();e.stopPropagation();dx=0;}},true);   /* vuốt không mở bài */
  wrap.addEventListener("dragstart",e=>e.preventDefault());
  wrap.addEventListener("mouseenter",()=>{paused=true;auto();});wrap.addEventListener("mouseleave",()=>{paused=false;auto();});
  mq.addEventListener("change",()=>{foot.innerHTML="";show(cur);auto();});
  show(0);if(!mq.matches)foot.innerHTML="";auto();
  return {refresh(reset){show(reset?0:Math.min(cur,pos()-1));if(!mq.matches)foot.innerHTML="";auto();}};
}
function initBlog(){
  initHeroCarousel($(".hero--carousel"));   /* [Chốt 22/10] banner 1920×720 như Home/Khoá học */
  /* [Chốt 24/10] blog.html không có ?cat → mục "Blog" đang chọn (#5246f2), hiện bài của tất cả chuyên mục */
  const pc=params.get("cat"),all=!pc,cat=all?{id:"all",name:"Blog"}:blogCat(pc);
  $(".crumbs-slot").innerHTML=crumbsHTML(cat.id);initCrumbs();
  $(".blog-cat-title").textContent=cat.name;document.title=all?"Blog · Việt Tinh Nguyên":cat.name+" · Blog · Việt Tinh Nguyên";
  let list=all?VTN.posts.slice():VTN.posts.filter(p=>p.cat===cat.id);while(list.length<20)list=list.concat(list.map(p=>({...p})));
  const f=list[0];
  $(".feat").href="bai-viet.html?id="+f.id;$(".feat .meta").innerHTML=`<span>24/5/2026</span><i></i><span>2.8K lượt xem</span>`;$(".feat__title").textContent=f.title;
  let shown=6;const grid=$(".posts");
  let ms=null;const render=()=>{grid.innerHTML=list.slice(1,1+shown).map(postCard).join("");if(ms)ms.refresh();};render();
  ms=mobileSlider(grid,"Bài");
  $(".more-btn").onclick=e=>{const b=e.currentTarget;b.disabled=true;const t=b.innerHTML;b.innerHTML='<span class="spinner" style="border-top-color:#fff"></span>';
    setTimeout(()=>{shown+=6;render();b.disabled=false;b.innerHTML=t;if(shown>=18)b.hidden=true;},500);};
  $(".blog-side .side-list").innerHTML=sideOffers();mobileSlider($(".blog-side .side-list"),"Ưu đãi");   /* [Chốt 24/10] mobile: slider như HOME-06 */
  stickySide($(".blog-side"));
}

/* ============ PAGE: POST ============ */
function initPost(){
  initHeroCarousel($(".hero--carousel"));   /* [Chốt 22/10] banner 1920×720 như Home/Khoá học */
  stickySide($(".article-side"));
  const p=postById(params.get("id")||1);
  $(".crumbs-slot").innerHTML=crumbsHTML(p.cat);initCrumbs();document.title=p.title+" · Việt Tinh Nguyên";
  $(".article-content").innerHTML=postHTML(p,true).replace('post-box__img','')+`
   <div class="contact-block"><b>Mọi thông tin liên hệ:</b><br>Công ty Giáo dục Việt Tinh Nguyên<br>Cơ sở Sài Gòn: 154/30/3 Phạm Văn Hai, P. Tân Sơn Hoà, TP. HCM</div>
   <div class="tags-rate"><div class="hashtags">${["#VietTinhNguyen"].concat(p.tags||[]).map(t=>`<a href="blog.html?cat=${p.cat}">${t}</a>`).join("")}</div>
   <div class="rate"><div>Đánh giá: <span data-score>4.5</span>/<span data-count>33</span></div><div class="stars" role="radiogroup" aria-label="Đánh giá bài viết">${[1,2,3,4,5].map(i=>`<button type="button" data-star="${i}" aria-label="${i} sao"></button>`).join("")}</div><small></small></div></div>`;
  airyBody($(".article-content"));
  const star=(f)=>`<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="${f?"#5246f2":"none"}" stroke="#5246f2" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  const stars=$$("[data-star]");const paint=n=>stars.forEach((s,i)=>s.innerHTML=star(i<n));paint(4);let mine=0;
  stars.forEach(s=>{s.onmouseenter=()=>paint(+s.dataset.star);s.onmouseleave=()=>paint(mine||4);s.onclick=()=>{mine=+s.dataset.star;paint(mine);$(".rate small").textContent=`Bạn đã chọn ${mine}/5 — cảm ơn bạn!`;$("[data-count]").textContent="34";};});
  $(".article-side .side-list").innerHTML=sideOffers();mobileSlider($(".article-side .side-list"),"Ưu đãi");
  const rel=relatedPosts(p),sec=$('[data-sec^="POST-05"]');sec.hidden=!rel.length;   /* không có bài liên quan → ẩn section */
  $(".related-posts").innerHTML=rel.map(postCard).join("");
  if(rel.length)pagedRow($(".rel--posts"),{unit:"bài",moreBtn:$(".related-more",sec),note:$(".related-note",sec),pager:$(".rel__pager",sec),
    lastLabel:"Xem tất cả bài viết",onLast:()=>{location.href="blog.html?cat="+p.cat;}});
}
/* [Chốt 24/10] POST-05 — Bài viết liên quan "phán đoán" theo: mỗi hashtag trùng (+4, trừ #VietTinhNguyen) · cùng chuyên mục/tag chủ đề (+3)
   · mỗi cụm từ khoá 2 âm tiết trùng trong tiêu đề (+2, bỏ cụm chung chung). Lấy mọi bài có điểm > 0, xếp điểm giảm dần (bằng điểm → bài mới hơn trước).
   Dev: tính ở server (hoặc search engine) và trả về theo trang ?offset=&limit=3. */
function relatedPosts(p){
  /* tiếng Việt: so theo CỤM 2 âm tiết liền nhau (vd "van thu", "su pham") — so từng âm tiết lẻ dễ trùng nhầm ("chính" trong "hành chính" vs "Chính phủ") */
  const stop=new Set(["cho cac","cac khoa","tai tp","cua ban","danh cho"]);
  const kw=s=>{const w=norm(s).split(/[^a-z0-9]+/).filter(Boolean),o=new Set();for(let i=0;i<w.length-1;i++){const g=w[i]+" "+w[i+1];if(!stop.has(g))o.add(g);}return o;};
  const mt=new Set((p.tags||[]).filter(t=>t!=="#VietTinhNguyen")),mk=kw(p.title);
  return VTN.posts.filter(x=>x.id!==p.id).map(x=>{let sc=0;(x.tags||[]).forEach(t=>{if(mt.has(t))sc+=4;});if(x.cat===p.cat)sc+=3;kw(x.title).forEach(t=>{if(mk.has(t))sc+=2;});return {x,sc};})
    .filter(o=>o.sc>0).sort((a,b)=>b.sc-a.sc||a.x.id-b.x.id).map(o=>o.x);
}
/* Hàng trượt theo trang dùng chung kiểu COURSE-06 (1 hàng cố định · mũi tên · kéo · nút "Khám phá thêm" · "1–3 / N" + thanh tiến độ) */
function pagedRow(box,o){
  const vp=$(".rel__viewport",box),tr=$(".rel__track",box),prev=$(".rel__nav--prev",box),next=$(".rel__nav--next",box);
  let page=0,x0=null,dx=0;
  const per=()=>matchMedia("(max-width:600px)").matches?1:matchMedia("(max-width:860px)").matches?2:3;
  const n=()=>tr.children.length,pages=()=>Math.max(1,Math.ceil(n()/per()));
  const tx=d=>`translateX(calc(${-page} * (100% + var(--gap)) + ${d||0}px))`;
  const place=()=>{const k=per(),N=n(),last=pages()-1;page=Math.min(page,last);box.style.setProperty("--k",k);tr.style.transform=tx();
    const a=page*k+1,b=Math.min(N,a+k-1);
    $(".rel__count",o.pager).innerHTML=`<b>${a===b?a:a+"–"+b}</b> / ${N} ${o.unit}`;$(".rel__bar i",o.pager).style.width=(b/N*100)+"%";
    prev.classList.toggle("is-off",page===0);next.classList.toggle("is-off",page>=last);
    o.moreBtn.textContent=page>=last?o.lastLabel:"Khám phá thêm";o.note.textContent=`Đang xem ${o.unit} ${a} đến ${b} trong ${N} ${o.unit} liên quan`;
    o.pager.hidden=N<=k;[...tr.children].forEach((el,i)=>{const on=Math.floor(i/k)===page;el.inert=!on;el.setAttribute("aria-hidden",!on);});};
  const go=d=>{const last=pages()-1;if(d>0&&page>=last){o.onLast();return;}page=Math.max(0,Math.min(last,page+d));place();};
  o.moreBtn.onclick=()=>go(1);next.onclick=()=>go(1);prev.onclick=()=>{if(page>0)go(-1);};
  vp.addEventListener("pointerdown",e=>{if(e.button>0)return;x0=e.clientX;dx=0;box.classList.add("is-dragging");});
  addEventListener("pointermove",e=>{if(x0===null)return;dx=e.clientX-x0;const last=pages()-1;let d=dx;if((page===0&&d>0)||(page>=last&&d<0))d*=.35;tr.style.transform=tx(d);});
  const end=()=>{if(x0===null)return;x0=null;box.classList.remove("is-dragging");const last=pages()-1;if(dx<-40&&page<last)page++;else if(dx>40&&page>0)page--;place();};
  addEventListener("pointerup",end);addEventListener("pointercancel",end);
  vp.addEventListener("click",e=>{if(Math.abs(dx)>5){e.preventDefault();e.stopPropagation();dx=0;}},true);vp.addEventListener("dragstart",e=>e.preventDefault());
  let K=per();addEventListener("resize",()=>{const k=per();if(k!==K){page=Math.floor(page*K/k);K=k;}place();});
  place();
}

/* ============ PAGE: CONTACT ============ */
function initContact(){
  const box=$(".faq");
  box.innerHTML=VTN.faq.map(([q,a],i)=>`<div class="faq__item"><button class="faq__q" aria-expanded="false" aria-controls="faq-${i}"><span>${q}</span><i class="faq__chev"></i></button><div class="faq__a" id="faq-${i}" role="region"><div><p>${a}</p></div></div></div>`).join("");
  $$(".faq__item",box).forEach(it=>$(".faq__q",it).onclick=()=>{const open=!it.classList.contains("open");$$(".faq__item",box).forEach(x=>{x.classList.remove("open");$(".faq__q",x).setAttribute("aria-expanded",false);});if(open){it.classList.add("open");$(".faq__q",it).setAttribute("aria-expanded",true);}});
  $(".support-socials").innerHTML=socials();
}

/* ============ PAGE: ABOUT ============ */
function initAbout(){
  const pin=$(".pin"),track=$(".pin__track"),win=$(".pin__window"),bars=$$(".pin__progress i");
  const n=$$(".ph",track).length;
  const setH=()=>{pin.style.height=(innerWidth<=860?"auto":(n*85+40)+"vh");};setH();addEventListener("resize",setH);
  const onScroll=()=>{if(innerWidth<=860)return;const r=pin.getBoundingClientRect();const total=pin.offsetHeight-innerHeight;const k=Math.min(1,Math.max(0,-r.top/total));
    const max=track.scrollHeight-win.clientHeight;track.style.transform=`translateY(${-k*max}px)`;const idx=Math.min(n-1,Math.round(k*(n-1)));bars.forEach((b,i)=>b.classList.toggle("on",i===idx));};
  addEventListener("scroll",onScroll,{passive:true});onScroll();
  /* [Chốt 25/10] mobile (≤860px): 5 khung thành slider ngang — vuốt/kéo, bấm thanh tiến độ, tự chuyển 5s (dừng khi chạm/kéo) */
  const pmq=matchMedia("(max-width:860px)");let pc=0,ptm,px0=null,pdx=0;
  const pShow=i=>{if(!pmq.matches)return;pc=(i+n)%n;track.style.transform=`translateX(calc(${-pc} * (100% + 16px)))`;bars.forEach((b,k)=>b.classList.toggle("on",k===pc));
    $$(".ph",track).forEach((f,k)=>{f.inert=k!==pc;f.setAttribute("aria-hidden",k!==pc);});};
  const pAuto=()=>{clearInterval(ptm);if(pmq.matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches)ptm=setInterval(()=>pShow(pc+1),5000);};
  bars.forEach((b,k)=>b.addEventListener("click",()=>{pShow(k);pAuto();}));
  win.addEventListener("pointerdown",e=>{if(!pmq.matches||e.button>0)return;px0=e.clientX;pdx=0;pin.classList.add("is-dragging");clearInterval(ptm);});
  addEventListener("pointermove",e=>{if(px0===null)return;pdx=e.clientX-px0;track.style.transform=`translateX(calc(${-pc} * (100% + 16px) + ${pdx}px))`;});
  const pEnd=()=>{if(px0===null)return;px0=null;pin.classList.remove("is-dragging");pShow(Math.abs(pdx)>50?pc+(pdx<0?1:-1):pc);pAuto();};
  addEventListener("pointerup",pEnd);addEventListener("pointercancel",pEnd);
  const pMode=()=>{if(pmq.matches){pShow(pc);pAuto();}else{clearInterval(ptm);$$(".ph",track).forEach(f=>{f.inert=false;f.removeAttribute("aria-hidden");});track.style.transform="";onScroll();}};
  pmq.addEventListener("change",pMode);pMode();
  $(".about-socials").innerHTML=`<div class="socials"><a href="#" data-social="Facebook" aria-label="Facebook"><img src="${IMG}fb-home10-icon.svg" alt=""></a><a href="index.html" aria-label="Website"><img src="${IMG}world-wide-web.svg" alt=""></a></div>`;
}

/* ---------------- Boot ---------------- */
renderHeader();renderFooter();renderModals();initSearch();
({index:initHome,course:initCourse,blog:initBlog,post:initPost,contact:initContact,about:initAbout}[page]||(()=>{}))();
initReveal();reviewTools();
/* [Chốt 24/10] NGẮT DÒNG TIẾNG VIỆT (mọi trang, mọi cỡ màn hình)
   1) Không tách từ ghép: "học tập", "lưu trữ", "bồi dưỡng"… luôn đi cùng nhau (nối bằng khoảng trắng không ngắt U+00A0).
      Danh sách từ ghép tách từ nội dung site bằng bộ tách từ tiếng Việt (pyvi) + bổ sung tay; dev nên dùng thư viện tách từ phía server.
   2) Cụm danh từ đi liền: lượng từ "khoá/lớp/các/những…" + từ đứng sau ("khoá bồi dưỡng", "các khoá học"); "Khoá" + số ("Khoá 29").
   3) Không bao giờ để 1 từ đơn rớt xuống dòng cuối: từ cuối được nối với cụm trước nó.
   4) Tên thương hiệu "Việt Tinh Nguyên" luôn trên cùng 1 dòng. */
(()=>{
  const VI_WORDS="hoàng minh sơn|bộ gd&đt|tp.hcm|tp. hồ chí minh|an tâm|bao lâu|biểu mẫu|buồng phòng|bài viết|báo chí|bưu chính|bảo mẫu|bất cứ|bất động sản|bồi dưỡng|bổ sung|bộ trưởng|cao tuổi|cao đẳng|cha mẹ|chia sẻ|chuyên gia|chuyên môn|chuyên ngành|chuyên viên|chuyên đề|chính phủ|chính quyền|chính thức|chúng tôi|chăm sóc|chương trình|chế biến|chủ nhật|chức danh|chức danh nghề nghiệp|chứng chỉ|con cái|cung cấp|cá nhân|cán bộ|câu chuyện|có gì mới|công chức|công nghiệp|công nghệ|công ty|công tác|công việc|công vụ|cơ bản|cơ sở|cả nước|cấp dưỡng|cập nhật|cộng đồng|danh mục|doanh nghiệp|du học|du lịch|dài hạn|dược sĩ|dễ dàng|dự kiến|giá trị|giá trị sống|giáo dục|giáo viên|giáo viên trẻ|giáo vụ|giáo án|giảm giá|giảng dạy|giảng viên|giới thiệu|giới tính|hiện đại|hiệu trưởng|hoà nhập|hoàn thiện|hoàng diệu|hoạt động|huấn luyện viên|huỳnh tấn phát|hà nội|hành chính|hình thức|hòa nhập|hòan thiện|hòang diệu|hôm nay|hùynh tấn phát|hướng dẫn|hướng dẫn viên|hạn chót|họat động|học phí|học sinh|học trực tuyến|học tập|học viên|học viên cũ|học viện|học đường|hỏi đáp|hồ chí minh|hồ sơ|hỗ trợ|hỗ trợ cấp|hộ sinh|hội thi|hội thảo|hợp tác|hợp đồng|khai giảng|khoá học|khoảng cách|khuyết tật|khám phá|khám phá thêm|khánh hội|khát vọng|khóa học|không gian|khỏang cách|kinh nghiệm|kiểm tra|kế toán|kế toán trưởng|kế toán viên|kế tóan|kế tóan trưởng|kế tóan viên|kết nối|kịp thời|kỹ năng|kỹ năng sống|kỹ thuật|liên hệ|liên kết|liên quan|làm việc|lâu dài|lê văn sỹ|lĩnh vực|lưu trữ|lưu ý|lượt xem|lễ tân|lịch học|lịch khai giảng|lịch sự|lớp học|mã số|mô tả|môi giới|mầm non|mặc định|mới nhất|mỹ thuật|nghiên cứu|nghiệp vụ|nghiệp vụ sư phạm|nghề nghiệp|nghệ thuật|ngoài giờ|ngoại khoá|ngoại khóa|ngày tháng|ngòai giờ|ngắn hạn|ngọai khoá|ngọai khóa|nhu cầu|nhà chung cư|nhà nước|nhân lực|nhân sự|nhân viên|nhận tư vấn|nâng cao|năng lực|nổi bật|nội dung|pha chế|phát triển|phù hợp|phú nhuận|phương pháp|phổ thông|phụ thuộc|phụ trách|quan tâm|quy định|quá trình|quản lý|quản lý nhà nước|quản trị|rà soát|rà sóat|rào cản|soạn thảo|sài gòn|sáp nhập|sơ cấp|sư phạm|sắp xếp|sọan thảo|số buổi|số hoá|số hóa|sức khoẻ|sức khỏe|sử dụng|sự kiện|sự nghiệp|tham gia|tham khảo|thanh xuân|thi tuyển|thiết bị|thiết kế|thu gọn|thành phố|thí nghiệm|thông dụng|thông tin|thư ký|thư viện|thương hiệu|thất lạc|thắc mắc|thời gian|thủ quỹ|thủ qũy|thủ thư|thực hành|thực thi|thực tế|tin học|tin tức|tiếng anh|tiểu học|toàn cầu|toàn quốc|trang chủ|trang phục|trang điểm|trao đổi|trung cấp|trung học|trung tâm|truyền thông|trường học|trường đại học|trả lời|trải nghiệm|trị liệu|trụ sở|trực tiếp|trực tuyến|tuyển sinh|tài liệu|tâm lý|tân sơn hoà|tân sơn hòa|tây nam á|tìm hiểu|tìm hiểu thêm|tích cực|tòan cầu|tòan quốc|tư duy|tư vấn|tư vấn ngay|tập trung|tốt nghiệp|tổ chức|tổng hợp|tổng phụ trách|tổng quan|uy tín|viên chức|viễn thông|việt nam|việt tinh nguyên|vui lòng|văn bản|văn bằng|văn hoá|văn hóa|văn phòng|văn thư|vận hành|vật lý|vị trí|xem thêm|xoa bóp|xác nhận|xây dựng|xã hội|xã hội học|âm nhạc|ôn tập|điều hành|điều kiện|điện thoại|điện thọai|đào tạo|đánh giá|đăng ký|đăng ký ngay|đơn vị|đại học|đấu thầu|đặc biệt|đề thi|địa chỉ|địa phương|địa điểm|định giá|định hướng|đối tác|đối tượng|đồng hành|đội ngũ|ưu đãi|ưu đãi hot|ứng dụng";
  const VI=new Set(VI_WORDS.split("|")),NB=" ";
  /* gạch nối "–" luôn ở cuối dòng trên (không mở đầu dòng) · "(Ghi" không đứng lẻ cuối dòng · số đi liền từ đứng trước ("tháng 7", "Giảm 200K") */
  const FW=new Set(["cho","của","về","đến","tới","tại","trong","với","từ","để","và","hoặc","cùng","theo","trên","dưới","vào","khi","là","ở","bằng","qua","như","nhưng","mà","thì","nên","vì","do"]);
  const CL=new Set(["khoá","khóa","lớp","các","những","môn","ngành","bộ","trường","mọi","từng"]);
  const strip=w=>w.toLowerCase().replace(/^[^0-9a-zà-ỹđ]+|[^0-9a-zà-ỹđ]+$/gi,"");
  const isNum=w=>/^[(\[]?\d[\d.,\/:%+–-]*[a-zđ]{0,3}[)\].,!?:]*$/i.test(w);
  const bind=s=>{
    if(!/ /.test(s))return s;
    const parts=s.split(/( +)/);const lead=parts[0]===""?"":"";
    // tách thành mảng [từ, khoảng trắng, từ, …]
    const toks=[],seps=[];parts.forEach((p,i)=>i%2?seps.push(p):toks.push(p));
    const units=[];let i=0;
    while(i<toks.length){
      if(toks[i]===""){units.push({t:"",sep:seps[i]});i++;continue;}
      let n=1;
      for(const k of [4,3,2]){if(i+k<=toks.length){const ph=toks.slice(i,i+k).map(strip).join(" ");if(VI.has(ph)){n=k;break;}}}
      units.push({t:toks.slice(i,i+n).join(NB),sep:seps[i+n-1]});i+=n;
    }
    // lượng từ + từ sau · từ + số
    for(let k=0;k<units.length-1;k++){
      const a=units[k],b=units[k+1];if(!a.t||!b.t)continue;
      if((CL.has(strip(a.t))&&!/[,.;:!?)]$/.test(a.t))||(isNum(b.t)&&!/[,.;:!?)]$/.test(a.t))||(/^[(“"]/.test(a.t)&&!a.t.includes(NB)&&!/[)”"]$/.test(a.t))||/^[–—-]$/.test(b.t)){a.t=a.t+NB+b.t;a.sep=b.sep;units.splice(k+1,1);k--;}
    }
    // giới từ / liên từ ("cho", "và", "về"…) bám vào cụm đứng TRƯỚC → phần rớt dòng bắt đầu bằng danh từ ("cho ⏎ các khoá học…")
    for(let k=1;k<units.length;k++){
      const a=units[k-1],b=units[k];if(!a.t||!b.t||b.t.includes(NB))continue;
      if(FW.has(strip(b.t))&&!/[,.;:!?]$/.test(a.t)&&!/[,.;:!?]$/.test(b.t)&&k<units.length-1){a.t=a.t+NB+b.t;a.sep=b.sep;units.splice(k,1);k--;}
    }
    return units.map(u=>u.t+(u.sep||"")).join("");
  };
  const fixBrand=s=>s.replace(/Việt Tinh Nguyên/g,"Việt"+NB+"Tinh"+NB+"Nguyên");
  const SKIP=/^(SCRIPT|STYLE|TEXTAREA|INPUT|CODE|PRE)$/;
  const fixText=root=>{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode&&SKIP.test(n.parentNode.nodeName)?2:1});let n;
    while((n=w.nextNode())){const v=n.nodeValue;if(!/\S/.test(v))continue;const nv=bind(fixBrand(v));if(nv!==v)n.nodeValue=nv;}};
  // chống "mồ côi": từ đơn cuối cùng của khối chữ không bao giờ đứng một mình trên dòng cuối
  const BLOCK="h1,h2,h3,h4,p,li,label,button,a.btn,.btn,[class*='title'],.section-intro,.meta span,dd,dt,figcaption,blockquote";
  const orphan=el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,last=null;while((n=w.nextNode()))if(/\S/.test(n.nodeValue)&&!(n.parentNode&&SKIP.test(n.parentNode.nodeName)))last=n;
    if(!last)return;const v=last.nodeValue,m=v.match(/^([\s\S]*\S) +(\S+)(\s*)$/);if(!m)return;
    if(m[2].includes(NB))return;               // từ cuối đã là từ ghép ≥2 tiếng → đủ ≥2 từ
    last.nodeValue=m[1]+NB+m[2]+m[3];};
  const run=root=>{fixText(root);if(root.matches&&root.matches(BLOCK))orphan(root);root.querySelectorAll&&root.querySelectorAll(BLOCK).forEach(orphan);};
  run(document.body);
  let q=new Set(),t=null;
  new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(x=>{if(x.nodeType===1)q.add(x);else if(x.nodeType===3&&x.parentNode)q.add(x.parentNode.closest(BLOCK)||x.parentNode);}));
    if(!t)t=requestAnimationFrame(()=>{t=null;const a=[...q];q.clear();a.forEach(el=>el.isConnected&&run(el));});}).observe(document.body,{childList:true,subtree:true});
})();
/* Mở nhanh popup để duyệt: ?open=form | ai | post */
({form:()=>openForm(""),ai:()=>openAI("Tôi muốn học nghiệp vụ sư phạm"),post:()=>openPost(1)}[params.get("open")]||(()=>{}))();
})();
