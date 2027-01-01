import{a as x,b as $}from"./part-BD5NEN2S.js";var A=e=>JSON.stringify(e).replaceAll("<","\\u003c").replaceAll("&","\\u0026"),g=e=>e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),C='<svg aria-hidden="true" viewBox="0 0 32 24" fill="currentColor" shape-rendering="crispEdges"><path d="M1 15h30v2h-2v2H5v-2H1zM4 13V8h4V4h6V0h4v4h6v4h4v5h-3v-3h-3v3h-3v-3h-3v3h-3v-3h-3v3H7v-3H6v3z"/><path fill="#79cec7" d="M1 21h7v2H1zm10 0h12v2H11zm15 0h5v2h-5z"/></svg>',v=e=>'<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+e+'"/></svg>',z=v("M4 12h16m-7-7 7 7-7 7"),U=v("M20 12H4m7-7-7 7 7 7"),O=v("M8 11H6a3 3 0 0 0-3 3v4a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-4a3 3 0 0 0-3-3h-2M12 15V3m-4 4 4-4 4 4"),R=v("M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"),T=v("M5 5h14M5 12h14M5 19h14"),E=v("M5 19 19 5m-11 0h11v11"),H=v("M9 5v14m6-14v14"),S=v("M6 4v16l13-8z"),B=v("m6 6 12 12M6 18 18 6");function M(e,{wall:t=!1,stylesheet:i,script:a,offline:n=!1}={}){let c=g(e.title),s=t?"../":"./";return`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#111831">
<title>${t?"Phasepaint Player":c+" · The last crossing"}</title>
<meta name="description" content="${t?"Open a living painting in Phasepaint Player. Hold a clock or replay a recorded scene.":g(e.description)}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(C.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" ').replace("currentColor","#ffda88"))}">
${i}
</head>
<body${t?' class="wall"':""}>
<div class="page">
<header>
  <a id="brand" href="${n?"#"+e.slides[0].id:s}" aria-label="Phasepaint ${t?"Player":"Present"}, start of the talk">${C}Phasepaint<span>${t?"Player":"Present"}</span></a>
  ${t?'<a id="return" class="link" href="../">Back to the talk</a>':'<button type="button" class="quiet" id="inside" title="Inside this talk">Inside the talk</button>'}
  <div class="tools">
    <button id="pause" aria-label="Pause all motion" title="Pause all motion (space)">${H}${S}<span>Pause all</span></button>
    ${e.engine.data?"":'<button id="share" aria-label="Copy link to this view" title="Copy link to this view">'+O+"<span>Copy link</span></button>"}
    <button id="full" aria-label="Enter fullscreen" title="Enter fullscreen">${R}</button>
    ${t?"":'<button id="chapters" aria-label="Show slides" title="Show slides">'+T+"</button>"}
  </div>
</header>
<main>
  <figure>
    <div class="mat">
      <img id="poster" alt="" hidden />
      ${e.poster?'<noscript><img alt="'+g(e.works[0].alt)+'" width="'+e.works[0].width+'" height="'+e.works[0].height+'" src="'+s+e.poster+'"></noscript>':""}
      <canvas hidden role="img"></canvas>
    </div>
    <figcaption>
      <span id="credit">${g(e.works[0].title)}</span>
      ${t?'<button id="replay">Replay</button><select id="works" aria-label="Choose a painting"></select>':n?"":'<a id="painting" href="painting/">Open painting '+E+"</a>"}
    </figcaption>
  </figure>
  ${t?"":`<section class="story" aria-labelledby="heading">
    <div aria-live="polite" aria-atomic="true">
      <p class="chapter" id="chapter"></p>
      <h1 id="heading" dir="auto">${g(e.slides[0].title)}</h1>
      <p class="body" id="body" dir="auto">${g(e.slides[0].body)}</p>
    </div>
    <div id="actions"></div>
  </section>`}
  <p id="fail" role="alert" hidden>The painting couldn’t open. Check the connection or try a browser with WebAssembly and gzip support. <button id="retry">Try again</button></p>
  <noscript><p>Turn on JavaScript to play the paintings. The slide text is available below.</p>
    ${e.slides.map(o=>'<h2 dir="auto">'+g(o.title)+'</h2><p dir="auto">'+g(o.body)+"</p>").join("")}</noscript>
