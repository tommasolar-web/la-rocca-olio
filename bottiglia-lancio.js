/* Each turn projects the current and following labels onto the round bottle.
   All three photographs share a 548 × 1404 coordinate space. */
function bottleRenderer(canvas, photos) {
  const width = canvas.width = 548, height = canvas.height = 1404;
  const ctx = canvas.getContext('2d', {alpha:false});
  const stills = photos.map((photo,i) => {
    // Align the cap and shoulders of the truffle photograph to the common silhouette.
    if(i===2) ctx.drawImage(photo,6,4,photo.width-8,photo.height-4,0,0,width,height);
    else ctx.drawImage(photo,0,0,width,height);
    return ctx.getImageData(0,0,width,height);
  });
  const tex = stills.map(still=>new Uint32Array(still.data.buffer));
  const image = ctx.createImageData(width, height);
  const out = new Uint32Array(image.data.buffer);
  // From the neck, over the fluted shoulder, down the label and around the heel.
  const profile = [[407,116],[412,133],[420,162],[431,184],[450,209],
    [470,225],[490,235],[510,241],[530,244],[644,244],[648,233],
    [654,240],[661,243],[1270,243],[1285,238],[1298,220],[1310,215],
    [1325,204],[1335,196],[1345,180],[1351,159],[1355,126]];
  const rings = [];
  for (let i=1; i<profile.length; i++) {
    const [y0,r0] = profile[i-1], [y1,r1] = profile[i];
    for (let y=y0; y<y1; y++) {
      const radius = Math.round(r0+(r1-r0)*(y-y0)/(y1-y0));
      rings.push({y, radius});
    }
  }
  // Each camera ray intersects the round bottle at (x, sqrt(1-x²)).
  const lookup = new Map();
  for (const {radius:r} of rings) {
    if (lookup.has(r)) continue;
    const cols = [];
    for (let dx=-r;dx<r;dx++) {
      const x = (dx+.5)/r;
      cols.push({x,z:Math.sqrt(1-x*x),index:272+dx});
    }
    lookup.set(r,cols);
  }
  return function render(t, side) {
    const next=(side+1)%photos.length;
    if(t<=0 || t>=1) {
      ctx.putImageData(stills[t<=0 ? side : next],0,0);
      return;
    }
    const a=t*Math.PI, s=Math.sin(a), c=Math.cos(a);
    out.set(tex[t>.5 ? next : side]);
    for (const [radius,cols] of lookup) {
      for (const col of cols) {
        const {x,z} = col;
        const front = z*c-x*s >= 0;
        const u = Math.max(-1,Math.min(1,(x*c+z*s)*(front?1:-1)));
        // Ease the foreshortening of the photographed edges as they come into view.
        const arc = u + .73*s*(Math.asin(u)*2/Math.PI-u);
        col.src = 272+Math.floor((radius-4*s)*arc);
        col.face = tex[front?side:next];
        col.curve = 13*(x*x-arc*arc);
      }
    }
    for (const {y,radius} of rings) {
      const row = y*width;
      const bow = Math.min(1,Math.max(0,(y-670)/590), Math.max(0,(1297-y)/31));
      const cols=lookup.get(radius);
      for(let i=0;i<cols.length;i++) {
        const col=cols[i];
        const dy=Math.round(bow*col.curve);
        out[row+col.index]=col.face[row+col.src+dy*width];
      }
    }
    ctx.putImageData(image,0,0);
    // Fixed studio lighting casts a soft shadow at the grazing angles.
    const shade=ctx.createLinearGradient(28,0,516,0);
    shade.addColorStop(0,'rgba(22,12,2,.56)');
    shade.addColorStop(.21,'rgba(22,12,2,.04)');
    shade.addColorStop(.42,'rgba(255,244,221,.09)');
    shade.addColorStop(.65,'rgba(22,12,2,0)');
    shade.addColorStop(1,'rgba(20,10,2,.62)');
    ctx.globalAlpha=s;
    ctx.fillStyle=shade;
    ctx.fillRect(0,405,width,952);
    const center=270+160*c;
    const gleam=ctx.createLinearGradient(center-64,0,center+64,0);
    gleam.addColorStop(0,'rgba(255,250,230,0)');
    gleam.addColorStop(.55,'rgba(255,250,230,.16)');
    gleam.addColorStop(1,'rgba(255,250,230,0)');
    ctx.fillStyle=gleam;
    ctx.fillRect(0,0,width,height);
    ctx.globalAlpha=1;
  };
}

