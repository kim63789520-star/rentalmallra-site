/* 시안 5종 공통 동작 — 상품 창·상담 창. 신청은 어디로도 보내지 않는다 */
(function(){
var P=window.BR_P,by={};P.forEach(function(p){by[p.i]=p;p.n="["+p.b+"] "+p.t;p.q=(p.b+p.t+p.m+p.k+p.c).toLowerCase().replace(/\s/g,"");});
var $=function(s,r){return (r||document).querySelector(s);},WON={1:"29,900",2:"59,800",3:"89,700"},TOT={1:"598만원",2:"1,196만원",3:"1,794만원"};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function img(p,lazy){return '<span class="pz"><img src="../img/'+p.s+'" alt="" '+(lazy===false?"":'loading="lazy" ')+'width="600" height="600" style="transform:scale('+(p.z[0]>1?Math.max(1,p.z[0]*.92).toFixed(2):1)+') translate('+p.z[1]+'%,'+p.z[2]+'%)"></span>';}
function cut(p,lazy){return p.x?'<img class="cut" src="../boramdemo/cut/'+p.i+'.webp" alt="" '+(lazy===false?"":'loading="lazy" ')+'width="'+p.x[0]+'" height="'+p.x[1]+'">':'<img class="frame" src="../img/'+p.s+'" alt="" loading="lazy" width="600" height="600">';}
var X='<button type="button" class="x" data-x aria-label="닫기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button>';
var dp=document.createElement("dialog"),dc=document.createElement("dialog");dp.id="dlgP";dc.id="dlgC";dp.setAttribute("aria-label","상품 자세히");dc.setAttribute("aria-label","상담 신청");
dc.innerHTML=X+'<div class="in"><h2>상담 신청</h2><p>이름과 번호만 남겨 주시면 맞는 가전과 조건을 안내해 드립니다.</p>'+$("#fmT").innerHTML+'</div>';
document.body.append(dp,dc);
// 창이 몇 개 열려도 뒤로 가기 칸은 하나만. 창을 다 닫으면 그 칸도 한 번만 지운다
var bk=false;function show(d){if(!d.open){d.showModal();d.scrollTop=0;bk=false;try{if(!(history.state&&history.state.d))history.pushState({d:1},"");}catch(e){}}}
function shut(d){if(d.open)d.close();}
[dp,dc].forEach(function(d){d.addEventListener("click",function(e){if(e.target===d||e.target.closest("[data-x]"))shut(d);});
 d.addEventListener("close",function(){if(!bk&&history.state&&history.state.d&&!dp.open&&!dc.open){bk=true;history.back();}});});
addEventListener("popstate",function(){bk=false;shut(dc);shut(dp);});
var tt;function toast(t){var el=$(".toast");if(!el){el=document.createElement("div");el.className="toast";el.setAttribute("role","status");}
 ($("dialog[open]")||document.body).append(el);el.textContent=t;setTimeout(function(){el.classList.add("on");},10);clearTimeout(tt);tt=setTimeout(function(){el.classList.remove("on");},3200);}
function open(id){var p=by[id];if(!p)return;
 dp.innerHTML=X+'<div class="pd">'+img(p,false)+'<div><h2>'+esc(p.n)+'</h2><p class="mo">'+esc(p.m)+'</p><p class="won"><small>월</small> '+WON[p.g]+'<small>원</small></p>'
 +'<dl><div><dt>구좌</dt><dd>'+p.g+'구좌</dd></div><div><dt>납입</dt><dd>200회, 매달 같은 금액</dd></div><div><dt>200회 합계</dt><dd>'+TOT[p.g]+'</dd></div><div><dt>가전</dt><dd>60개월 렌탈</dd></div></dl>'
 +'<p class="cond">월 납입금에 렌탈료가 들어 있습니다. 만기 200회를 모두 내고, 행사·부가서비스를 쓰지 않았고, 만기 다음 달 이후 해약을 신청하면 납입금을 100% 돌려받습니다. 세 조건을 모두 지켜야 합니다.</p>'
 +'<div class="acts"><button type="button" class="b1" data-consult="'+esc(p.n)+'">이 가전 상담 신청</button><button type="button" class="b2" data-call>전화하기</button></div></div>'
 +'<div class="dt"><button type="button" data-detail="'+p.i+'">상세 사진 보기</button></div></div>';show(dp);}
function consult(what){var w=$(".want",dc);w.hidden=!what;w.textContent=what||"";$("[name=product]",dc).value=what||"";$(".msg",dc).textContent="";show(dc);}
document.addEventListener("click",function(e){var t=e.target.closest("[data-open],[data-consult],[data-call],[data-kakao],[data-doc],[data-detail]");if(!t)return;var d=t.dataset;
 if("open" in d)open(d.open);
 else if("consult" in d)consult(d.consult);
 else if("call" in d)toast("시안이라 전화는 연결되지 않습니다");
 else if("kakao" in d)toast("시안이라 카톡은 연결되지 않습니다");
 else if("doc" in d)toast("시안이라 문서는 아직 연결하지 않았습니다");
 else fetch("../boramdemo/detail.json").then(function(r){return r.json();}).then(function(j){t.parentNode.innerHTML=j[d.detail].map(function(f){return '<img loading="lazy" src="../img/detail/'+f+'" alt="상세 사진">';}).join("");}).catch(function(){toast("상세 사진을 불러오지 못했습니다. 다시 눌러 주세요");});});
document.addEventListener("submit",function(e){var f=e.target;if(!f.matches(".fm"))return;e.preventDefault();var m=$(".msg",f),n=f.elements.name,h=f.elements.phone,d=h.value.replace(/\D/g,"");
 function er(t,el){m.className="msg er";m.textContent=t;el.focus();}
 if(n.value.trim().length<2)return er("이름을 두 글자 이상 적어 주세요.",n);
 if(d.length<10||d.length>11)return er("휴대폰 번호를 확인해 주세요.",h);
 if(!f.elements.agree.checked)return er("개인정보 수집·이용에 동의해 주세요.",f.elements.agree);
 m.className="msg";m.textContent="시안이라 전송되지 않았습니다. 실제 화면에서는 여기서 접수됩니다.";});
// 품목 차례와 대표 사진. 단종돼 없으면 그 품목의 첫 상품을 쓴다
var KO=["냉장고","세탁기+건조기","TV","에어컨","김치냉장고","안마의자","로봇청소기","의류관리기","세탁기","건조기","무선청소기","정수기","식기세척기","인덕션","음식물처리기","공기청정기","침대","소파","식탁","의료침대","빔프로젝터","커피머신","밥솥","냉난방기","제습기","욕실 환풍기","뷰티기기","전기자전거","반려동물"],
 REP={"냉장고":"109904","TV":"uPTVZ01357_01_0001","세탁기":"148240","건조기":"107119","세탁기+건조기":"148180","김치냉장고":"130818","로봇청소기":"144306","에어컨":"149731","안마의자":"115034","의류관리기":"139432","무선청소기":"uPVAZ00091_01_0001","식기세척기":"127504","정수기":"148942"};
P.forEach(function(p){if(KO.indexOf(p.k)<0)KO.push(p.k);});KO=KO.filter(function(k){return P.some(function(p){return p.k===k;});});
function rep(k){return by[REP[k]]&&by[REP[k]].k===k?by[REP[k]]:P.filter(function(p){return p.k===k;})[0];}
// 여러 품목이 섞인 목록은 품목을 돌아가며 한 개씩, 대표 상품이 먼저
function mix(l,ks){var o={},r=[],n=0;l.forEach(function(p){(o[p.k]=o[p.k]||[])[p===rep(p.k)?"unshift":"push"](p);});ks=ks||KO;for(;r.length<l.length&&n<l.length;n++)ks.forEach(function(k){if(o[k]&&o[k][n])r.push(o[k][n]);});return r;}
window.BR={KO:KO,rep:rep,mix:mix,P:P,by:by,$:$,esc:esc,img:img,cut:cut,open:open,consult:consult,toast:toast,WON:WON,TOT:TOT,
 kinds:function(l){var o={};(l||P).forEach(function(p){o[p.k]=(o[p.k]||0)+1;});return o;}};
})();
