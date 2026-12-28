// TikTok views a day, 27 Dec 2025 to 25 Dec 2026, from the TikTok Studio export.
var DAILY=[88567,81714,79374,70437,64940,64036,114609,175625,257870,207077,172688,145905,122453,101921,100040,92877,85607,83682,85770,81021,84263,80710,71601,64488,58771,61247,58652,55115,58728,56748,53123,51498,49518,42389,37855,40161,38325,36514,34642,33904,33685,33742,37061,35016,30050,27099,27647,27891,28125,30271,27902,27547,26943,26330,24387,25301,27582,26186,22508,23061,23072,22512,24108,24904,24805,20525,20324,23023,21374,21220,22080,20415,19321,18760,18549,20952,20707,22578,22513,20801,20120,20022,21308,19744,20553,21265,16930,19292,18808,18983,18023,20204,19430,22434,21399,19631,17939,18764,18518,18051,15997,15992,15387,14602,14521,16269,16537,14795,14607,15225,15961,16005,16871,17124,15821,16218,15929,15345,15012,17013,15513,13729,13744,14440,15956,15994,17696,17374,14801,14432,14654,14208,14145,14859,14090,14427,13516,12835,12887,13132,15254,13930,12451,12045,9022,8079,8962,9562,9016,8386,9195,8964,8635,10209,9791,9867,8423,7884,8514,8757,8784,8687,8468,7747,7360,7813,8803,10914,13594,12107,11637,11715,11155,20730,14999,12633,12950,11901,14142,12930,12260,14236,20546,14984,13155,12085,9884,8959,8527,8352,8547,8689,10459,8374,7456,11201,7618,7351,7146,8008,7289,6961,7915,7519,11268,8013,7602,7515,7476,8329,7329,7503,8883,11325,8951,9358,7706,8307,8005,7464,7322,6681,6582,5960,6049,5910,5843,6686,5878,5831,4730,4276,4390,4607,4524,4459,4021,16596,23111,4392,3911,4001,3905,4254,4376,5204,4672,4445,5770,6426,5441,6359,5845,6308,6515,5619,5499,5325,5427,6794,6401,5092,7158,8737,8701,8916,10597,10357,9789,10690,11636,14364,14028,14873,16799,14721,15417,15639,14702,17631,16795,15358,11865,11412,11268,11376,13261,12885,11897,11349,10592,9961,10759,19211,15935,14344,12807,11196,11692,11738,11034,13294,11737,9836,9204,9526,9311,10089,9398,8557,8495,8679,7888,7789,8285,8631,8388,8012,7745,7773,7998,8418,8728,8674,8479,8989,8249,7671,8372,8169,7775,7396,8095,8560,9012,9627,9824,9627,8706,7790,8410,7808,8341,8844,8538,8364,9331,8201,8943,8333,8858,8351,8977,8544,12222,11421,10519,9551,9338,8755,8859,8479,8191,8361];

