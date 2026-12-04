// 보람상조피플 상담폼 → 구글 앱스스크립트 → 텔레그램
// 봇 토큰은 앱스스크립트에만 있다. 이 파일엔 절대 넣지 않는다(공개 파일).
window.TG = {
  relay: "https://script.google.com/macros/s/AKfycbzPiRuMQ0x3xVLYvB8nBHRTcAF5jetr6bpflzVI4V03divmkIv9EUDODWELyeOcYL7K/exec"
};

// 방문 기록(부정클릭 확인) — 같은 앱스스크립트 주소
window.VISITLOG = "https://script.google.com/macros/s/AKfycbzPiRuMQ0x3xVLYvB8nBHRTcAF5jetr6bpflzVI4V03divmkIv9EUDODWELyeOcYL7K/exec";

// 상담 버튼 클릭 기록 (10-28 대표님 "사람을 더 끌어오게" — 클릭 뒤 측정). IP 없이 페이지·유입만.
// 같은 방문기록 시트에 page = "클릭:<버튼> <경로>" 로 쌓인다. 분석은 scripts/ads/visit_log.py
(function(){
  var u=window.VISITLOG; if(!u || /^\/(bohum|boram22)\//.test(location.pathname)) return;  // 보험·boram22는 처리방침에 없어 제외
  function src(){ try{ return sessionStorage.getItem("src")||""; }catch(e){ return ""; } }
  function log(what){
    var body=JSON.stringify({site:location.host, page:("클릭:"+what+" "+location.pathname).slice(0,120),
      q:("유입="+src()+" "+location.search).slice(0,400), ref:(document.referrer||"").slice(0,300), ad:0, ip:"",
      ua:navigator.userAgent.slice(0,200)});
    try{ if(navigator.sendBeacon && navigator.sendBeacon(u,new Blob([body],{type:"text/plain"}))) return; }catch(e){}
    try{ fetch(u,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:body}); }catch(e){}
  }
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("a,button"); if(!a) return;
    var h=a.getAttribute("href")||"", t=(a.textContent||"").replace(/\s+/g," ").trim().slice(0,20);
    if(/kakao/i.test(h)) log(a.hasAttribute("data-fav")?"카톡(안내창)":"카톡");  // 11-20 즐겨찾기 안내창에서 누른 건 따로
    else if(/^tel:/i.test(h) && !a.hasAttribute("data-cs")) log("전화");
    // 10-30: <button> 기본 type이 submit이라 '냉장가전'·'2구좌'·'더 보기' 탭까지 신청으로 잡히던 것 — 폼 안 버튼만
    else if((a.type==="submit"&&a.form)||/^ap(Send|Next)$|^goApply$/.test(a.id)||/상담 신청|신청하기|번호 남기기/.test(t)) log("신청 "+t);
  },true);
  // 10-30 대표님 "왜 접수 안 했는지" — 폼 제출 시도와 막힌 이유(번호·동의)를 남긴다. 번호 자체는 안 남긴다.
  document.addEventListener("submit",function(e){
    var f=e.target, p=f.elements&&f.elements["phone"], g=f.elements&&f.elements["agree"];
    var d=p?(p.value||"").replace(/[^0-9]/g,""):"";
    var why=!p?"번호칸없음":(d.length<10||d.length>11)?"번호오류("+d.length+"자리)":(g&&!g.checked)?"동의안함":"통과";
    log("제출 "+why);
  },true);
})();

/* 즐겨찾기 안내 (11-20 대표님 "3번 유지") — 같은 브라우저로 광고 타고 3번째 들어올 때부터, 하루 1번만, 작은 띠 한 줄.
 * 아래 상담 바를 가리지 않게 화면 맨 위에 얇게. ×로 닫기·10초 뒤 사라짐. 저장은 이 브라우저 localStorage만. */
