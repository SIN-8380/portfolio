(() => {
  const stage = document.getElementById('heroWord');
  if (!stage) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.getElementById('hero');
  const root = document.documentElement;
  const letters = [...'WALTER'].map(char => {
    const el = document.createElement('span'); el.className = 'hero-letter'; el.textContent = char; return el;
  });
  const caret = document.createElement('span'); caret.className = 'hero-caret';
  const step = .92;
  let generation = 0, timer = 0, visible = true, running = false;
  const animations = new Set();
  const enabled = () => !reduced.matches && visible && !document.hidden && !root.classList.contains('law-intro-active');
  const offset = (i,n) => (i-(n-1)/2)*step;
  const transform = (x,y=0) => `translate(calc(-50% + ${x}em), ${y}em)`;
  function layout(order, typing=false) {
    letters.forEach(el => el.classList.toggle('is-shown',order.includes(el)));
    order.forEach((el,i) => el.style.transform=transform(offset(i,order.length)));
    stage.classList.toggle('is-typing',typing);
    caret.style.transform=`translateX(${order.length*step/2+.02}em)`;
  }
  function staticTitle(){stage.classList.remove('is-ready','is-typing'); stage.textContent='L A W';}
  function stop(){generation++;running=false;clearTimeout(timer);animations.forEach(a=>a.cancel());animations.clear();staticTitle();}
  async function run(){
    if(running||!enabled())return;
    running=true; const id=++generation;
    const valid=()=>id===generation&&enabled();
    const wait=ms=>new Promise(resolve=>{timer=setTimeout(resolve,ms)});
    const pause=async ms=>{await wait(ms);return valid()};
    stage.replaceChildren(...letters,caret);stage.classList.add('is-ready');
    while(valid()){
      letters.forEach(el=>el.classList.remove('is-highlight'));
      layout([],true);
      for(let i=1;i<=6;i++){if(!await pause(145))return;layout(letters.slice(0,i),true);}
      stage.classList.remove('is-typing');if(!await pause(650))return;
      letters.slice(0,3).forEach(el=>el.classList.add('is-highlight'));
      if(!await pause(500))return;
      for(let i=5;i>=3;i--){layout(letters.slice(0,i),true);if(!await pause(100))return;}
      stage.classList.remove('is-typing');if(!await pause(180))return;
      const before=letters.slice(0,3), after=[letters[2],letters[1],letters[0]];
      const flights=[0,2].map(i=>{
        const el=before[i],x=offset(i,3),end=-x,y=i===0?-.36:.36;
        const a=el.animate([{transform:transform(x)},{transform:transform(0,y),offset:.5},{transform:transform(end)}],{duration:650,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'});animations.add(a);return a;
      });
      await Promise.allSettled(flights.map(a=>a.finished));if(!valid())return;
      layout(after);flights.forEach(a=>{a.cancel();animations.delete(a)});
      if(!await pause(1800))return;
      for(let i=2;i>=0;i--){layout(after.slice(0,i),true);if(!await pause(190))return;}
      if(!await pause(400))return;
    }
  }
  function sync(){if(enabled()){if(!running)run()}else if(running)stop()}
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.1}).observe(hero);
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);sync();
})();