// The six edits, in order. f: picture files in assets/f. ratio: the shape of the player.
var EDITS=[
  {f:'love',  name:'i love you', site:'YouTube', embed:'https://www.youtube-nocookie.com/embed/7vM4l4gIO0U?autoplay=1&rel=0'},
  {f:'castle',name:'Infinity Castle', site:'TikTok', embed:'https://www.tiktok.com/player/v1/7562808947216846091?autoplay=1&rel=0&description=0', ratio:1},
  {f:'uwi',   name:'UWI St. Augustine', site:'Instagram', embed:'https://www.instagram.com/reel/DeQnE0EOJdz/embed/', ratio:.85},
  {f:'take',  name:'Takeover', site:'YouTube', embed:'https://www.youtube-nocookie.com/embed/4kyul8QiRbA?autoplay=1&rel=0'},
  {f:'doll',  name:'Dollhouse', site:'YouTube', embed:'https://www.youtube-nocookie.com/embed/N-NBjtq_9vw?autoplay=1&rel=0'},
  {f:'pers',  name:'New Person, Same Old Mistakes', site:'YouTube', embed:'https://www.youtube-nocookie.com/embed/hMTKzpqhaSQ?autoplay=1&rel=0'}
];
var N=EDITS.length;
var $=function(s){return document.querySelector(s)}, all=function(s){return [].slice.call(document.querySelectorAll(s))};
var root=document.documentElement, still=matchMedia('(prefers-reduced-motion:reduce)');
var home=$('#home'), edits=$('#edits'), stage=$('.stage'), tabs=all('.tabs a'), heroPlay=$('#heroplay'), playBtn=$('#play');
function mod(a,n){return ((a%n)+n)%n}
function mix(a,b,t){return a+(b-a)*t}
function smooth(a,b,x){x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
function ease(x){return x<.5?8*x*x*x*x:1-Math.pow(-2*x+2,4)/2}   // slow in, slow out: the curve an editor would pull

/* ---------- where the strip is: pos is the edit in front, and it can sit between two ---------- */
var pos=0, glide=null, current=-1, dirty=true;
function go(to,ms){ dirty=true; if(still.matches||!strip){pos=to;glide=null}else glide={a:pos,b:to,t:performance.now(),ms:ms||900}; mark(to); }
function near(i){ var b=glide?glide.b:Math.round(pos), d=mod(i-b,N); if(d>N/2)d-=N; return b+d; }
function mark(p){
  var i=mod(Math.round(p),N); if(i===current) return; current=i;
  tabs.forEach(function(t,k){ if(k===i)t.setAttribute('aria-current','true'); else t.removeAttribute('aria-current'); });
  playBtn.setAttribute('aria-label','Play '+EDITS[i].name); $('.len').textContent=tabs[i].dataset.len;
}

/* ---------- the player: nothing loads from YouTube, TikTok or Instagram until someone presses play ---------- */
var box=null, under=null, spot={x:0,y:0,w:0,h:0};
function close(focus){ if(!box) return; box.remove(); under.remove(); box=under=null; root.classList.remove('playing'); $('.tabs').style.visibility=''; $('.stage .bar').hidden=false; if(focus) playBtn.focus({preventScroll:true}); }
function open(i){
  close(); var e=EDITS[i], f=document.createElement('iframe');
  f.src=e.embed; f.title=e.name; f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen=true; f.referrerPolicy='strict-origin-when-cross-origin';
  box=document.createElement('div'); box.className='box'; box.appendChild(f);
  under=document.createElement('div'); under.className='under';
  var x=document.createElement('button'); x.type='button'; x.textContent='Close'; x.onclick=function(){close(true)};
  var a=document.createElement('a'); a.href=tabs[i].href; a.target='_blank'; a.rel='noopener'; a.textContent='Open on '+e.site;
  under.append(x,a); stage.append(box,under); $('.stage .bar').hidden=true; root.classList.add('playing');
  fit(e.ratio||16/9); x.focus({preventScroll:true});
}
function fit(r){
  if(!box) return; box.r=r=r||box.r; var vh=innerHeight, w=spot.w, h=w/r, room=r>1.5?spot.h+1:vh-150;
  if(r<=1.5){ h=Math.min(room,r<.8?860:720); w=Math.min(innerWidth-32,h*r); h=r<.8?h:w/r; }
  var top=(spot.h-h)/2, min=80-spot.y; if(r<=1.5) top=Math.max(min,Math.min(top,vh-66-h-spot.y));
  box.style.cssText='width:'+w+'px;height:'+h+'px;top:'+(top+h/2)+'px'; under.style.top=(top+h)+'px';
  $('.tabs').style.visibility=spot.y+top+h+60>$('.tabs').offsetTop?'hidden':'';
}
function watch(p){ // bring an edit to the front of the stage and play it
  var i=mod(p,N); go(p,1000);
  scrollTo({top:edits.offsetTop,behavior:still.matches?'auto':'smooth'}); open(i);
}
tabs.forEach(function(t,i){
  t.addEventListener('click',function(e){ if(e.metaKey||e.ctrlKey||e.shiftKey) return; if(!strip) return; e.preventDefault(); var was=!!box; if(was) open(i); go(near(i)); });
  t.addEventListener('keydown',function(e){ var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0; if(k){ e.preventDefault(); var n=mod(i+k,N); tabs[n].focus(); tabs[n].click(); } });
});
function level(){ if(Math.abs(edits.getBoundingClientRect().top)>30) scrollTo({top:edits.offsetTop,behavior:still.matches?'auto':'smooth'}); }
playBtn.onclick=function(){level();open(current)};
heroPlay.onclick=function(){watch(glide?glide.b:Math.round(pos))};
addEventListener('keydown',function(e){ if(e.key==='Escape') close(true); });

/* ---------- the 3D strip ---------- */
var strip=(function(){
  var cv=$('#gl'), g=cv.getContext&&cv.getContext('2d'); if(!g) return null;
  function sheet(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }

  /* pictures: two frames of each edit, one for the outside of the strip and one for the inside.
     Each is kept at two sizes, so the far cards stay sharp. */
  var small=Math.min(screen.width,screen.height)<700, TW=small?640:1120, TH=TW*9/16, tex=[];
  function card(im,w,h){ var c=sheet(w,h), x=c.getContext('2d'); x.imageSmoothingQuality='high'; x.fillStyle='#141416'; x.fillRect(0,0,w,h); if(im) x.drawImage(im,0,0,w,h); return c; }
  var blank=card(null,TW/2,TH/2);
  EDITS.forEach(function(e,i){ tex[i]=[[blank,blank],[blank,blank]]; [0,1].forEach(function(n){
    var im=new Image(); im.decoding='async';
    im.onload=function(){ tex[i][n]=[card(im,TW,TH),card(im,TW/2,TH/2)]; dirty=true; };
    im.src='assets/f/'+e.f+'-'+(n+1)+(small?'-s':'')+'.webp';
  }); });

  /* clips: three to five silent seconds of each edit, which play on the card in front. The stills are always there first,
     so a clip that can't load, or shouldn't, is simply never seen. Nothing here loads before the page has settled. */
  var clip=[], ready=false, net=navigator.connection||{}, lean=net.saveData||/2g|3g/.test(net.effectiveType||''), FADE=420;
  function settled(){ setTimeout(function(){ready=true},900); }
  if(document.readyState==='complete') settled(); else addEventListener('load',settled);
  function load(i){
    if(clip[i]) return clip[i];
    var v=document.createElement('video'), c=clip[i]={v:v,big:null,half:null,fresh:false,from:0,out:0,off:false};
    v.muted=v.defaultMuted=v.playsInline=v.loop=true; v.setAttribute('muted',''); v.setAttribute('playsinline',''); v.preload='auto';
    v.onerror=function(){c.off=true};
    v.src='assets/c/'+EDITS[i].f+(small?'-s':'')+'.mp4';
    if(v.requestVideoFrameCallback){ var next=function(){c.fresh=true;v.requestVideoFrameCallback(next)}; v.requestVideoFrameCallback(next); }
    else v.ontimeupdate=function(){c.every=true};
    return c;
  }
  function play(c){ if(c.off||c.asked||!c.v.paused) return; c.asked=true; var q=c.v.play(), ok=function(){c.asked=false}; if(q) q.then(ok,function(e){ c.asked=false; if(e.name!=='AbortError') c.off=true; }); else ok(); }
  function roll(t){ // play the front card, rest the others, and copy the newest picture onto the card
    var may=ready&&!lean&&!still.matches&&!box&&!document.hidden, to=mod(glide?glide.b:Math.round(pos),N), at=mod(Math.round(pos),N), i, c;
    if(may){ c=load(to); play(c); if(clip[at]) play(clip[at]);
      if(!glide&&c.big&&progress()<.15) load(mod(to+1,N)); }   // the home page turns by itself: have the next one waiting
    for(i=0;i<N;i++){ c=clip[i]; if(!c) continue;
      var on=may&&(i===to||i===at); if(!on&&!c.v.paused) c.v.pause();
      if(on){ c.out=0; if(c.v.paused||c.v.readyState<2||!(c.fresh||c.every)) continue; c.fresh=false;
        if(!c.big){ c.big=sheet(TW,TH); c.half=sheet(TW/2,TH/2); c.from=t; } }
      else { if(!c.big) continue; if(!c.out) c.out=t;
        if(t-c.out>FADE){ c.big=c.half=null; c.v.currentTime=0; dirty=true; continue; } }   // back to the still, ready to start over
      var x=c.big.getContext('2d'), k=Math.min(1,(t-c.from)/FADE)*(c.out?1-(t-c.out)/FADE:1);
      x.globalAlpha=1; x.drawImage(c.v,0,0,TW,TH); if(k<1){ x.globalAlpha=1-k; x.drawImage(tex[i][0][0],0,0,TW,TH); }
      c.half.getContext('2d').drawImage(c.big,0,0,TW/2,TH/2); dirty=true;
    }
  }
  function front(i){ var c=clip[i]; return c&&c.big&&!c.off&&!lean&&!still.matches?[c.big,c.half]:tex[i][0]; }

  /* geometry. A card is 1 high and 16/9 wide. On the home page the strip winds down a spiral;
     on the edits page the card in front is flat and the others bend towards you. */
  var CW=16/9, STEP=CW+.045, R=2.3, DROP=.235, LEN=Math.hypot(R,DROP), FRONT=10;
  var W=0,H=0,dpr=1,quality=1, L={}, view={}, look={x:0,y:0,tx:0,ty:0}, now=0;
  function measure(){
    W=cv.clientWidth; H=cv.clientHeight; if(!W) return;
    var t=$('.tabs').offsetTop, phone=W<=760, top=phone?72:84, room=Math.max(phone?0:120,t-(phone?56:66)-top);
    var w=Math.min(W*(phone?.86:.58),phone?1e4:room*CW), h=w/CW; 
    spot={w:w,h:h,x:(W-w)/2,y:top+(room-h)*(phone?.45:.5)};
    stage.style.cssText='width:'+w+'px;height:'+h+'px;transform:translate('+spot.x+'px,'+spot.y+'px)';
    if(phone){ var hh=home.offsetHeight, a=$('h1').getBoundingClientRect().bottom-home.getBoundingClientRect().top, b=hh-252, k=Math.min(1,(b-a)/330); L={f:W*1.95*Math.max(.8,k),cx:.66,cy:a+(b-a)*.52}; }
    else { // beside the headline: the strip starts a clear gap after the words, whatever the window's shape
      var pit=$('.pitch'), gap=pit.offsetLeft+pit.offsetWidth+Math.max(48,W*.045), f=Math.min(W*1.16,(H-130)/.38);
      L={f:f,cx:(gap+f*.4)/W,cy:76+(H-76)/2-4}; }
    size(); fit(); dirty=true;
  }
  function size(){ dpr=Math.min(devicePixelRatio||1,2)*quality; var w=Math.round(W*dpr),h=Math.round(H*dpr); if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h} halo.width=Math.ceil(W/8); halo.height=Math.ceil(H/8); dirty=true; }

  var o1=[0,0,0], o2=[0,0,0];
  function spiral(d,v,out){ // d: steps from the front card. v: -.5 at the top of the strip, .5 at the bottom
    var th=(FRONT+d*STEP)/LEN+.02+view.yaw, c=Math.cos(th), s=Math.sin(th), y=1-DROP*(th-view.yaw);
    var tx=-R*s/LEN, ty=-DROP/LEN, tz=R*c/LEN, bx=-tx*ty, by=1-ty*ty, bz=-tz*ty, n=Math.hypot(bx,by,bz); bx/=n;by/=n;bz/=n;
    var nx=ty*bz-tz*by, ny=tz*bx-tx*bz, nz=tx*by-ty*bx, tw=.09*Math.sin(th*1.3+view.t*.55)*view.live, ct=Math.cos(tw), st=Math.sin(tw);
    var x=R*c-(bx*ct+nx*st)*v-.2, yy=y-(by*ct+ny*st)*v-1.25, z=R*s-(bz*ct+nz*st)*v+7.5;
    var y1=yy*view.cp-z*view.sp; out[0]=x*view.cr-y1*view.sr; out[1]=y1*view.cr+x*view.sr; out[2]=yy*view.sp+z*view.cp;
    out.face=Math.abs(nx*x+ny*yy+nz*z)/Math.hypot(x,yy,z); out.th=th-view.yaw; return out;
  }
  var side=[[0,0]], turn=function(h){return .5*(1-Math.exp(-h*1.35))};   // how far the strip has bent, h past the front card
  for(var h_=0;h_<16;h_+=.02){ var l=side[side.length-1]; side.push([l[0]+Math.cos(turn(h_))*.02,l[1]+Math.sin(turn(h_))*.02]); }
  function flat(d,v,out){
    var q=d*STEP, g=q<0?-1:1, h=Math.max(0,Math.abs(q)-CW/2), i=Math.min(side.length-2,h/.02|0), A=side[i], B=side[i+1], u=h/.02-i;
    out[0]=g*(Math.min(Math.abs(q),CW/2)+mix(A[0],B[0],u)); out[1]=-v; out[2]=5.6-mix(A[1],B[1],u); out.face=.79-turn(h)*.5; return out;
  }
  function put(d,v,m,out){ // project one point, part way between the two shapes
    var x=0,y=0,z=0,f=1;
    if(m<1){ spiral(d,v,o1); x=o1[0]*L.f/W*2+(L.cx*2-1)*o1[2]; y=o1[1]*L.f/H*2+(1-2*(L.cy+view.hy)/H)*o1[2]; z=o1[2]; f=o1.face; }
    if(m>0){ flat(d,v,o2); var F=spot.h*5.6, X=o2[0]*F/W*2, Y=o2[1]*F/H*2+(1-2*(spot.y+spot.h/2+view.ey)/H)*o2[2];
      x=mix(x,X,m); y=mix(y,Y,m); z=mix(z,o2[2],m); f=mix(f,o2.face,m); }
z=Math.max(z,.3); out[0]=(x/z+1)/2*W; out[1]=(1-y/z)/2*H; out[2]=z; out[3]=f; return out;
  }
  var items=[], pt=[0,0,0,0], halo=sheet(8,8), hg=halo.getContext('2d'), T=130;
  function lineRun(a,b){ // part of the red line, as a band that gets wider as it comes closer
    var P=[],i; for(i=a-1;i<=b+1;i++){ var d=mix(-6.2,4.7,i/T), th=(FRONT+d*STEP)/LEN; put(d,.6,0,pt); P.push([pt[0],pt[1],L.f/pt[2],smooth(.02,.9,th)*(1-smooth(6.7,7.7,th))]); }
    var z=0; P.forEach(function(p,i){ var A=P[Math.max(0,i-1)],B=P[Math.min(P.length-1,i+1)],dx=B[0]-A[0],dy=B[1]-A[1],n=Math.hypot(dx,dy)||1; p[4]=-dy/n; p[5]=dx/n; z+=L.f/p[2]; });
    return {P:P.slice(1,-1),z:z/P.length-.05};   // one spare point at each end, so two parts meet without a gap
  }
  function band(c,P,w,k){ var i,p,q; c.beginPath(); for(i=0;i<P.length;i++){p=P[i];q=p[2]*w*p[3];c.lineTo((p[0]+p[4]*q)*k,(p[1]+p[5]*q)*k)} for(i=P.length-1;i>=0;i--){p=P[i];q=p[2]*w*p[3];c.lineTo((p[0]-p[4]*q)*k,(p[1]-p[5]*q)*k)} c.closePath(); c.fill(); }
  function glow(P,red){
    // the soft part is drawn at an eighth of the size, which keeps it smooth and cheap
    var k=1/8,i; hg.globalCompositeOperation='source-over'; hg.clearRect(0,0,halo.width,halo.height); hg.globalCompositeOperation='lighter';
    for(i=0;i<14;i++){ var x=i/13; hg.fillStyle='rgba(255,18,44,'+(mix(.034,.12,x*x)*red)+')'; band(hg,P,mix(.46,.02,Math.pow(x,.62)),k); }
    g.setTransform(dpr,0,0,dpr,0,0); g.globalCompositeOperation='lighter'; g.drawImage(halo,0,0,halo.width*8,halo.height*8);
    g.globalCompositeOperation='source-over'; g.globalAlpha=red; g.fillStyle='#ff122c'; band(g,P,.0125,1); g.fillStyle='#ff8a96'; band(g,P,.0065,1); g.globalAlpha=1;
  }
  var ENDS=[0,.0014,.0045,.0098,.0203], RIM=.036; // where the round corners need points, as a share of the card's width
  function outline(run){ // the exact edge of the card, round corners and all
    var S=run.s,k; function at(s,low){ var x=Math.min(s.u,1-s.u)*CW, v=x<RIM?RIM-Math.sqrt(RIM*RIM-(RIM-x)*(RIM-x)):0; if(low)v=1-v; g.lineTo(mix(s.t[0],s.b[0],v),mix(s.t[1],s.b[1],v)); }
    g.beginPath(); for(k=run.a;k<=run.b;k++) at(S[k]); for(k=run.b;k>=run.a;k--) at(S[k],1); g.closePath();
  }
  function paint(run){
    var S=run.s, t=run.front?front(run.e):tex[run.e][1], k, big=0; for(k=run.a;k<=run.b;k++) big=Math.max(big,S[k].b[1]-S[k].t[1]);
    var im=t[big*dpr>TH*.55?0:1], w=im.width, h=im.height;
    g.save(); g.setTransform(dpr,0,0,dpr,0,0); outline(run); g.clip();
    // the picture goes on in upright slices, a touch too big, and the outline trims them
    for(k=run.a;k<run.b;k++){
      var A=S[k],B=S[k+1],u=A.u,u2=B.u; if(!run.front){ var tmp=A;A=B;B=tmp;u=1-A.u;u2=1-B.u; }
      var ux=(B.t[0]+B.b[0]-A.t[0]-A.b[0])/2,uy=(B.t[1]+B.b[1]-A.t[1]-A.b[1])/2,vx=(A.b[0]+B.b[0]-A.t[0]-B.t[0])/2,vy=(A.b[1]+B.b[1]-A.t[1]-B.t[1])/2;
      if(ux<.02) continue; var pad=1+4/vy; vx*=pad; vy*=pad;
      var ox=(A.t[0]+A.b[0]+B.t[0]+B.b[0])/4-(ux+vx)/2, oy=(A.t[1]+A.b[1]+B.t[1]+B.b[1])/4-(uy+vy)/2, sx=u*w, sw=(u2-u)*w, over=sw*3.5/(ux*dpr), have=Math.min(sw+over,w-sx);
      g.setTransform(ux/sw*dpr,uy/sw*dpr,vx/h*dpr,vy/h*dpr,ox*dpr,oy*dpr); g.drawImage(im,sx,0,have,h,0,0,sw+over,h);
    }
    // light and distance: one soft shade over the whole piece, so no seams show
    var a=S[run.a],b=S[run.b], x0=a.t[0]+a.b[0], x1=b.t[0]+b.b[0]-x0; g.setTransform(dpr,0,0,dpr,0,0);
    if(Math.max(a.k,b.k,S[(run.a+run.b)>>1].k)>.012){
      var gr=g.createLinearGradient(x0/2,0,(x0+x1)/2+.01,0);
      for(k=0;k<=6;k++){ var q=S[Math.round(mix(run.a,run.b,k/6))]; gr.addColorStop(Math.min(1,Math.max(0,x1?(q.t[0]+q.b[0]-x0)/x1:0)),'rgba(0,0,0,'+q.k+')'); }
      g.fillStyle=gr; g.fillRect(Math.min(x0,x0+x1)/2-60,-H,Math.abs(x1)/2+120,H*3);
    }
    g.restore();
    // a thin light edge, so a dark edit never melts into the page
    var lit=1-S[(run.a+run.b)>>1].k; g.setTransform(dpr,0,0,dpr,0,0); outline(run); g.lineWidth=1.25; g.strokeStyle='rgba(255,255,255,'+(.36*lit*lit)+')'; g.stroke();
  }
  function draw(p){
    var m0=still.matches?(p>.5?1:0):0, i,k; items=[];
    for(i=Math.ceil(pos-6.6);i<=pos+4.7;i++){
      var d=i-pos, m=still.matches?m0:smooth(0,1,Math.min(1,Math.max(0,p*1.25-.25*Math.min(1,Math.abs(d)/5)))), S=[], e=mod(i,N);
      if(m===1&&Math.abs(d)>2.4) continue; var far=(FRONT+d*STEP)/LEN; if(m<.02&&(far<-.8||far>8.5)) continue;
      put(d-.49,-.5,m,pt); var ha=pt[1]; put(d-.49,.5,m,pt); ha=pt[1]-ha; put(d+.49,-.5,m,pt); var hb=pt[1]; put(d+.49,.5,m,pt); hb=pt[1]-hb;
      var n=m===1&&Math.abs(d)<.001?1:Math.round(Math.max(14,Math.min(48,Math.abs(ha-hb)*.45))), U=ENDS.slice();
      for(k=1;k<n;k++) U.push(mix(ENDS[4],1-ENDS[4],k/n)); for(k=4;k>=0;k--) U.push(1-ENDS[k]);
      for(k=0;k<U.length;k++){
        var u=U[k], s=d+(u-.5)*CW/STEP, th=(FRONT+s*STEP)/LEN, t=put(s,-.5,m,[0,0,0,0]), b=put(s,.5,m,[0,0,0,0]), z=(t[2]+b[2])/2;
        if(m<.02&&(th<.03||th>7.8)) continue;   // the strip fades out before it comes round again
        var al=mix(smooth(.1,1.05,th)*(1-smooth(6.9,7.8,th)),1,m);
        S.push({u:u,t:t,b:b,z:z,k:1-(.72+.28*Math.min(1,t[3]*1.3))*mix(1-.4*smooth(6.8,10.2,z),1,m)*al});
      }
      n=S.length-1;
      // where the strip turns, we start to see its inside: that part is drawn on its own
      for(var a0=0;a0<n;){ var f=S[a0+1].t[0]+S[a0+1].b[0]>=S[a0].t[0]+S[a0].b[0], b0=a0+1; while(b0<n&&(S[b0+1].t[0]+S[b0+1].b[0]>=S[b0].t[0]+S[b0].b[0])===f) b0++;
        z=0; for(k=a0;k<=b0;k++) z+=S[k].z; items.push({s:S,a:a0,b:b0,front:f,z:z/(b0-a0+1),e:e,i:i}); a0=b0; }
    }
    var red=1-smooth(0,.55,p); if(still.matches&&p>.5) red=0;
    if(red>.01){ // the line is cut where the strip turns away, so its far half stays behind the near cards
      var lo=54,hi=97,xl=1e9,xr=-1e9; for(i=44;i<112;i++){ put(mix(-6.2,4.7,i/T),.6,0,pt); if(i<72&&pt[0]<xl){xl=pt[0];lo=i} if(i>84&&pt[0]>xr){xr=pt[0];hi=i} }
      [[0,lo],[lo,hi],[hi,T]].forEach(function(r){ items.push(lineRun(r[0],r[1])); }); }
    items.sort(function(a,b){return b.z-a.z});
    g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,cv.width,cv.height); g.imageSmoothingQuality='high';
    items.forEach(function(o){ if(o.P) glow(o.P,red); else paint(o); });
    // the play button rides on the red line under the front card, clear of the picture
    var hp=1-smooth(.02,.22,p); heroPlay.style.visibility=hp>.02?'visible':'hidden';
    if(hp>.02){ put(0,.6,0,pt); var r=W<=760?52:Math.max(60,Math.min(92,76*L.f/1500)), mv=glide?1-.16*Math.sin(Math.PI*Math.min(1,(now-glide.t)/glide.ms)):1;
      heroPlay.style.setProperty('--r',r+'px'); heroPlay.style.transform='translate('+(pt[0]-r/2)+'px,'+(pt[1]-view.hy-r/2)+'px) scale('+(mv*hp)+')'; }
  }

  /* what is under the pointer */
  function hit(e){
    var b=cv.getBoundingClientRect(), x=e.clientX-b.left, y=e.clientY-b.top;
    for(var n=items.length-1;n>=0;n--){ var o=items[n]; if(o.P) continue;
      for(var k=o.a;k<o.b;k++){ var A=o.s[k],B=o.s[k+1]; if(A.k>.9) continue; var xa=(A.t[0]+A.b[0])/2, xb=(B.t[0]+B.b[0])/2, q=(x-xa)/((xb-xa)||1);
        if(q>=0&&q<=1&&y>mix(A.t[1],B.t[1],q)&&y<mix(A.b[1],B.b[1],q)) return o.i; } }
    return null;
  }
  var drag=null, over=false;
  cv.addEventListener('pointerdown',function(e){ if(e.button) return; drag={x:e.clientX,p:pos,v:0,l:e.clientX,t:e.timeStamp,moved:false}; });
  addEventListener('pointermove',function(e){
    if(e.pointerType!=='touch'){ look.tx=e.clientX/innerWidth*2-1; look.ty=e.clientY/innerHeight*2-1; }
    if(!drag) return; var dx=e.clientX-drag.x; if(!drag.moved&&Math.abs(dx)<7) return;
    if(!drag.moved){ drag.moved=true; try{cv.setPointerCapture(e.pointerId)}catch(x){} close(); }
    glide=null; drag.v=(e.clientX-drag.l)/Math.max(1,e.timeStamp-drag.t); drag.l=e.clientX; drag.t=e.timeStamp; pos=drag.p-dx/(progress()>.5?spot.w*1.02:L.f*.24); mark(pos); dirty=true;
  });
  function drop(e){ if(!drag) return; var d=drag; drag=null; if(d.moved){ go(Math.round(pos-d.v*.45),700); wait=now+5000; } else if(e.type==='pointerup'){
      var i=hit(e); if(box){close(true);return} if(i===null) return; if(progress()<.5) watch(i); else if(i===Math.round(pos)) open(mod(i,N)); else go(i); } }
  addEventListener('pointerup',drop); addEventListener('pointercancel',drop);
  cv.addEventListener('pointermove',function(e){ if(e.pointerType==='touch'||drag) return; var h=hit(e); over=h!==null; cv.style.cursor=over?'pointer':''; });
  cv.addEventListener('pointerleave',function(){over=false});

  function progress(){ return Math.min(1,Math.max(0,scrollY/Math.max(1,edits.offsetTop))); }
  var wait=0, last=0, slow=0, born=0, lastP=-1, onscreen=true;
  function frame(t){
    requestAnimationFrame(frame); now=t; var dt=t-last; last=t; if(!W) return; if(!onscreen){ clip.forEach(function(c){c.v.pause()}); return; }
    var p=progress(), quiet=still.matches;
    if(!born){ born=t; wait=t+(lean?3600:6400); if(!quiet&&p<.1){ pos=-1.6; go(0,1900); } }
    if(glide){ var x=Math.min(1,(t-glide.t)/glide.ms); pos=mix(glide.a,glide.b,ease(x)); if(x===1){pos=glide.b;glide=null} dirty=true; }
    else if(!quiet&&!drag&&p<.15&&t>wait&&!over&&document.activeElement!==heroPlay){ go(Math.round(pos)+1,1500); wait=t+(lean?4300:6000); }
    if(over||p>=.15) wait=Math.max(wait,t+1500);
    roll(t); if(!quiet&&p<1) dirty=true;
    stage.parentNode.classList.toggle('moving',!!glide||!!drag&&drag.moved||p<.985);
    if(!dirty&&p===lastP&&p<1) return; if(!dirty&&p===1&&lastP===1&&cv.getBoundingClientRect().top===view.top) return;
    look.x+=(look.tx-look.x)*.05; look.y+=(look.ty-look.y)*.05;
    view.t=t/1000; view.live=quiet?0:1; view.yaw=quiet?0:Math.sin(t*.00042)*.045+look.x*.07; view.cr=.996; view.sr=.09; var pt_=-.185+(quiet?0:look.y*.035); view.cp=Math.cos(pt_); view.sp=Math.sin(pt_);
    view.top=cv.getBoundingClientRect().top; view.hy=home.getBoundingClientRect().top-view.top; view.ey=edits.getBoundingClientRect().top-view.top;
    dirty=false; lastP=p; draw(p);
    // a slow machine goes back to the stills first, then gets a softer picture, before it gets a jerky one
    if(dt>0&&dt<400){ slow=slow*.95+dt*.05; if(t-born>2500&&slow>26&&(quality>.7||!lean&&clip.length)){ slow=16; if(!lean&&clip.length) lean=dirty=true; else { quality=Math.max(.7,quality*.8); size(); } } }
  }
  new IntersectionObserver(function(e){ onscreen=e[0].isIntersecting; }).observe($('.reel'));
  root.classList.add('on3d');
  new ResizeObserver(measure).observe(document.body); addEventListener('resize',measure); measure();
  if(document.fonts) document.fonts.ready.then(measure);
  requestAnimationFrame(frame);
  return {};
})();
mark(0);
if(!strip) all('.flat a').forEach(function(a,i){ a.target='_blank'; a.rel='noopener'; });