(function () {
  try {
    var q = location.search, ref = document.referrer || "";
    var ad = /NaPm=|n_media=|n_query=|n_keyword=/.test(q) || /adcr\.naver|ad\.search\.naver/.test(ref);
    if (!ad || /^\/(bohum|boram22)\//.test(location.pathname)) return;  // 보험 페이지엔 안 띄움(카톡 채널 다름)
    var ls = window.localStorage, n = (parseInt(ls.getItem("fav_adn") || "0", 10) || 0) + 1;
    ls.setItem("fav_adn", String(n));
    var d = new Date(), today = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    if (n < 3 || ls.getItem("fav_day") === today) return;
    ls.setItem("fav_day", today);
    var show = function () {
      var b = document.createElement("div");
      b.setAttribute("role", "status");
      b.style.cssText = "position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:2147483000;width:calc(100% - 24px);max-width:460px;" +
        "box-sizing:border-box;display:flex;align-items:center;gap:8px;background:#fff;color:#333;border:1px solid #e5e5e5;border-radius:999px;" +
        "box-shadow:0 4px 14px rgba(0,0,0,.12);padding:6px 6px 6px 14px;font:13px/1.3 -apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;";
      var m = document.createElement("span");
      m.style.cssText = "flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
      m.textContent = "또 와 주셨네요! 즐겨찾기(★) 해 두시면 바로 와요";
      b.appendChild(m);
      var k = document.createElement("a");
      k.href = "http://pf.kakao.com/_xowzxhX/chat"; k.target = "_blank"; k.rel = "noopener"; k.setAttribute("data-fav", "1");
      k.textContent = "카톡 문의";
      k.style.cssText = "flex:none;background:#fee500;color:#3c1e1e;border-radius:999px;padding:6px 10px;font-weight:700;text-decoration:none;";
      k.onclick = function () { b.remove(); };
      b.appendChild(k);
      var x = document.createElement("button");
      x.type = "button"; x.setAttribute("aria-label", "닫기"); x.textContent = "×";
      x.style.cssText = "flex:none;border:0;background:none;font-size:18px;line-height:1;color:#999;padding:4px 6px;cursor:pointer;font-family:inherit;";
      x.onclick = function () { b.remove(); };
      b.appendChild(x);
      document.body.appendChild(b);
      setTimeout(function () { if (b.parentNode) b.remove(); }, 10000);
    };
    if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
  } catch (e) {}
})();

/* 신규 가입 전용 안내 (12-04 대표님 "기존 고객이 자꾸 전화와") — 상담 번호(010-2165-7015) 전화 버튼을 누르면
 * 바로 걸지 않고 작은 창: [신규 가입 상담 전화] / [이미 가입했어요 → 보람상조 고객센터 1588-7979].
 * 신규를 한 번 고르면 이 탭에서는 다시 안 묻는다. 통합관(/sam/)은 상조사가 여럿이라 고객센터 버튼 없이 안내만. */
(function () {
  var NUM = /^tel:0?1021657015$/;
  var multi = /^\/sam\//.test(location.pathname);
  var canLog = window.VISITLOG && !/^\/(bohum|boram22)\//.test(location.pathname);
  function log(what) {
    if (!canLog) return;
    var body = JSON.stringify({site: location.host, page: ("클릭:" + what + " " + location.pathname).slice(0, 120),
      q: location.search.slice(0, 400), ref: (document.referrer || "").slice(0, 300), ad: 0, ip: "", ua: navigator.userAgent.slice(0, 200)});
    try { if (navigator.sendBeacon && navigator.sendBeacon(window.VISITLOG, new Blob([body], {type: "text/plain"}))) return; } catch (e) {}
  }
  function ok() { try { return sessionStorage.getItem("cs_new") === "1"; } catch (e) { return false; } }
  function sheet(href) {
    var old = document.getElementById("csSheet"); if (old) old.remove();
    var w = document.createElement("div"); w.id = "csSheet";
    w.style.cssText = "position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;";
    var b = document.createElement("div");
    b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-labelledby", "csT");
    b.style.cssText = "width:100%;max-width:480px;box-sizing:border-box;background:#fff;color:#222;border-radius:18px 18px 0 0;" +
      "padding:22px 18px calc(18px + env(safe-area-inset-bottom,0px));font:15px/1.5 -apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;";
    var btn = "display:block;width:100%;box-sizing:border-box;text-align:center;text-decoration:none;border-radius:12px;padding:14px 10px;font-weight:700;font-size:16px;margin-top:10px;";
    b.innerHTML = '<p id="csT" style="margin:0;font-size:18px;font-weight:800">신규 가입 상담 전용 번호예요</p>' +
      '<p style="margin:6px 0 4px;color:#555;font-size:14.5px">' + (multi
        ? "이미 상조에 가입하신 분의 납입·해약·만기 환급·장례 행사 문의는 가입하신 상조회사 고객센터로 연락해 주세요."
        : "이미 보람상조에 가입하신 분의 납입·해약·만기 환급·장례 행사 문의는 보람상조 고객센터로 연락해 주세요.") + '</p>' +
      '<a data-cs="신규" href="' + href + '" style="' + btn + 'background:#2a6df4;color:#fff">신규 가입 상담 전화하기</a>' +
      (multi ? "" : '<a data-cs="고객센터" href="tel:15887979" style="' + btn + 'background:#f1f3f5;color:#222">이미 가입했어요 · 보람상조 고객센터 1588-7979</a>') +
      '<button type="button" data-cs="닫기" style="' + btn + 'background:none;border:0;color:#777;font-weight:500;font-size:14px;cursor:pointer">닫기</button>';
    w.appendChild(b); document.body.appendChild(w);
    w.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("[data-cs]") : null;
      if (e.target === w || (t && t.getAttribute("data-cs") === "닫기")) { log("전화창 닫음"); w.remove(); return; }
      if (!t) return;
      if (t.getAttribute("data-cs") === "신규") { try { sessionStorage.setItem("cs_new", "1"); } catch (x) {} log("전화(신규 확인)"); }
      else log("고객센터 안내");
      setTimeout(function () { w.remove(); }, 300);
    });
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { w.remove(); document.removeEventListener("keydown", k); } });
    var first = b.querySelector("a"); if (first) first.focus();
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href^='tel:']") : null;
    if (!a || a.hasAttribute("data-cs") || !NUM.test(a.getAttribute("href").replace(/[^0-9tel:]/g, "")) || ok()) return;
    e.preventDefault(); e.stopPropagation(); sheet(a.getAttribute("href"));
  }, true);
})();
