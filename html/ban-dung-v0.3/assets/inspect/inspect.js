/* Công cụ xem thông số trực tiếp trên bản dựng — chỉ dùng cho tài liệu feedback */
(function(){
var D=window.VTN_INSPECT||{blocks:{},pages:{}};
var file=decodeURIComponent(location.pathname.split('/').pop()||'index.html');
var Q=new URLSearchParams(location.search);
var framed=false;try{framed=window.top!==window;}catch(e){framed=true;}
var raw=(D.pages[file]||[]).concat(D.pages['*']||[]);
var P=raw.map(function(r,i){return {n:i+1,bid:r[0],lab:r[1],sel:r[2],hov:r[3],clk:r[4],w:r[5],m:r[6],el:null,b:null,o:null};});
var state={pts:Q.get('inspect')==='1',free:false,focus:Q.get('focus')||''};

/* ---------- tiện ích ---------- */
function vis(e){var r=e.getBoundingClientRect();if(r.width<1||r.height<1)return false;for(var x=e;x&&x.nodeType===1;x=x.parentElement){var s=getComputedStyle(x);if(s.display==='none'||s.visibility==='hidden')return false;}return true;}
function find(sel){var parts=sel.split(/,(?![^\[]*\])/);for(var i=0;i<parts.length;i++){try{var l=document.querySelectorAll(parts[i].trim());for(var j=0;j<l.length;j++)if(vis(l[j]))return l[j];}catch(e){}}return null;}
function hex(v){if(!v)return '';var m=v.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);if(!m)return v;var a=m[4]===undefined?1:+m[4];if(a===0)return 'trong suốt';var h='#'+[m[1],m[2],m[3]].map(function(x){return(+x).toString(16).padStart(2,'0');}).join('');return a<1?h+' · '+Math.round(a*100)+'%':h;}
var WT={'100':'Thin','300':'Light','400':'Regular','500':'Medium','600':'SemiBold','700':'Bold','800':'ExtraBold','900':'Black'};
function px(v){var n=parseFloat(v);return isNaN(n)?v:(Math.round(n*10)/10)+'px';}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function sw(v){var h=hex(v);if(!h||h==='trong suốt')return esc(h||'—');return '<i class="sw" style="background:'+esc(v)+'"></i>'+esc(h);}
function live(el){var s=getComputedStyle(el),r=el.getBoundingClientRect();var lh=s.lineHeight==='normal'?'':' · dòng '+(parseFloat(s.lineHeight)/parseFloat(s.fontSize)).toFixed(2);
  var txt=(el.innerText||el.value||el.placeholder||'').trim();
  var pad=[s.paddingTop,s.paddingRight,s.paddingBottom,s.paddingLeft].map(px);var padS=pad.every(function(x){return x==='0px';})?'—':(pad[0]===pad[2]&&pad[1]===pad[3]?(pad[0]===pad[1]?pad[0]:pad[0]+' '+pad[1]):pad.join(' '));
  var bw=parseFloat(s.borderTopWidth);
  return {size:Math.round(r.width)+' × '+Math.round(r.height)+' px',bg:s.backgroundImage!=='none'?'ảnh / chuyển màu':s.backgroundColor,bgi:s.backgroundImage!=='none',color:s.color,txt:!!txt,
    font:px(s.fontSize)+' · '+(WT[s.fontWeight]||s.fontWeight)+lh,family:s.fontFamily.split(',')[0].replace(/["']/g,''),
    radius:s.borderRadius==='0px'?'—':s.borderRadius.split(' ').map(px).join(' '),border:bw>0?bw+'px '+s.borderTopStyle+' ':'',borderC:bw>0?s.borderTopColor:'',
    shadow:s.boxShadow==='none'?'—':s.boxShadow.replace(/rgba?\([^)]*\)/g,function(c){return hex(c);}),pad:padS,op:s.opacity!=='1'?Math.round(s.opacity*100)+'%':''};}

/* ---------- giao diện (shadow DOM, không ảnh hưởng trang) ---------- */
var host=document.createElement('div');host.id='vtn-inspect';host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483000';
var R=host.attachShadow({mode:'open'});
R.innerHTML='<style>'+
':host{all:initial}*{box-sizing:border-box;font-family:Roboto,Arial,sans-serif}'+
'.tb{position:fixed;left:12px;bottom:12px;display:flex;gap:6px;pointer-events:auto;background:#1d1a3a;padding:6px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.25)}'+
'.tb button{font:700 13px Roboto,Arial;border:0;border-radius:999px;padding:8px 14px;cursor:pointer;background:transparent;color:#fff}'+
'.tb button[aria-pressed="true"]{background:#c6e217;color:#1d1a3a}'+
'.ol{position:fixed;border:1.5px dashed rgba(82,70,242,.75);border-radius:3px;pointer-events:none;display:none}'+
'.ol.f{border:2px solid #c6e217;box-shadow:0 0 0 2px rgba(29,26,58,.35)}'+
'.bd{position:fixed;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#5246f2;color:#fff;font:700 12px/22px Roboto,Arial;text-align:center;pointer-events:auto;cursor:pointer;display:none;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.3);border:0}'+
'.bd.f{background:#c6e217;color:#1d1a3a}.bd:hover,.bd.on{background:#f24535;color:#fff}'+
'.hv{position:fixed;border:2px solid #f24535;background:rgba(242,69,53,.08);pointer-events:none;display:none}'+
'.tip{position:fixed;background:#1d1a3a;color:#fff;font:600 12px/1.4 Roboto,Arial;padding:5px 8px;border-radius:6px;pointer-events:none;display:none;white-space:nowrap}'+
'.cd{position:fixed;width:340px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);overflow:auto;background:#fff;color:#222;border-radius:14px;box-shadow:0 18px 50px rgba(20,16,60,.35);pointer-events:auto;display:none;font-size:13px;line-height:1.45}'+
'.cd header{background:#5246f2;color:#fff;padding:12px 40px 12px 14px;border-radius:14px 14px 0 0;position:sticky;top:0}'+
'.cd header small{display:block;font:700 11px Roboto;letter-spacing:.04em;opacity:.85;text-transform:uppercase}.cd header b{font:700 15px Roboto}'+
'.cd .x{position:absolute;right:8px;top:8px;width:28px;height:28px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font:700 16px Roboto;cursor:pointer}'+
'.cd dl{margin:0;padding:6px 14px 12px;display:grid;grid-template-columns:96px 1fr;gap:6px 10px}'+
'.cd dt{color:#777;font-weight:500}.cd dd{margin:0;font-weight:500;word-break:break-word}'+
'.cd .sec{grid-column:1/-1;border-top:1px solid #eee;margin-top:4px;padding-top:8px;font:700 11px Roboto;color:#5246f2;text-transform:uppercase;letter-spacing:.04em}'+
'.sw{display:inline-block;width:12px;height:12px;border-radius:3px;border:1px solid rgba(0,0,0,.2);vertical-align:-2px;margin-right:5px}'+
'.mo{display:inline-block;font:700 10px/1.5 Roboto;color:#5246f2;background:#ecebff;border-radius:4px;padding:0 5px;margin-right:3px}'+
'.hint{position:fixed;left:50%;top:12px;transform:translateX(-50%);background:#1d1a3a;color:#fff;font:600 13px Roboto;padding:8px 14px;border-radius:999px;display:none;pointer-events:none}'+
'</style><div class="layer"></div><div class="hv"></div><div class="tip"></div><div class="hint"></div><div class="cd" role="dialog" aria-label="Thông số"></div>'+
'<div class="tb"'+(framed?' hidden':'')+'><button type="button" class="t1" aria-pressed="false">Hiện thông số</button><button type="button" class="t2" aria-pressed="false">Dò tự do</button></div>';
document.documentElement.appendChild(host);
var hs=document.createElement('style');hs.textContent='.review-tools{display:none!important}';document.head.appendChild(hs);
var layer=R.querySelector('.layer'),card=R.querySelector('.cd'),hvb=R.querySelector('.hv'),tip=R.querySelector('.tip'),hint=R.querySelector('.hint');
var t1=R.querySelector('.t1'),t2=R.querySelector('.t2');
if(framed)R.querySelector('.tb').style.display='none';
P.forEach(function(p){p.o=document.createElement('div');p.o.className='ol';p.b=document.createElement('button');p.b.type='button';p.b.className='bd';p.b.textContent=p.n;p.b.title=(D.blocks[p.bid]||[''])[0]+' · '+p.lab;
  p.b.addEventListener('click',function(e){e.stopPropagation();openCard(p.el,p,p.b);});layer.appendChild(p.o);layer.appendChild(p.b);});

/* ---------- thẻ thông số ---------- */
var cur=null;
function openCard(el,p,anchor){if(!el)return;var L=live(el),blk=p?D.blocks[p.bid]:null;
  var h='<header><small>'+esc(blk?blk[0]:'Thành phần bất kỳ')+'</small><b>'+esc(p?p.lab:(el.tagName.toLowerCase()+(el.className&&typeof el.className==='string'?' · '+el.className.split(' ')[0]:'')))+'</b><button class="x" type="button" aria-label="Đóng">×</button></header><dl>';
  h+='<div class="sec">Kích thước</div><dt>Màn hiện tại</dt><dd>'+esc(L.size)+' <span class="mo">'+innerWidth+'px</span></dd>';
  if(p&&(p.w||p.m))h+='<dt>Đo chuẩn</dt><dd>'+(p.w?'<span class="mo">Web 1440</span>'+esc(p.w)+' ':'')+(p.m?'<br><span class="mo">ĐT 390</span>'+esc(p.m):'')+'</dd>';
  h+='<div class="sec">Màu</div><dt>Nền</dt><dd>'+(L.bgi?'ảnh / chuyển màu':sw(L.bg))+'</dd>';
  if(L.txt)h+='<dt>Chữ</dt><dd>'+sw(L.color)+'</dd>';
  if(L.border)h+='<dt>Viền</dt><dd>'+esc(L.border)+sw(L.borderC)+'</dd>';
  if(L.op)h+='<dt>Độ mờ</dt><dd>'+esc(L.op)+'</dd>';
  if(L.txt)h+='<div class="sec">Chữ</div><dt>Cỡ · độ đậm</dt><dd>'+esc(L.font)+'</dd><dt>Font</dt><dd>'+esc(L.family)+'</dd>';
  h+='<div class="sec">Hình khối</div><dt>Bo góc</dt><dd>'+esc(L.radius)+'</dd><dt>Bóng</dt><dd>'+esc(L.shadow)+'</dd><dt>Đệm trong</dt><dd>'+esc(L.pad)+'</dd>';
  h+='<div class="sec">Tương tác</div><dt>Khi rê chuột</dt><dd>'+esc(p&&p.hov?p.hov:(p?'Không đổi':'— (chỉ có ở điểm đánh số)'))+'</dd><dt>Khi bấm</dt><dd>'+esc(p&&p.clk?p.clk:(p?'Không có hành động':'—'))+'</dd></dl>';
  card.innerHTML=h;card.style.display='block';card.querySelector('.x').onclick=closeCard;
  if(cur&&cur.b)cur.b.classList.remove('on');cur={el:el,p:p,anchor:anchor};if(p)p.b.classList.add('on');placeCard();}
function closeCard(){card.style.display='none';if(cur&&cur.p)cur.p.b.classList.remove('on');cur=null;}
function placeCard(){if(!cur)return;var r=(cur.anchor&&cur.anchor.getBoundingClientRect&&cur.anchor.style.display!=='none'?cur.anchor:cur.el).getBoundingClientRect();
  var w=card.offsetWidth,h=card.offsetHeight,x=r.right+10,y=r.top;if(x+w>innerWidth-12)x=r.left-w-10;if(x<12)x=Math.max(12,Math.min(innerWidth-w-12,r.left));
  if(x===r.left||x===12){y=r.bottom+10;if(y+h>innerHeight-12)y=Math.max(12,r.top-h-10);}
  y=Math.max(12,Math.min(innerHeight-h-12,y));card.style.left=x+'px';card.style.top=y+'px';}

/* ---------- vòng cập nhật vị trí ---------- */
var last=0,raf=0;
function resolve(){P.forEach(function(p){if(!p.el||!p.el.isConnected||!vis(p.el))p.el=find(p.sel);});}
function frame(t){raf=0;if(!state.pts&&!cur)return;if(t-last>1000){resolve();last=t;}
  if(state.pts)P.forEach(function(p){var e=p.el;if(!e){p.b.style.display=p.o.style.display='none';return;}var r=e.getBoundingClientRect();
    if(r.width<1||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth){p.b.style.display=p.o.style.display='none';return;}
    var f=state.focus&&p.bid===state.focus;p.o.className='ol'+(f?' f':'');p.b.className='bd'+(f?' f':'')+(cur&&cur.p===p?' on':'');
    p.o.style.cssText='display:block;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
    p.b.style.display='block';p.b.style.left=Math.max(2,Math.min(innerWidth-26,r.left-8))+'px';p.b.style.top=Math.max(2,Math.min(innerHeight-24,r.top-8))+'px';});
  if(cur)placeCard();tick();}
function tick(){if(!raf)raf=requestAnimationFrame(frame);}
function hideAll(){P.forEach(function(p){p.b.style.display=p.o.style.display='none';});}

/* ---------- chế độ dò tự do ---------- */
function ours(e){return e===host||host.contains(e);}
function onMove(e){if(!state.free)return;var el=e.target;if(ours(el)||el===document.documentElement){hvb.style.display=tip.style.display='none';return;}
  var r=el.getBoundingClientRect(),s=getComputedStyle(el);hvb.style.cssText='display:block;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
  tip.textContent=Math.round(r.width)+'×'+Math.round(r.height)+' · '+px(s.fontSize)+' '+(WT[s.fontWeight]||s.fontWeight)+' · chữ '+hex(s.color)+(s.backgroundColor!=='rgba(0, 0, 0, 0)'?' · nền '+hex(s.backgroundColor):'');
  tip.style.display='block';var tx=Math.min(innerWidth-tip.offsetWidth-8,Math.max(8,r.left)),ty=r.top-tip.offsetHeight-6;if(ty<4)ty=Math.min(innerHeight-tip.offsetHeight-4,r.bottom+6);tip.style.left=tx+'px';tip.style.top=ty+'px';}
function onClick(e){if(!state.free||ours(e.target))return;e.preventDefault();e.stopPropagation();var el=e.target,p=null;
  for(var i=0;i<P.length;i++){if(P[i].el&&(P[i].el===el||P[i].el.contains(el))&&(!p||p.el.contains(P[i].el)))p=P[i];}
  if(p&&p.el!==el)p=null;openCard(el,p,null);tick();}
['pointerdown','mousedown','mouseup'].forEach(function(t){document.addEventListener(t,function(e){if(state.free&&!ours(e.target)){e.preventDefault();e.stopPropagation();}},true);});
document.addEventListener('click',onClick,true);document.addEventListener('mousemove',onMove,true);

/* ---------- bật / tắt ---------- */
function sync(post){t1.setAttribute('aria-pressed',state.pts);t2.setAttribute('aria-pressed',state.free);
  if(!state.pts)hideAll();if(!state.free){hvb.style.display=tip.style.display='none';}
  hint.style.display=state.free?'block':'none';hint.textContent='Dò tự do: rê chuột để xem nhanh · bấm để xem chi tiết · Esc để thoát';
  document.documentElement.style.cursor=state.free?'crosshair':'';
  if(post&&framed)try{parent.postMessage({vtn:'state',pts:state.pts,free:state.free,file:file},'*');}catch(e){}
  resolve();tick();}
function setPts(v){state.pts=!!v;if(!v)closeCard();sync(1);}
function setFree(v){state.free=!!v;sync(1);}
function focus(bid){state.focus=bid||'';if(!bid)return tick();resolve();var p=P.filter(function(x){return x.bid===bid&&x.el;})[0];
  if(p)p.el.scrollIntoView({block:'center',behavior:'smooth'});tick();}
t1.onclick=function(){setPts(!state.pts);};t2.onclick=function(){setFree(!state.free);};
document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(cur)closeCard();else if(state.free)setFree(false);}});
addEventListener('scroll',tick,{passive:true,capture:true});addEventListener('resize',tick);
addEventListener('message',function(e){var d=e.data;if(!d||d.vtn!=='inspect')return;if('pts' in d)state.pts=!!d.pts;if('free' in d)state.free=!!d.free;if(!state.pts)closeCard();sync();if('focus' in d)setTimeout(function(){focus(d.focus);},350);});
function boot(){sync();if(state.focus)setTimeout(function(){focus(state.focus);},500);if(framed)try{parent.postMessage({vtn:'ready',file:file,search:location.search},'*');}catch(e){}}
if(document.readyState==='complete')boot();else addEventListener('load',boot);
})();