/* ---------- header ---------- */
var links=all('nav a'), parts=links.map(function(a){return $(a.getAttribute('href'))});
function where(){
  root.classList.toggle('past',scrollY>innerHeight*.45); var at=-1;
  parts.forEach(function(s,i){ if(s.getBoundingClientRect().top<innerHeight*.45) at=i; });
  if(innerHeight+scrollY>=document.body.scrollHeight-4) at=links.length-1;
  links.forEach(function(a,i){ if(i===at)a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); });
  if(box&&edits.getBoundingClientRect().bottom<0) close();
}
addEventListener('scroll',where,{passive:true}); where();

/* ---------- a soft red glow along a line, drawn once as a picture ---------- */
// CSS blur isn't safe here: Safari on iPhone repaints only part of it when something moves over it.
// soft is a list of [strength, softness in px]. The strokes add up to the same falloff a blur gives.
function glowLine(cv,w,h,soft,line){
  var k=1/4, g=cv.getContext('2d'), step=3/255, top=0, a;
  cv.width=Math.ceil(w*k); cv.height=Math.ceil(h*k); cv.style.width=cv.width/k+'px'; cv.style.height=cv.height/k+'px';
  function at(r){ return soft.reduce(function(t,s){return t+s[0]*Math.exp(-r*r/(2*s[1]*s[1]))},0); }
  top=Math.min(.8,at(0)); g.setTransform(k,0,0,k,0,0); g.globalCompositeOperation='lighter';
  g.lineCap=g.lineJoin='round'; g.strokeStyle='rgba(0,0,0,'+step+')';
  for(a=step/2;a<top;a+=step){ var lo=0,hi=600,i,r; for(i=0;i<18;i++){ r=(lo+hi)/2; if(at(r)>a) lo=r; else hi=r; } g.lineWidth=Math.max(1,2*lo); g.stroke(line); }
  g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-in'; g.fillStyle='#ff122c'; g.fillRect(0,0,cv.width,cv.height); // colour last, so faint red stays red
}

