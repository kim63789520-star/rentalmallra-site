// 상품만 보는 페이지 — 원본 사이트 index.html의 PRODUCTS를 그대로 읽는다 (매일 자동 업데이트와 같이 바뀜)
(function(){
  var C=window.LIST_CFG, grid=document.getElementById("grid"), cnt=document.getElementById("cnt");
  var catBox=document.getElementById("cats"), gjBox=document.getElementById("gjs"), q=document.getElementById("q");
  var ALL=[], st={cat:"전체",gj:"전체",q:""};
  function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function won(n){return Number(n||0).toLocaleString("ko-KR")+"원";}
  function price(p){
    if(C.kind==="the") return '월 납입금<b>'+won(p.p2)+'</b>'+(p.same?'':'<i>1-60회 '+won(p.p1)+'</i>');
    if(C.kind==="sono") return '월 납입금<b>'+won(p.p2||p.monthly)+'</b><i>180개월 납입 + 20개월 거치</i>';
    return '월 납입금<b>'+won(p.monthly)+'</b>';
  }
  function card(p){
    var img=p.thumb?'<img loading="lazy" src="'+esc(C.base+p.thumb)+'" alt="'+esc(p.full)+'">':'';
    return '<a class="pc" href="'+esc(C.view+encodeURIComponent(p.id))+'"><div class="im">'+img+'</div><div class="bd">'
      +'<span class="gj">'+esc(p.gooja)+'</span><div class="br">'+esc(p.brand||"")+'</div>'
      +'<div class="nm">'+esc(p.title)+'</div><div class="md">'+esc(p.model||"")+'</div>'+(p.plan?'<div class="pl">'+esc(p.plan)+'</div>':'')
      +'<div class="pr">'+price(p)+'</div></div></a>';
  }
  function chips(box,list,key){
    box.innerHTML=list.map(function(v){return '<button type="button" class="chip'+(st[key]===v?' on':'')+'" data-v="'+esc(v)+'">'+esc(v)+'</button>';}).join("");
    box.onclick=function(e){var b=e.target.closest(".chip"); if(!b) return; st[key]=b.getAttribute("data-v"); chips(box,list,key); paint();};
  }
  function prices(gjs){  // 구좌마다 월 얼마인지 (상품 자료의 금액 그대로)
    var box=document.getElementById("gjp"); if(!box) return;
    box.innerHTML=gjs.map(function(g){
      var seen={}, rows=ALL.filter(function(p){var k=p.plan+"|"+p.monthly; if(p.gooja!==g||seen[k]) return false; seen[k]=1; return true;});
      rows.sort(function(a,b){return a.monthly-b.monthly;});
      return '<div class="gp"><span class="gj">'+esc(g)+'</span>'+rows.map(function(p){
        return '<p><b>월 '+won(p.monthly)+'</b><i>'+esc(p.plan||"")+'</i></p>';}).join("")+'</div>';}).join("");
  }
  function paint(){
    var k=st.q.trim().toLowerCase().replace(/\s+/g,"");
    var r=ALL.filter(function(p){
      if(st.cat!=="전체"&&p.cat!==st.cat) return false;
      if(st.gj!=="전체"&&p.gooja!==st.gj) return false;
      if(k&&(String(p.full)+" "+(p.model||"")+" "+(p.brand||"")).toLowerCase().replace(/\s+/g,"").indexOf(k)<0) return false;
      return true;});
    grid.innerHTML=r.length?r.map(card).join(""):'<p class="empty">검색 결과가 없습니다.</p>';
    cnt.textContent="총 "+r.length+"종";
  }
  fetch(C.src,{cache:"no-cache"}).then(function(r){return r.text();}).then(function(s){
    var m=s.match(/const PRODUCTS\s*=\s*(\[[\s\S]*?\]);\s*\n/); ALL=JSON.parse(m[1]);
    // 구좌 이름표(C.gj)가 있으면 상품 이름 대신 「N구좌」로 나눈다. 표에 없는 새 상품은 짐작하지 않고 상품 이름 그대로 둔다
    if(C.gj) ALL.forEach(function(p){if(C.gj[p.gooja]){p.plan=p.gooja; p.gooja=C.gj[p.gooja];}});
    var cm=s.match(/const CATS\s*=\s*(\[[\s\S]*?\]);/), cats=cm?JSON.parse(cm[1]):["전체"];
    cats=cats.filter(function(c){return c==="전체"||ALL.some(function(p){return p.cat===c;});});
    var gjs=["전체"]; ALL.forEach(function(p){if(gjs.indexOf(p.gooja)<0) gjs.push(p.gooja);});
    gjs=["전체"].concat(gjs.slice(1).sort(function(a,b){return a.localeCompare(b,"ko",{numeric:true});}));
    chips(catBox,cats,"cat"); chips(gjBox,gjs,"gj"); if(C.gj) prices(gjs.slice(1)); paint();
  }).catch(function(){grid.innerHTML='<p class="empty">상품을 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.</p>';});
  q.addEventListener("input",function(){st.q=q.value; paint();});
})();
