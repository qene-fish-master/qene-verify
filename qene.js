/*!
 * 青魚驗證系統 Qene Fish CAPTCHA
 * 用法：
 *   1) <script src="qene.js"></script>   （放在 </body> 前）
 *   2) 在想要的位置放  <div data-qene></div>
 * 設定：data-methods / data-theme / data-name / data-callback
 * 題型：grid, odd, order, count, rotate, slider, code, math
 * 注意：純前端驗證，正式環境請搭配伺服器端檢查。
 */
(function(){
  if (window.Qene) return;
  var CATS = {
    "動物":["🐶","🐱","🐭","🐰","🦊","🐻","🐼","🐸","🦁","🐵"],
    "水果":["🍎","🍌","🍇","🍓","🍊","🍉","🍑","🍍","🍒","🥝"],
    "交通工具":["🚗","🚌","🚲","✈️","🚂","🚢","🛵","🚁","🚓","🚜"],
    "食物":["🍔","🍕","🍟","🌮","🍜","🍣","🍩","🍦","🥐","🍙"],
    "樂器":["🎸","🎹","🥁","🎺","🎻","🪕","🎷"],
    "天氣":["☀️","🌧️","❄️","⛈️","🌈","🌪️","🌙"]
  };
  var PAIRS = [["🐶","🐺"],["🍎","🍅"],["🌕","🌝"],["😀","😃"],["🚗","🚙"],["🐱","🐯"],["🍊","🍑"],["⭐","🌟"],["🐻","🐨"],["🍇","🫐"]];
  var UPRIGHT = ["🗼","🌲","🏠","🐧","⛄","🌴","🧍"];
  var ALL = ["grid","odd","order","count","rotate","slider","code","math"];
  var CSS = ':host{display:block;max-width:320px}*{box-sizing:border-box}'
  + '.w{--card:#fff;--ink:#1d2a26;--muted:#66736d;--line:#cdd6d0;--accent:#1f7a5c;--ai:#fff;--head:#1f7a5c;--bad:#b3392f;--tile:#f1f5f2;--sel:#d7efe4;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:var(--ink);font-size:16px;line-height:1.4}'
  + '@media(prefers-color-scheme:dark){.w[data-theme=auto]{--card:#1c2b26;--ink:#e6efe9;--muted:#9bb0a6;--line:#35483f;--accent:#4cc59a;--ai:#0d1a15;--head:#17533e;--bad:#ef7d72;--tile:#24352f;--sel:#2c5a48}}'
  + '.w[data-theme=dark]{--card:#1c2b26;--ink:#e6efe9;--muted:#9bb0a6;--line:#35483f;--accent:#4cc59a;--ai:#0d1a15;--head:#17533e;--bad:#ef7d72;--tile:#24352f;--sel:#2c5a48}'
  + '.box{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:12px 14px;display:flex;align-items:center;gap:12px}'
  + '.box.shake{animation:sh .35s}@keyframes sh{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}'
  + '.check{width:28px;height:28px;border:2px solid var(--line);border-radius:4px;background:var(--card);cursor:pointer;display:grid;place-items:center;flex:none;font-size:18px;color:var(--ai);transition:background .2s,border-color .2s}'
  + '.check:hover{border-color:var(--accent)}'
  + '.check:focus-visible,button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}'
  + '.box.ok .check{background:var(--accent);border-color:var(--accent)}'
  + '.box.busy .check{border-top-color:var(--accent);border-radius:50%;animation:sp .7s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}'
  + '.label{flex:1;font-size:.95rem}'
  + '.badge{font-size:.68rem;color:var(--muted);text-align:center;line-height:1.25}.badge b{display:block;font-size:1.25rem}'
  + '.ov{position:fixed;inset:0;background:rgba(10,20,16,.55);display:none;align-items:center;justify-content:center;padding:20px;z-index:2147483000}.ov.on{display:flex}'
  + '.modal{width:100%;max-width:340px;background:var(--card);border-radius:8px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.35)}'
  + '.mh{background:var(--head);color:#fff;padding:14px 16px}.mh small{display:block;opacity:.85;font-size:.8rem}.mh strong{font-size:1.4rem;word-break:break-all}'
  + '.bd{padding:4px}'
  + '.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}'
  + '.tile{aspect-ratio:1;background:var(--tile);border:0;border-radius:3px;font-size:2.5rem;cursor:pointer;position:relative;display:grid;place-items:center;padding:0;font-family:inherit}'
  + '.tile span{display:block;transition:transform .12s}.tile.sel{background:var(--sel)}.tile.sel span{transform:scale(.72)!important}'
  + '.tile.sel::after{content:"✓";position:absolute;top:5px;left:5px;width:20px;height:20px;border-radius:50%;background:var(--accent);color:var(--ai);font-size:.8rem;display:grid;place-items:center;font-weight:700}'
  + '.ord .tile.sel::after{content:attr(data-n)}'
  + '.field{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;background:var(--tile);padding:10px;border-radius:4px}.field span{font-size:1.9rem;display:inline-block}'
  + '.opts{display:flex;gap:6px;padding-top:8px}.opt{flex:1;padding:10px 0;font:inherit;font-size:1.1rem;background:var(--tile);color:var(--ink);border:2px solid var(--line);border-radius:4px;cursor:pointer}.opt.sel{border-color:var(--accent);background:var(--sel);font-weight:700}'
  + '.rot{display:flex;gap:6px}.rb{flex:1;aspect-ratio:1;background:var(--tile);border:0;border-radius:4px;font-size:2.8rem;cursor:pointer;display:grid;place-items:center;padding:0}.rb span{display:block;transition:transform .25s}'
  + '.sl{position:relative;height:56px;background:var(--tile);border-radius:4px}.slot{position:absolute;top:6px;width:44px;height:44px;border:2px dashed var(--accent);border-radius:6px;background:var(--sel)}'
  + '.pc{position:absolute;top:6px;width:44px;height:44px;line-height:44px;font-size:2rem;text-align:center}'
  + '.rg{width:calc(100% - 8px);margin:10px 4px 4px;accent-color:var(--accent)}'
  + '.cv{width:100%;display:block;background:var(--tile);border-radius:4px}'
  + '.ti{width:100%;margin-top:8px;padding:10px;font:inherit;font-size:1.1rem;border:1px solid var(--line);border-radius:4px;background:var(--card);color:var(--ink);text-align:center;letter-spacing:.15em}.ti:focus{outline:2px solid var(--accent)}'
  + '.mf{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-top:1px solid var(--line);gap:8px}'
  + '.msg{font-size:.8rem;color:var(--bad);flex:1;min-height:1.2em}'
  + '.ic{background:none;border:0;color:var(--muted);font-size:1.3rem;cursor:pointer;padding:6px 8px;border-radius:4px}.ic:hover{color:var(--ink)}'
  + '.go{background:var(--accent);color:var(--ai);border:0;border-radius:4px;padding:9px 20px;font-size:.95rem;font-weight:700;cursor:pointer;font-family:inherit}'
  + '@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}';
  var HTML = '<div class="w"><div class="box"><div class="check" role="checkbox" aria-checked="false" tabindex="0"><span class="tick"></span></div>'
  + '<div class="label">我不是機器人</div><div class="badge"><b>🐟</b>青魚驗證</div></div>'
  + '<div class="ov"><div class="modal" role="dialog" aria-modal="true"><div class="mh"></div><div class="bd"></div>'
  + '<div class="mf"><button class="ic" type="button" title="換一題" aria-label="換一題">↻</button><div class="msg" aria-live="polite"></div>'
  + '<button class="go" type="button">驗證</button></div></div></div></div>';

  var rnd = function(n){ return Math.floor(Math.random()*n); };
  var pick = function(a){ return a[rnd(a.length)]; };
  var shuffle = function(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t;} return a; };
  var el = function(tag,cls){ var e=document.createElement(tag); if(cls) e.className=cls; return e; };
  var head = function(a,b,c){ return '<small>'+a+'</small><strong>'+b+'</strong>'+(c?'<small>'+c+'</small>':''); };
  var flat = function(skip){ var r=[]; Object.keys(CATS).forEach(function(n){ if(n!==skip) r=r.concat(CATS[n]); }); return r; };
  function tile(e,cb){
    var b=el('button','tile'), s=el('span');
    b.type='button'; s.textContent=e; s.style.transform='rotate('+(rnd(21)-10)+'deg)'; b.appendChild(s);
    b.onclick=function(){ var on=!b.classList.contains('sel'); b.classList.toggle('sel',on); b.setAttribute('aria-pressed',on); cb(on,b); };
    return b;
  }
  function draw(cv,text,col){
    var c=cv.getContext('2d'), W=cv.width=280, H=cv.height=84, i;
    c.clearRect(0,0,W,H); c.strokeStyle=col; c.fillStyle=col;
    for(i=0;i<7;i++){ c.globalAlpha=.35; c.beginPath(); c.moveTo(rnd(W),rnd(H)); c.bezierCurveTo(rnd(W),rnd(H),rnd(W),rnd(H),rnd(W),rnd(H)); c.stroke(); }
    for(i=0;i<70;i++){ c.globalAlpha=.3; c.fillRect(rnd(W),rnd(H),2,2); }
    c.globalAlpha=1;
    var step=(W-40)/text.length;
    for(i=0;i<text.length;i++){
      c.save(); c.translate(20+i*step+step/2,H/2+rnd(10)-5); c.rotate((rnd(50)-25)*Math.PI/180);
      c.font='bold '+(30+rnd(14))+'px sans-serif'; c.textBaseline='middle'; c.textAlign='center'; c.fillText(text.charAt(i),0,0); c.restore();
    }
  }

  // ── 題型：每個函式把題目畫進 bd / mh，並回傳「檢查答案」的函式 ──
  var TYPES = {
    grid:function(bd,mh){
      var names=Object.keys(CATS), t=pick(names), hits=3+rnd(3), good=shuffle(CATS[t]).slice(0,hits);
      var tiles=shuffle(good.map(function(e){return{e:e,ok:1};}).concat(shuffle(flat(t)).slice(0,9-hits).map(function(e){return{e:e,ok:0};})));
      var g=el('div','grid'), sel={};
      mh.innerHTML=head('請選出所有包含',t,'的圖片，選完後按「驗證」');
      tiles.forEach(function(x,i){ g.appendChild(tile(x.e,function(on){ if(on) sel[i]=1; else delete sel[i]; })); });
      bd.appendChild(g);
      return function(){ return tiles.every(function(x,i){ return !!x.ok===!!sel[i]; }); };
    },
    odd:function(bd,mh){
      var p=pick(PAIRS), a=rnd(2), main=p[a], other=p[1-a], k=rnd(9), sel=-1, g=el('div','grid'), bs=[];
      mh.innerHTML=head('找出和其他','不一樣','的那一張，選好後按「驗證」');
      for(var i=0;i<9;i++)(function(i){
        var b=tile(i===k?other:main,function(on){ bs.forEach(function(x,j){ if(j!==i) x.classList.remove('sel'); }); sel=on?i:-1; });
        bs.push(b); g.appendChild(b);
      })(i);
      bd.appendChild(g);
      return function(){ return sel===k; };
    },
    order:function(bd,mh){
      var items=shuffle(flat()).slice(0,9), seq=shuffle(items).slice(0,3), got=[], g=el('div','grid ord'), map={};
      mh.innerHTML=head('請依序點選',seq.join(' → '),'，選完後按「驗證」');
      items.forEach(function(e){
        var b=tile(e,function(on){
          var i=got.indexOf(e); if(on) got.push(e); else if(i>-1) got.splice(i,1);
          items.forEach(function(x){ var n=got.indexOf(x); map[x].setAttribute('data-n',n>-1?n+1:''); });
        });
        map[e]=b; g.appendChild(b);
      });
      bd.appendChild(g);
      return function(){ return got.length===3 && got.every(function(e,i){ return e===seq[i]; }); };
    },
    count:function(bd,mh){
      var t=pick(Object.keys(CATS)), e=pick(CATS[t]), n=2+rnd(6), f=el('div','field'), chosen=-1, opts=el('div','opts');
      var all=[]; for(var i=0;i<n;i++) all.push(e);
      all=shuffle(all.concat(shuffle(flat(t)).slice(0,13-n)));
      all.forEach(function(x){ var s=el('span'); s.textContent=x; s.style.transform='rotate('+(rnd(41)-20)+'deg)'; f.appendChild(s); });
      var nums=[n]; while(nums.length<4){ var v=1+rnd(9); if(nums.indexOf(v)<0) nums.push(v); }
      nums=shuffle(nums).sort(function(a,b){return a-b;});
      var bs=nums.map(function(v){
        var b=el('button','opt'); b.type='button'; b.textContent=v;
        b.onclick=function(){ bs.forEach(function(x){ x.classList.remove('sel'); }); b.classList.add('sel'); chosen=v; };
        opts.appendChild(b); return b;
      });
      mh.innerHTML=head('圖中有幾個',e,'？選好後按「驗證」');
      bd.appendChild(f); bd.appendChild(opts);
      return function(){ return chosen===n; };
    },
    rotate:function(bd,mh){
      var imgs=shuffle(UPRIGHT).slice(0,3), ang=imgs.map(function(){return (1+rnd(3))*90;}), row=el('div','rot');
      mh.innerHTML=head('點擊圖片','轉正','，讓三張圖都朝上');
      imgs.forEach(function(e,i){
        var b=el('button','rb'), s=el('span'); b.type='button'; s.textContent=e; b.appendChild(s);
        var ap=function(){ s.style.transform='rotate('+ang[i]+'deg)'; }; ap();
        b.onclick=function(){ ang[i]+=90; ap(); };
        row.appendChild(b);
      });
      bd.appendChild(row);
      return function(){ return ang.every(function(a){ return a%360===0; }); };
    },
    slider:function(bd,mh){
      var tg=30+rnd(56), box=el('div','sl'), slot=el('div','slot'), pc=el('div','pc'), r=el('input','rg');
      r.type='range'; r.min=0; r.max=100; r.value=0; r.setAttribute('aria-label','滑動拼圖');
      pc.textContent='🐟'; slot.style.left='calc((100% - 44px) * '+(tg/100)+')';
      var pos=function(){ pc.style.left='calc((100% - 44px) * '+(r.value/100)+')'; };
      r.oninput=pos; pos();
      mh.innerHTML=head('請拖曳滑桿，把','🐟','移進虛線框，再按「驗證」');
      box.appendChild(slot); box.appendChild(pc); bd.appendChild(box); bd.appendChild(r);
      return function(){ return Math.abs(r.value-tg)<=4; };
    },
    code:function(bd,mh,w){
      var cs='ABCDEFGHJKMNPQRSTUVWXYZ23456789', s='', cv=el('canvas','cv'), inp=el('input','ti');
      for(var i=0;i<5;i++) s+=cs.charAt(rnd(cs.length));
      inp.placeholder='輸入圖中的文字'; inp.autocomplete='off'; inp.setAttribute('aria-label','驗證碼');
      draw(cv,s,getComputedStyle(w).color);
      mh.innerHTML=head('請輸入圖中的','文字','（不分大小寫）');
      bd.appendChild(cv); bd.appendChild(inp);
      return function(){ return inp.value.trim().toUpperCase()===s; };
    },
    math:function(bd,mh,w){
      var a=2+rnd(8), b=2+rnd(8), op=pick(['+','-','x']), cv=el('canvas','cv'), inp=el('input','ti');
      if(op==='-' && a<b){ var t=a; a=b; b=t; }
      var ans=op==='+'?a+b:op==='-'?a-b:a*b;
      inp.placeholder='輸入答案'; inp.inputMode='numeric'; inp.autocomplete='off'; inp.setAttribute('aria-label','算式答案');
      draw(cv,a+op+b+'=?',getComputedStyle(w).color);
      mh.innerHTML=head('請算出圖中算式的','答案','（x 代表乘號）');
      bd.appendChild(cv); bd.appendChild(inp);
      return function(){ return parseInt(inp.value,10)===ans; };
    }
  };

  function mount(host, opts){
    if (host.__qy) return host.__qy;
    opts = opts || {};
    var ds = host.dataset || {};
    var name = opts.name || ds.name || 'qene-token';
    var cbName = opts.callback || ds.callback;
    var root = host.attachShadow({mode:'open'});
    root.innerHTML = '<style>'+CSS+'</style>'+HTML;
    var $ = function(s){ return root.querySelector(s); };
    var w=$('.w'), box=$('.box'), check=$('.check'), ov=$('.ov'), bd=$('.bd'), msg=$('.msg'), mh=$('.mh');
    w.setAttribute('data-theme', opts.theme || ds.theme || 'auto');

    var input = document.createElement('input');
    input.type='hidden'; input.name=name; input.value='';
    host.appendChild(input);

    var st = {verified:false, token:''}, checker, last='';

    function methods(){
      var raw = opts.methods || host.dataset.methods || '';
      var ms = raw.split(',').map(function(s){return s.trim();}).filter(function(m){return TYPES[m];});
      return ms.length ? ms : ALL;
    }
    function newChallenge(){
      var ms=methods(), m=pick(ms), n=0;
      while(ms.length>1 && m===last && n++<20) m=pick(ms);
      last=m; bd.innerHTML=''; msg.textContent='';
      checker=TYPES[m](bd,mh,w);
    }
    function openModal(){
      if (st.verified || box.classList.contains('busy')) return;
      box.classList.add('busy');
      setTimeout(function(){ box.classList.remove('busy'); newChallenge(); ov.classList.add('on'); $('.go').focus(); },450);
    }
    function closeModal(){ ov.classList.remove('on'); }
    function success(){
      closeModal();
      st.verified=true; st.token='qn_'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
      input.value=st.token; box.classList.add('ok'); $('.tick').textContent='✓';
      check.setAttribute('aria-checked','true'); $('.label').textContent='驗證成功';
      host.dispatchEvent(new CustomEvent('qene:success',{bubbles:true,composed:true,detail:{token:st.token}}));
      if (cbName && typeof window[cbName]==='function') window[cbName](st.token);
    }
    function reset(){
      st.verified=false; st.token=''; input.value=''; box.classList.remove('ok');
      $('.tick').textContent=''; check.setAttribute('aria-checked','false'); $('.label').textContent='我不是機器人';
    }
    function verify(){
      if (checker && checker()) return success();
      newChallenge(); msg.textContent='答案不正確，已換新題目，請再試一次。';
    }
    $('.go').onclick=verify;
    $('.ic').onclick=newChallenge;
    bd.addEventListener('keydown',function(e){ if(e.key==='Enter' && e.target.tagName==='INPUT'){ e.preventDefault(); verify(); } });
    ov.addEventListener('click',function(e){ if(e.target===ov) closeModal(); });
    root.addEventListener('keydown',function(e){ if(e.key==='Escape') closeModal(); });
    check.onclick=openModal;
    check.onkeydown=function(e){ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); openModal(); } };

    // 放在 <form> 裡時：未通過驗證就擋下送出，並自動彈出驗證
    var form = host.closest && host.closest('form');
    if (form) form.addEventListener('submit',function(e){
      if (st.verified) return;
      e.preventDefault(); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); openModal();
    });

    host.__qy = {state:st, reset:reset};
    return host.__qy;
  }
  function mountAll(){ var l=document.querySelectorAll('[data-qene]'); for(var i=0;i<l.length;i++) mount(l[i]); }

  window.Qene = {
    mount: mount, mountAll: mountAll,
    isVerified: function(el){ return !!(el.__qy && el.__qy.state.verified); },
    getToken: function(el){ return el.__qy ? el.__qy.state.token : ''; },
    reset: function(el){ if (el.__qy) el.__qy.reset(); }
  };
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',mountAll); else mountAll();
})();