/* ---------- the views line: move along it to read a day ---------- */
(function(){
  var c=$('#chart'), dot=$('.dot'), read=$('#read'), said=read.textContent, sum=[], s=0;
  DAILY.forEach(function(v){sum.push(s+=v)});
  var cv=c.querySelector('canvas');
  function light(){ // the glow reaches the edges of the screen and no further
    var w=c.clientWidth, h=c.clientHeight, x=c.offsetLeft, t=Math.min(1,h/300), y=Math.ceil(200*t), p=new Path2D(); if(!w) return;
    p.moveTo(x,y+h);
    // every sixth day is enough. Safari draws a long line in pieces of 126 points, and the glow doubled where two pieces met
    sum.forEach(function(v,i){ if(i%6===0||i===sum.length-1) p.lineTo(x+i/(sum.length-1)*w,y+(1-v/s)*h); });
    cv.style.left=-x+'px'; cv.style.top=-y+'px'; glowLine(cv,w+2*x,h+2*y,[[.26,66*t],[.34,17*t]],p);
  }
  new ResizeObserver(light).observe(c);
  new IntersectionObserver(function(e,o){ if(e[0].isIntersecting){c.classList.add('in');o.disconnect()} },{threshold:.35}).observe(c);
  c.addEventListener('pointermove',function(e){ var b=c.getBoundingClientRect(), i=Math.round(Math.min(1,Math.max(0,(e.clientX-b.left)/b.width))*(sum.length-1));
    dot.style.left=i/(sum.length-1)*100+'%'; dot.style.top=(1-sum[i]/s)*100+'%';
    read.textContent=sum[i].toLocaleString('en-US')+' views by '+new Date(Date.UTC(2025,11,27+i)).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}); });
  c.addEventListener('pointerleave',function(){ dot.style.left=dot.style.top=''; read.textContent=said; });
})();

