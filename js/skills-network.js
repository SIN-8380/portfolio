document.addEventListener('DOMContentLoaded', () => {
  const panel=document.getElementById('skillNetwork'), canvas=document.getElementById('snCanvas'), grid=document.getElementById('skillGrid');
  if(!panel||!canvas||!grid) return;
  const ctx=canvas.getContext('2d'); if(!ctx) return;
  const buttons=new Map([...grid.querySelectorAll('[data-skill]')].map(b=>[b.dataset.skill,b]));
  const drawer=document.getElementById('skillDetailsDrawer');
  const drawerHome=drawer.parentNode;
  panel.append(drawer);
  const logo=new Image(); logo.src='images/websitelogo.webp'; logo.onload=()=>request();
  const glyphs=new Map(); let iconFont='';
  function readIcons(){buttons.forEach((b,key)=>{const el=b.querySelector('i');if(!el)return;const cs=getComputedStyle(el,'::before');const raw=cs.content;if(raw&&raw!=='none'&&raw!=='normal'){glyphs.set(key,raw.replace(/^['"]|['"]$/g,''));iconFont=cs.fontFamily;}});request();}
  const accessible=document.createElement('div');accessible.className='sn-node-access';accessible.setAttribute('aria-label','Select a technology');panel.append(accessible);
  buttons.forEach((b,key)=>{const a=document.createElement('button');a.type='button';a.textContent=b.textContent.trim();a.addEventListener('click',()=>{const i=nodes.findIndex(n=>n[4]===key);if(i>=0)select(i);});accessible.append(a);});
  // Positions and connections describe conceptual relationships, not proficiency scores.
  const nodes=[['LAW',0,0,0,null],['Web',-105,-45,35,null],['Backend',105,-45,-35,null],['Creative',0,95,35,null],['HTML5',-175,-100,-35,'html'],['CSS3',-175,20,55,'css'],['JavaScript',-70,-145,75,'js'],['React / Vue',-85,30,-105,'react'],['Node.js',155,-115,45,'node'],['MySQL',180,20,-60,'mysql'],['Python',75,120,-85,'python'],['C# / Unity',-80,145,65,'csharp'],['Figma',145,110,65,'figma']];
  const edges=[[0,1],[0,2],[0,3],[1,4],[1,5],[1,6],[1,7],[2,8],[2,9],[2,10],[3,11],[3,12],[3,10],[4,5],[5,12],[6,7],[6,8],[8,9],[10,9],[11,12]];
  let ax=.13,ay=.15,zoom=1,selected=-1,projected=[],w=0,h=0,raf=0,visible=true;
  const pointers=new Map(); let moved=0,pinch=0;
  let active=false, lastTap=null, pendingTap=0, noticeTimer=0, gesture=null;
  const hint=document.getElementById('snHint'), status=document.getElementById('snStatus');
  const toggle=document.getElementById('snViewToggle'), networkView=document.getElementById('snNetworkView'), listView=document.getElementById('snListView');
  const idleHint=()=>active?'Double-click or double-tap to exit':'Double-click or double-tap to interact';
  function clearTap(){clearTimeout(pendingTap);pendingTap=0;lastTap=null;}
  function setActive(value,announce=true){
    if(active===value)return;
    active=value;clearTap();gesture=null;pinch=0;moved=0;
    for(const id of pointers.keys()){if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);}
    pointers.clear();panel.classList.toggle('sn-active',active);hint.setAttribute('aria-pressed',String(active));
    clearTimeout(noticeTimer);hint.textContent=announce?(active?'Interactive mode enabled':'Interactive mode disabled'):idleHint();
    status.textContent=announce?hint.textContent:'';noticeTimer=setTimeout(()=>{hint.textContent=idleHint();},1200);
  }
  function showView(network){
    setActive(false,false);clearTap();
    if(!drawer.classList.contains('hidden'))document.getElementById('closeSkillDrawer').click();
    if(network)panel.append(drawer);else drawerHome.append(drawer);
    panel.hidden=!network;grid.classList.toggle('sn-collapsed',network);
    networkView.setAttribute('aria-pressed',String(network));listView.setAttribute('aria-pressed',String(!network));
    if(network){visible=true;request();}
  }
  networkView.addEventListener('click',()=>showView(true));listView.addEventListener('click',()=>showView(false));
  hint.addEventListener('click',()=>setActive(!active));
  document.addEventListener('pointerdown',e=>{if(active&&!panel.contains(e.target))setActive(false);},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active)setActive(false);});
  window.addEventListener('blur',()=>setActive(false,false));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function request(){if(!raf&&visible)raf=requestAnimationFrame(()=>{raf=0;draw()});}
  function draw(){
    const r=canvas.getBoundingClientRect(); if(!r.width||!r.height)return;
    w=r.width;h=r.height;const d=Math.min(window.devicePixelRatio||1,1.75);const bw=Math.round(w*d),bh=Math.round(h*d);
    if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    const css=getComputedStyle(panel), color=k=>css.getPropertyValue('--sn-'+k).trim();
    const base=Math.min(w/460,h/350)*zoom;
    const sx=Math.sin(ax),cx=Math.cos(ax),sy=Math.sin(ay),cy=Math.cos(ay);
    projected=nodes.map((n,i)=>{const X=n[1]*cy+n[3]*sy,Z=-n[1]*sy+n[3]*cy,Y=n[2]*cx-Z*sx,D=n[2]*sx+Z*cx,p=650/(650+D);return {i,x:w/2+X*p*base,y:h/2+Y*p*base,z:D,r:Math.max(4,(i===0?24:i<4?8:15)*p*base)};});
    edges.forEach(([a,b])=>{const p=projected[a],q=projected[b],active=a===selected||b===selected;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=active?color('ink'):color('edge');ctx.lineWidth=active?1.7:1;ctx.stroke();});
    [...projected].sort((a,b)=>b.z-a.z).forEach(p=>{
      const n=nodes[p.i],active=p.i===selected||p.i===0;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=color('bg');ctx.fill();ctx.strokeStyle=color('ink');ctx.lineWidth=active?1.5:.6;ctx.stroke();
      if(p.i===0&&logo.complete&&logo.naturalWidth){const size=p.r*1.45,ratio=logo.naturalWidth/logo.naturalHeight;ctx.save();if(document.documentElement.classList.contains('dark'))ctx.filter='brightness(0) invert(1)';ctx.drawImage(logo,p.x-size/2,p.y-size/ratio/2,size,size/ratio);ctx.restore();}
      else if(n[4]){ctx.fillStyle=color('ink');ctx.textAlign='center';ctx.textBaseline='middle';const glyph=glyphs.get(n[4]);ctx.font=glyph?`${Math.max(10,p.r*1.15)}px ${iconFont}`:`600 ${Math.max(8,p.r*.85)}px Arial`;ctx.fillText(glyph||n[0].slice(0,2),p.x,p.y);}
      else if(p.i!==0){ctx.beginPath();ctx.arc(p.x,p.y,p.r*.55,0,Math.PI*2);ctx.fillStyle=color('node');ctx.fill();}
      if(n[4]){ctx.font=`${active?'600':'400'} 11px Inter,system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='top';ctx.lineWidth=3;ctx.strokeStyle=color('bg');ctx.strokeText(n[0],p.x,p.y+p.r+5);ctx.fillStyle=active?color('ink'):color('muted');ctx.fillText(n[0],p.x,p.y+p.r+5);}
    });
  }
  function select(i){const n=nodes[i];if(!n[4])return;const b=buttons.get(n[4]);if(b)b.click();request();}
  function rotate(dx,dy){ay+=dx;ax+=dy;request();}function changeZoom(v){zoom=clamp(zoom*v,.65,2);request();}
  function hitAt(clientX,clientY){const r=canvas.getBoundingClientRect(),x=clientX-r.left,y=clientY-r.top;const hit=projected.filter(p=>nodes[p.i][4]).sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0];if(hit&&Math.hypot(x-hit.x,y-hit.y)<Math.max(18,hit.r+8))select(hit.i);}
  function tap(e){
    const now=performance.now(),x=e.clientX,y=e.clientY;
    if(lastTap&&now-lastTap.time<=330&&Math.hypot(x-lastTap.x,y-lastTap.y)<=30){clearTap();setActive(!active);return;}
    clearTap();lastTap={time:now,x,y};
    if(active)pendingTap=setTimeout(()=>{pendingTap=0;lastTap=null;if(active)hitAt(x,y);},340);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    if(!active){if(e.isPrimary)gesture={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false};else{gesture=null;clearTap();}return;}
    if(!pointers.size){moved=0;pinch=0;}else clearTap();
    canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2){const [a,b]=pointers.values();pinch=Math.hypot(a.x-b.x,a.y-b.y);moved=100;}
  });
  canvas.addEventListener('pointermove',e=>{
    if(!active){if(gesture&&gesture.id===e.pointerId&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8){gesture.drag=true;clearTap();}return;}
    const prev=pointers.get(e.pointerId);if(!prev)return;const dx=e.clientX-prev.x,dy=e.clientY-prev.y;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2){const [a,b]=pointers.values(),d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch>0)changeZoom(d/pinch);pinch=d;moved=100;clearTap();}
    else if(pointers.size===1){moved+=Math.hypot(dx,dy);if(moved>=6){clearTap();rotate(dx*.009,-dy*.009);}}
  });
  canvas.addEventListener('pointerup',e=>{
    if(!active){if(gesture&&gesture.id===e.pointerId&&!gesture.drag&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<=8)tap(e);gesture=null;return;}
    if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(!pointers.size&&moved<6)tap(e);pinch=0;
  });
  canvas.addEventListener('pointercancel',e=>{gesture=null;pointers.delete(e.pointerId);pinch=0;moved=100;clearTap();});
  canvas.addEventListener('lostpointercapture',e=>{if(pointers.has(e.pointerId)){pointers.delete(e.pointerId);pinch=0;moved=100;clearTap();}});
  canvas.addEventListener('wheel',e=>{if(!active||e.ctrlKey)return;e.preventDefault();clearTap();changeZoom(Math.exp(-e.deltaY*.002));},{passive:false});
  const directions={left:[-.2,0],right:[.2,0],up:[0,.2],down:[0,-.2]};
  canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)setActive(!active);return;}if(!active)return;const dir=e.key.replace('Arrow','').toLowerCase();if(directions[dir]){e.preventDefault();rotate(...directions[dir]);}else if(e.key==='+'||e.key==='-'){e.preventDefault();changeZoom(e.key==='+'?1.15:1/1.15);}});
  buttons.forEach((b,key)=>b.addEventListener('click',()=>{selected=b.classList.contains('active')?nodes.findIndex(n=>n[4]===key):-1;request();}));document.getElementById('closeSkillDrawer')?.addEventListener('click',()=>{selected=-1;request();});
  panel.hidden=false;toggle.hidden=false;grid.classList.add('sn-collapsed');readIcons();if(document.fonts)document.fonts.ready.then(readIcons);
  if('ResizeObserver' in window)new ResizeObserver(request).observe(canvas);else window.addEventListener('resize',request);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)request();else setActive(false,false);}).observe(panel);
  new MutationObserver(request).observe(document.documentElement,{attributes:true,attributeFilter:['class']});request();
});