</main>
${t?"":`<nav aria-label="Slide navigation">
  <button id="prev" title="Previous slide (left arrow)" aria-label="Previous slide">${U}</button>
  <span id="count"></span>
  <div id="route"></div>
  <button id="next" title="Next slide (right arrow)">Next ${z}</button>
</nav>`}
</div>
<output class="toast" id="notice" hidden></output>
<dialog id="panel" aria-labelledby="dialogTitle"><div class="top"><h2 id="dialogTitle"></h2><form method="dialog"><button aria-label="Close">${B}</button></form></div><div id="panelBody"></div></dialog>
<script type="application/json" id="book">${A(e)}<\/script>
${a}
</body></html>`}async function j(e){let t=new TextEncoder,i=[],a=[],n=0,c=0;function s(d,h){let u=new Uint8Array(d),m=new DataView(u.buffer);for(let[p,l,f=2]of h)f===4?m.setUint32(p,l,!0):m.setUint16(p,l,!0);return u}for(let[d,h]of Object.entries(e)){if(!/^[a-zA-Z0-9][a-zA-Z0-9.-]{0,80}$/.test(d))throw Error("Invalid archive filename");let u=t.encode(d),m=h instanceof Uint8Array?h:t.encode(h),p=m,l=0,f=-1;for(let y of m){f^=y;for(let w=0;w<8;w++)f=f>>>1^(f&1?3988292384:0)}try{let y=new Blob([m]).stream().pipeThrough(new CompressionStream("deflate-raw"));p=new Uint8Array(await new Response(y).arrayBuffer()),l=8}catch{}let b=[[4,20],[8,l],[12,33],[14,~f,4],[18,p.length,4],[22,m.length,4],[26,u.length]];i.push(s(30,[[0,67324752,4],...b]),u,p),a.push(s(46,[[0,33639248,4],[4,20],...b.map(([y,w,P])=>[y+2,w,P]),[42,n,4]]),u),n+=30+u.length+p.length,c+=46+u.length}let o=a.length/2,r=s(22,[[0,101010256,4],[8,o],[10,o],[12,c,4],[16,n,4]]);return new Blob([...i,...a,r],{type:"application/zip"})}async function I(e,t,i=!1){let a=await $(e,t),n="";for(let s=0;s<a.length;s+=8192)n+=String.fromCharCode(...a.subarray(s,s+8192));let c={...e,data:btoa(n)};return i||delete c.path,c}async function V(e,t,i,a){let n=async l=>new TextDecoder().decode(await $(l,i)),c=new Set(e.slides.map(l=>l.work)),s=!!a,o=l=>I(l,i,s),[r,d,h,u,m]=await Promise.all([n(e.export.style),n(s?e.export.workshop:e.export.script),n(e.export.license),o(e.engine),Promise.all(e.works.filter(l=>s||c.has(l.id)).map(async l=>({...l,poster:void 0,program:await o(l.program)})))]),p={title:e.title,description:e.description,slides:e.slides,works:m,engine:u,initial:t};if(s){let[l,f,b,y]=await Promise.all([o(e.export.style),o(e.export.license),o(e.export.script),Promise.all(Object.entries(x).map(async([w,P])=>[w,await o(P)]))]);p.templates=a,p.changed=e.changed,p.export={style:l,license:f,script:b,examples:Object.fromEntries(y)}}if(/<\/script/i.test(d)||/<\/style/i.test(r))throw Error("Invalid offline resources");return M(p,{offline:!0,stylesheet:"<style>"+r+"</style>",script:'<script type="module">'+d+`<\/script>
<!--
`+h+`
-->`})}async function L(e,t){let i={};async function a(r,d=r.path.split("/").pop()){i[d]=await $(r,t);let h={...r,path:d};return delete h.data,h}let n=new Set(e.slides.map(r=>r.work)),[c,s]=await Promise.all([a(e.engine),Promise.all(e.works.filter(r=>n.has(r.id)).map(async r=>({...r,poster:void 0,program:await a(r.program)}))),a(e.export.style,"stage.css"),a(e.export.script,"play.js"),a(e.export.license)]),o={title:e.title,description:e.description,slides:e.slides,works:s,engine:c};return i["index.html"]=M(o,{offline:!0,stylesheet:'<link rel="stylesheet" href="stage.css">',script:'<script type="module" src="play.js"><\/script>'}),j(Object.fromEntries(Object.keys(i).sort().map(r=>[r,i[r]])))}async function W(e,t,i,a=!1,n){let c=a?await L(e,document.baseURI):new Blob([await V(e,t?{id:t,saved:i}:void 0,document.baseURI,n)],{type:"text/html;charset=utf-8"});N(c,a?"Phasepaint-site.zip":n?"Phasepaint-editor.html":"Phasepaint.html")}function N(e,t){let i=document.createElement("a");i.href=URL.createObjectURL(e),i.download=t,i.click(),setTimeout(()=>URL.revokeObjectURL(i.href),3e4)}export{V as a,L as b,W as c,N as d};
