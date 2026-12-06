
(function(){
  const splash=document.getElementById('law-splash');
  const cover=document.getElementById('law-splash-cover');
  const logoBox=document.getElementById('law-logo-box');
  const logo=document.getElementById('law-splash-logo');
  const frame=document.getElementById('law-splash-frame');
  const letters=[...frame.querySelectorAll('b')];
  const border=2;
    const root=document.documentElement;
    root.classList.add('law-intro-active');
  const finish=()=>{splash.remove();root.classList.remove('law-intro-active');};
  splash.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
  splash.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
  const safety=setTimeout(finish,18000);
  const delay=ms=>new Promise(r=>setTimeout(r,ms));
  const paint=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const smooth=t=>t*t*(3-2*t);
  const easeOut=t=>1-Math.pow(1-t,3);
  const easeInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const lerp=(a,b,t)=>a+(b-a)*t;
  function setBox(el,left,top,width,height,opacity=1){
    el.style.left=`${left}px`;
    el.style.top=`${top}px`;
    el.style.width=`${Math.max(0,width)}px`;
    el.style.height=`${height}px`;
    el.style.opacity=opacity;
  }
  function setLetters(progress){
    letters[0].style.opacity=progress>.28?1:0;
    letters[1].style.opacity=progress>.52?1:0;
    letters[2].style.opacity=progress>.76?1:0;
  }
  function rectHole(l,t,w,h){
    const r=l+w,b=t+h;
    return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l}px ${t}px, ${l}px ${b}px, ${r}px ${b}px, ${r}px ${t}px, ${l}px ${t}px, 0 0)`;
  }
  async function animate(duration,draw){
    const start=performance.now();
    return new Promise(resolve=>{
      function step(now){
        const t=Math.min(1,(now-start)/duration);
        draw(t);
        if(t<1) requestAnimationFrame(step); else resolve();
      }
      requestAnimationFrame(step);
    });
  }
  async function start(){
    try{
      if(!logo.complete) await Promise.race([new Promise(r=>{logo.addEventListener('load',r,{once:true});logo.addEventListener('error',r,{once:true});}),delay(2500)]);
      if(logo.decode) await Promise.race([logo.decode().catch(()=>{}),delay(1000)]);
      await paint();
      const viewportW=splash.clientWidth, viewportH=splash.clientHeight;
      const centerX=viewportW/2, centerY=viewportH/2;
      const H=Math.max(48,Math.min(56,innerWidth*0.07));
      const logoBoxW=Math.max(54,Math.min(62,innerWidth*0.085));
      const textW=Math.max(112,Math.min(132,innerWidth*0.20));
      const logoInner=Math.max(28,Math.round(H*0.64));
      const textLeftFinal=(centerX - (logoBoxW+textW)/2) + logoBoxW - border;
      const textLeftCentered=centerX - textW/2;
      const top=centerY - H/2;
      logo.style.width=`${logoInner}px`;
      logo.style.height=`${logoInner}px`;
      frame.querySelector('span').style.fontSize=`${Math.round(H*0.43)}px`;
      // initial state: only logo box centered
      setBox(logoBox,centerX-logoBoxW/2,top,logoBoxW,H,0);
      setBox(frame,centerX+logoBoxW/2-border,top,0,H,0);
      logo.style.transform='translate(-50%,-50%) scale(0.92)';
      await animate(420,t=>{
        const p=easeOut(t);
        logoBox.style.opacity=p;
        logo.style.transform=`translate(-50%,-50%) scale(${lerp(0.92,1,p)})`;
      });
      await delay(160);
      // reveal connected text box while logo box moves left
      await animate(430,t=>{
        const p=easeInOut(t);
        const logoLeft=lerp(centerX-logoBoxW/2, centerX-(logoBoxW+textW)/2, p);
        const textLeft=logoLeft+logoBoxW-border;
        setBox(logoBox,logoLeft,top,logoBoxW,H,1);
        setBox(frame,textLeft,top,textW*p,H,Math.max(.0001,p));
        cover.style.clipPath=rectHole(textLeft,top,textW*p,H);
        setLetters(p);
      });
      await delay(260);
      // snap back: logo box compresses while LAW box centers at same time
      await animate(430,t=>{
        const p=easeInOut(t);
        const currentTextLeft=lerp(textLeftFinal,textLeftCentered,p);
        const currentLogoW=lerp(logoBoxW,border,p);
        const currentLogoLeft=currentTextLeft+border-currentLogoW;
        setBox(frame,currentTextLeft,top,textW,H,1);
        cover.style.clipPath=rectHole(currentTextLeft,top,textW,H);
        setBox(logoBox,currentLogoLeft,top,currentLogoW,H,1);
        // Keep the dark fill entirely to the left of the shared seam.
        logoBox.style.clipPath=`inset(0 ${border}px 0 0)`;
        const squish=1-(p*0.88);
        const pull=lerp(0,10,p);
        logo.style.transform=`translate(calc(-50% + ${pull}px),-50%) scaleX(${Math.max(0.02,squish)})`;
        logo.style.opacity=String(lerp(1,0.18,p));
      });
      logoBox.style.opacity='0';
      setBox(frame,textLeftCentered,top,textW,H,1);
      logo.style.transform='translate(-50%,-50%) scaleX(1)';
      logo.style.opacity='1';
      await paint();
      const left=textLeftCentered, width=textW, height=H;
      cover.style.clipPath=rectHole(left,top,width,height);
      await Promise.all([
        cover.animate([{clipPath:rectHole(left,top,width,height)},{clipPath:rectHole(0,0,viewportW,viewportH)}],{duration:1200,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'}).finished,
        frame.animate([{left:`${left}px`,top:`${top}px`,width:`${width}px`,height:`${height}px`,opacity:1},{left:'0px',top:'0px',width:`${viewportW}px`,height:`${viewportH}px`,opacity:1}],{duration:1200,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'}).finished,
        frame.querySelector('span').animate([{opacity:1},{opacity:0}],{duration:180,delay:80,easing:'linear',fill:'forwards'}).finished
      ]);
      await frame.animate([{opacity:1},{opacity:0}],{duration:90,easing:'linear',fill:'forwards'}).finished;
    }catch(error){console.warn('Portfolio intro:',error);} finally {clearTimeout(safety);finish();}
  }
  if(document.readyState==='complete')start();
  else{let started=false;const run=()=>{if(!started){started=true;start();}};window.addEventListener('load',run,{once:true});setTimeout(run,5000);}
})();