(async function showOils() {
  const area=document.querySelector('.flask'), trigger=area.closest('button');
  const first=area.querySelector('img');
  const oils=[
    {image:first, it:'Olio extra vergine di oliva', en:'Extra virgin olive oil', de:'Natives Olivenöl extra'},
    {image:new Image(), it:'Olio al peperoncino', en:'Chilli oil', de:'Chiliöl'},
    {image:new Image(), it:'Olio al tartufo nero', en:'Black truffle oil', de:'Öl mit schwarzem Trüffel'}
  ];
  oils[1].image.src='foto/olio-al-peperoncino.webp';
  oils[2].image.src='foto/olio-al-tartufo-nero.webp';
  // A single short opening cycle, also on devices that request reduced motion.
  // Clicking the bottle remains an optional manual turn afterwards.
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  let render;
  try {
    await Promise.all(oils.map(async ({image})=>{
      // Safari can reject decode() even when an image is subsequently usable.
      const ready=()=>new Promise((resolve,reject)=>{
        if(image.complete&&image.naturalWidth){resolve();return;}
        if(image.complete){reject(new Error('Image unavailable'));return;}
        const timer=setTimeout(()=>finish(new Error('Image timeout')),12000);
        function finish(error){clearTimeout(timer);image.removeEventListener('load',loaded);image.removeEventListener('error',failed);error?reject(error):resolve();}
        function loaded(){finish();}function failed(){finish(new Error('Image unavailable'));}
        image.addEventListener('load',loaded,{once:true});image.addEventListener('error',failed,{once:true});
      });
      try{await ready();}catch{const src=image.src;image.src=src+(src.includes('?')?'&':'?')+'lr-retry=1';await ready();}
    }));
    render=bottleRenderer(canvas,oils.map(oil=>oil.image));
    render(0,0);
  } catch { return; } // The original image remains in place if a photo is unavailable.
  area.append(canvas);
  trigger.disabled=false;
  const action={it:'Gira la bottiglia',en:'Turn the bottle',de:'Flasche drehen'};
  first.setAttribute('aria-hidden','true');
  let side=0, busy=false, frame=0, timer=0, visible=false, started=false;
  let locked=trigger.dataset.lrPouring==='true', phase=0, captured=0, target=0, lastScrub=-1;
  let autoTurns=0, lastDraw=0;
  function describe() {
    const lang=document.documentElement.lang;
    const text=oils[side][lang]+'. '+action[lang]+' · '+oils[(side+1)%oils.length][lang];
    trigger.setAttribute('aria-label',text);
    trigger.title=text;
  }
  function stop() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    busy=false;
    autoTurns=0;
    phase=0;
    side=0;
    render(0,0);
    describe();
  }
  function turn() {
    clearTimeout(timer);
    if(busy || locked) return;
    busy=true;
    const start=performance.now();
    lastDraw=0;
    function draw(now) {
      const u=Math.min(1,Math.max(0,(now-start)/1100));
      phase=u*u*(3-2*u);
      // Avoid excess full-size raster work on 120 Hz phones; keep at most 30 fps.
      if(u===1||now-lastDraw>=30){render(phase,side);lastDraw=now;}
      if(u<1) {frame=requestAnimationFrame(draw); return;}
      busy=false;
      side=(side+1)%oils.length;
      phase=0;
      describe();
      if(autoTurns>0){autoTurns--;if(autoTurns>0)timer=setTimeout(turn,240);}
    }
    frame=requestAnimationFrame(draw);
  }
  function onView() {
    if(locked)return;
    if(!visible || document.hidden) {if(busy||autoTurns)stop();started=false;return;}
    if(!started) {
      started=true;autoTurns=3;
      timer=setTimeout(turn,90);
    }
  }
  // Keep the normal turn unchanged; only hand off its current phase during scrolling.
  trigger.addEventListener('lr-pour-motion', event=>{
    const {type,progress}=event.detail;
    if(type==='begin'){
      clearTimeout(timer);cancelAnimationFrame(frame);busy=false;autoTurns=0;
      captured=side+phase;target=3*Math.ceil((captured-.000001)/3);
      lastScrub=-1;locked=true;
    }else if(type==='progress'&&locked){
      if(progress===lastScrub)return;lastScrub=progress;
      const yaw=captured+(target-captured)*progress;
      const whole=Math.floor(yaw+1e-8);
      side=((whole%3)+3)%3;phase=Math.max(0,yaw-whole);
      render(phase,side);
      if(progress===1)describe();
    }else if(type==='end'&&locked){
      locked=false;stop();started=false;onView();
    }
  });
  describe();
  trigger.addEventListener('click',()=>{started=true;autoTurns=0;turn()});
  document.querySelector('#lang').addEventListener('change',describe);
  document.addEventListener('visibilitychange',onView);
  const detect=()=>{const r=trigger.getBoundingClientRect();visible=r.bottom>0&&r.top<window.innerHeight;onView();};
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;onView();},{threshold:0});observer.observe(trigger);}
  else addEventListener('scroll',detect,{passive:true});
  detect();
})();

