// Each clip: where it plays, and the frames the stage cuts through.
// Frame = [file, second in the edit, wordmark colour, focus point on the picture, wordmark colour on phones if it differs]
var clips = {
  love: {title:'i love you', site:'YouTube', url:'https://www.youtube.com/watch?v=7vM4l4gIO0U', embed:'https://www.youtube-nocookie.com/embed/7vM4l4gIO0U?autoplay=1&rel=0',
    frames:[['love-1',6,'black','50% 40%','white'],['love-2',11,'black','50% 30%'],['love-3',17,'white','50% 30%']]},
  castle: {title:'Infinity Castle', site:'TikTok', url:'https://www.tiktok.com/@1maginated._/video/7562808947216846091', embed:'https://www.tiktok.com/player/v1/7562808947216846091?autoplay=1&rel=0&description=0', square:true,
    frames:[['castle-1',2,'white','50% 70%'],['castle-2',16,'white','50% 62%'],['castle-3',20,'white','50% 38%'],['castle-4',24,'white','50% 25%']]},
  takeover: {title:'Takeover', site:'YouTube', url:'https://www.youtube.com/watch?v=4kyul8QiRbA', embed:'https://www.youtube-nocookie.com/embed/4kyul8QiRbA?autoplay=1&rel=0',
    frames:[['takeover-1',5,'black','50% 35%'],['takeover-2',10,'white','50% 50%'],['takeover-3',15,'white','50% 40%']]},
  dollhouse: {title:'Dollhouse', site:'YouTube', url:'https://www.youtube.com/watch?v=N-NBjtq_9vw', embed:'https://www.youtube-nocookie.com/embed/N-NBjtq_9vw?autoplay=1&rel=0',
    frames:[['dollhouse-1',6,'white','50% 50%'],['dollhouse-2',13,'white','50% 50%'],['dollhouse-3',19,'white','50% 10%']]},
  person: {title:'New Person, Same Old Mistakes', site:'YouTube', url:'https://www.youtube.com/watch?v=hMTKzpqhaSQ', embed:'https://www.youtube-nocookie.com/embed/hMTKzpqhaSQ?autoplay=1&rel=0',
    frames:[['person-1',2,'white','50% 60%'],['person-2',10,'white','50% 20%'],['person-3',29,'white','50% 25%']]},
  uwi: {title:'UWI St. Augustine', site:'Instagram', url:'https://www.instagram.com/reel/DeQnE0EOJdz/', embed:'https://www.instagram.com/reel/DeQnE0EOJdz/embed/', reel:true,
    frames:[['uwi-2',3,'white','50% 60%'],['uwi-1',10,'white','50% 45%']]}
};
var SHOT = 1500; // ms a frame stays up. Keep it above 400 so the stage never flashes.