/* ---------- the red line that ends at the brand quote button ---------- */
(function(){
  var w=$('#wire'), sec=$('#hire'), b=$('#brand');
  function run(){
    var S=sec.getBoundingClientRect(), r=b.getBoundingClientRect(), y=r.top-S.top+r.height/2, x=r.left-S.left, d;
    if(S.width>1000) d='M-40 '+(y+196)+'C'+x*.56+' '+(y+196)+' '+x*.4+' '+y+' '+(x+4)+' '+y;
    else { var h=$('#hh').getBoundingClientRect(), t=h.bottom-S.top+26, X=S.width-44; d='M-40 '+t+'C'+X*.7+' '+t+' '+X+' '+(t-10)+' '+X+' '+(t+120)+'L'+X+' '+(y-r.height/2+6); }
    w.innerHTML='<path d="'+d+'"/>';
    glowLine($('#wireglow'),S.width,S.height,[[.1,100],[.12,56],[.25,24],[.5,8]],new Path2D(d));
  }
  new ResizeObserver(run).observe(sec); if(document.fonts) document.fonts.ready.then(run); run();
})();

/* ---------- copy the email ---------- */
if(navigator.clipboard){ var cp=$('#copy'); cp.hidden=false; cp.onclick=function(){ navigator.clipboard.writeText('1maginated.business@gmail.com').then(function(){cp.textContent='Email copied'},function(){cp.textContent='Couldn’t copy, select it above'}); setTimeout(function(){cp.textContent='Copy email'},2500); }; }
