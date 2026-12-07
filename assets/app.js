(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger,SplitText);

/* hero QR: modules assemble */
(function(){
  const m=window.SITE_QR,n=m.length,s=10,NS='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 ${n*s} ${n*s}`);
  const fin=(r,c)=>(r<7&&c<7)||(r<7&&c>=n-7)||(r>=n-7&&c<7);
  const rects=[];
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){ if(!m[r][c])continue;
    const e=document.createElementNS(NS,'rect');e.setAttribute('x',c*s+.6);e.setAttribute('y',r*s+.6);e.setAttribute('width',s-1.2);e.setAttribute('height',s-1.2);
    e.setAttribute('fill',fin(r,c)?'#F5B800':'#6AC3E9');e.setAttribute('fill-opacity',fin(r,c)?'1':(((r*7+c*13)%5===0)?'.9':'.38'));
    svg.appendChild(e);rects.push(e);}
  $('#heroQr').appendChild(svg);
  if(!reduce){
    gsap.from(rects,{x:()=>gsap.utils.random(-900,900),y:()=>gsap.utils.random(-700,700),rotate:()=>gsap.utils.random(-180,180),scale:0,opacity:0,transformOrigin:'50% 50%',duration:2.2,ease:'back.out(1.4)',stagger:{amount:1.4,from:'random'},delay:.2});
    gsap.to('#heroQr',{yPercent:-12,rotate:6,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.5}});
  }
})();

/* hero title */
if(!reduce){
  const sp=SplitText.create('h1 .l1, h1 .l2',{type:'chars',charsClass:'ch'});
  gsap.set('h1',{overflow:'hidden'});
  gsap.from(sp.chars,{yPercent:110,rotate:6,duration:1,ease:'power4.out',stagger:.035,delay:.15});
  gsap.from(['.kicker','.hero-sub','.hero-foot'],{opacity:0,y:24,duration:.9,ease:'power3.out',stagger:.15,delay:.7});
  // keep h1 visible after reveal (overflow hidden clips descenders)
  gsap.delayedCall(2,()=>gsap.set('h1',{overflow:'visible'}));
  gsap.to('.hero-copy',{y:-60,opacity:.2,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom 20%',scrub:.5}});
}

/* manifesto: guided reading, pinned */
(function(){
  const el=$('#manifestoText');
  if(reduce){return}
  const sp=SplitText.create(el,{type:'words',wordsClass:'word'});
  const tl=gsap.timeline({defaults:{ease:'none'}});
  tl.to(sp.words,{opacity:1,stagger:.1,duration:.3});
  ScrollTrigger.create({trigger:'#manifesto',start:'top top',end:'+=110%',pin:true,scrub:.5,animation:tl});
})();

/* cards reveal */
if(!reduce){
  $$('.card').forEach(c=>{
    const tl=gsap.timeline({scrollTrigger:{trigger:c,start:'top 90%',once:true},defaults:{ease:'power3.out',duration:1}});
    tl.from(c,{opacity:0,y:70,rotateY:-14,transformOrigin:'0% 50%',clearProps:'transform,opacity'},0)
      .from(c.querySelector('.num'),{scale:0,transformOrigin:'0 100%',ease:'back.out(2)',duration:.8},0.15)
      .from(c.querySelector('h3'),{x:-30,opacity:0},0.25);
  });
  gsap.from('.stories-head > *',{opacity:0,y:40,duration:1,stagger:.15,scrollTrigger:{trigger:'.stories-head',start:'top 85%'}});
  gsap.from('.listen-in > *',{opacity:0,y:50,duration:1,stagger:.18,scrollTrigger:{trigger:'.listen',start:'top 70%'}});
  gsap.from('.foot-in > *',{opacity:0,y:50,duration:1,stagger:.18,scrollTrigger:{trigger:'footer',start:'top 75%'}});
}

/* audio player */
(function(){
  const a=$('#audio'),b=$('#pbtn'),w=$('#wave'),P=$('#player'),N=56;
  const hs=[.3,.5,.8,.4,.9,.6,.35,.7,1,.55,.45,.85,.3,.65,.95,.5,.4,.75,.6,.9,.35,.8,.5,.7,.4,1,.6,.3,.85,.55];
  for(let i=0;i<N;i++){const e=document.createElement('i');e.style.setProperty('--h',(18+hs[(i*7)%hs.length]*82)+'%');e.style.setProperty('--d',(i%9)*.09+'s');w.appendChild(e)}
  const bars=[...w.children],f=t=>{t=Math.max(0,t||0);return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')};
  b.onclick=()=>a.paused?a.play():a.pause();
  a.onplay=()=>{P.classList.add('playing');b.setAttribute('aria-label','Pause audio')};
  a.onpause=a.onended=()=>{P.classList.remove('playing');b.setAttribute('aria-label','Play audio')};
  a.onloadedmetadata=()=>{$('#tdur').textContent=f(Math.round(a.duration))};
  a.ontimeupdate=()=>{const p=a.currentTime/(a.duration||1);bars.forEach((e,i)=>e.classList.toggle('on',i/N<p));$('#tcur').textContent=f(a.currentTime);w.setAttribute('aria-valuenow',Math.round(p*100))};
  w.onclick=e=>{const r=w.getBoundingClientRect();a.currentTime=((e.clientX-r.left)/r.width)*(a.duration||0)};
  w.onkeydown=e=>{if(e.key==='ArrowRight')a.currentTime+=2;if(e.key==='ArrowLeft')a.currentTime-=2;if(e.key===' '||e.key==='Enter'){e.preventDefault();b.click()}};
})();

/* lightbox (projector mode) */
(function(){
  const lb=$('#lb'),S=window.STORIES;let cur=0,last=null;
  const show=i=>{cur=(i+S.length)%S.length;const s=S[cur];
    $('#lbImg').src=`assets/qr/qr${s.n}.svg`;$('#lbImg').alt='QR code: The first '+s.title;
    $('#lbK').textContent='The first';$('#lbT').textContent=s.title;$('#lbA').href=s.url;$('#lbC').textContent=`${s.n} / ${S.length}`;
    if(!reduce&&!lb.hidden){gsap.fromTo('.lb-qr',{scale:.94,opacity:.2},{scale:1,opacity:1,duration:.5,ease:'power3.out'});gsap.fromTo('.lb-t > *',{y:26,opacity:0},{y:0,opacity:1,duration:.55,stagger:.07,ease:'power3.out'})}};
  const open=i=>{last=document.activeElement;show(i);lb.hidden=false;lb.classList.add('open');if(!reduce){gsap.fromTo(lb,{opacity:0},{opacity:1,duration:.35});gsap.fromTo('.lb-qr',{scale:.88,y:40},{scale:1,y:0,duration:.8,ease:'back.out(1.5)'});gsap.fromTo('.lb-t > *',{y:30,opacity:0},{y:0,opacity:1,duration:.6,stagger:.08,ease:'power3.out',delay:.1})}document.body.style.overflow='hidden';$('#lbX').focus()};
  const close=()=>{lb.classList.remove('open');lb.hidden=true;document.body.style.overflow='';last&&last.focus()};
  $$('[data-open]').forEach(b=>b.onclick=()=>open(+b.dataset.open));
  $('#lbX').onclick=close;$('#lbPrev').onclick=()=>show(cur-1);$('#lbNext').onclick=()=>show(cur+1);
  document.addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)});
})();
})();