(function(){
  var $ = function(s){return document.querySelector(s)};
  var deck=$('.deck'), stage=$('.stage'), strip=$('.strip'), head=$('.playhead'), playnow=$('#playnow'), now=$('#nowtitle'), pause=$('#pause');
  var small = matchMedia('(max-width:760px)').matches;
  var btns=[].slice.call(strip.children), shots=[], i=0, timer, playing=false, hovering=false;

  btns.forEach(function(b){ b.style.setProperty('--s', b.dataset.s);
    clips[b.dataset.clip].frames.forEach(function(f){ shots.push({clip:b.dataset.clip, btn:b, src:f[0], at:f[1]/b.dataset.s, ink:small&&f[4]||f[2], pos:f[3]}); });
  });
  function image(s){
    if(!s.img){
      s.img = s===shots[0] ? stage.querySelector('img') : new Image();
      if(s!==shots[0]){ s.img.alt=''; s.img.src='assets/frames/'+s.src+(small?'-s':'')+'.webp'; stage.insertBefore(s.img, stage.querySelector('h1')); }
      s.img.style.objectPosition=s.pos;
    }
    return s.img;
  }
  function x(s){ return s.btn.offsetLeft + s.btn.offsetWidth*s.at; }
  function move(px, ms){ head.style.transition = ms ? 'transform '+ms+'ms linear' : 'none'; head.style.transform='translateX('+px+'px)'; }
  function show(n){
    var s=shots[n], im=image(s);
    if(!im.complete || !im.naturalWidth) return false;   // never cut to an empty screen
    stage.querySelectorAll('img.on').forEach(function(o){o.classList.remove('on')});
    im.classList.add('on'); stage.dataset.ink=s.ink; i=n;
    if(playnow.dataset.clip!==s.clip){ var c=clips[s.clip]; playnow.dataset.clip=s.clip; playnow.href=c.url; now.textContent=c.title; }
    image(shots[(n+1)%shots.length]);
    return true;
  }
  function tick(){
    clearTimeout(timer); if(!playing||hovering) return;
    var n=(i+1)%shots.length;
    if(show(n)){ move(x(shots[n]),0); var nx=shots[(n+1)%shots.length]; void head.offsetWidth; if(nx!==shots[0]) move(x(nx),SHOT); else move(strip.offsetWidth,SHOT); }
    timer=setTimeout(tick,SHOT);
  }
  function run(on){
    playing=on; deck.classList.toggle('run',on); deck.classList.toggle('held',!on);
    clearTimeout(timer);
    if(on){ move(x(shots[i]),0); void head.offsetWidth; move(x(shots[(i+1)%shots.length]),SHOT); timer=setTimeout(tick,SHOT); } else move(x(shots[i]),0);
  }
  function label(){ pause.textContent = wanted?'Pause':'Resume'; }
  image(shots[0]); stage.dataset.ink=shots[0].ink; stage.classList.add('js');
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches, wanted=!still;
  label(); pause.hidden=false;
  pause.onclick=function(){ wanted=!wanted; label(); run(wanted); };
  if(document.readyState==='complete') run(wanted); else addEventListener('load',function(){run(wanted)});
  addEventListener('resize',function(){ if(!playing) move(x(shots[i]),0); });
  new IntersectionObserver(function(e){ if(wanted) run(e[0].isIntersecting && !document.hidden); }).observe(stage);
  document.addEventListener('visibilitychange',function(){ if(wanted) run(!document.hidden); });

  // scrub: move along the strip and the big screen follows
  strip.addEventListener('pointermove',function(e){
    if(e.pointerType==='touch') return;
    hovering=true; clearTimeout(timer); deck.classList.remove('run'); deck.classList.add('held');
    var px=e.clientX-strip.getBoundingClientRect().left, best=0;
    shots.forEach(function(s,n){ if(Math.abs(x(s)-px)<Math.abs(x(shots[best])-px) ) best=n; });
    var b=e.target.closest('button'); if(b && shots[best].btn!==b) best=shots.findIndex(function(s){return s.btn===b});
    move(px,0); if(best!==i) show(best);
  });
  strip.addEventListener('pointerleave',function(){ if(!hovering) return; hovering=false; run(wanted); });
  strip.addEventListener('focusin',function(e){ if(!e.target.matches(':focus-visible')) return; var n=shots.findIndex(function(s){return s.btn===e.target}); run(false); show(n); move(x(shots[n]),0); });
  strip.addEventListener('focusout',function(){ if(!hovering && wanted && !playing) run(true); });

  // the player: nothing loads from YouTube, TikTok or Instagram until someone presses play
  var dlg=$('#cinema'), screen=$('.screen');
  function open(id){
    var c=clips[id], f=document.createElement('iframe');
    f.src=c.embed; f.title=c.title; f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen=true; f.referrerPolicy='strict-origin-when-cross-origin';
    screen.className='screen'+(c.reel?' reel':'')+(c.square?' square':''); screen.replaceChildren(f);
    $('#ctitle').textContent=c.title; $('#cout').href=c.url; $('#cout').textContent='Open on '+c.site;
    run(false); dlg.showModal();
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest('[data-clip]'); if(!t || e.metaKey||e.ctrlKey||e.shiftKey) return;
    e.preventDefault(); open(t.dataset.clip);
  });
  $('#cclose').onclick=function(){dlg.close()};
  dlg.addEventListener('close',function(){ screen.replaceChildren(); if(wanted) run(true); });

  var copy=$('#copy');
  if(navigator.clipboard){ copy.hidden=false; copy.onclick=function(){ navigator.clipboard.writeText('1maginated.business@gmail.com').then(function(){ copy.textContent='Copied'; setTimeout(function(){copy.textContent='Copy email'},2000); }); }; }
  // vw counts the scrollbar, so take it off the full-width type
  function bar(){ document.documentElement.style.setProperty('--bar',(innerWidth-document.documentElement.clientWidth)+'px'); }
  bar(); addEventListener('resize',bar);
})();
