(async function(){
 'use strict';
 const track=document.getElementById('assaggio'),hero=track?.querySelector('.hero'),canvas=document.getElementById('lr-oil-canvas');
 const words=hero?.querySelector('.heroCopy'),trigger=hero?.querySelector('.float'),fallback=document.getElementById('lr-oil-fallback');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!hero||!trigger||!canvas||!window.Mescita||!window.ResizeObserver||reduced.matches)return;
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const {s,create}=window.Mescita,clamp=n=>Math.max(0,Math.min(1,n));
 const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const photo=name=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src='foto/'+name+'.webp';});
 let paint,pack,w=0,h=0,dpr=1,home=0,travel=1,start,raf=0,locked=false,last=-1,failed=false,resizeObserver;
 function command(type,progress=0){trigger.dispatchEvent(new CustomEvent('lr-pour-motion',{detail:{type,progress}}));}
 function clear(){
  if(locked)command('end');locked=false;
  words.style.opacity='';words.style.transform='';words.inert=false;
  trigger.style.opacity='';trigger.inert=false;hero.style.removeProperty('--lr-shadow');
  if(pack)pack.style.opacity=0;
  for(const layer of hero.querySelectorAll('.warm-layer,.table-layer,.soft-shadow'))layer.style.opacity=0;
  ctx.clearRect(0,0,w,h);last=-1;
 }
 function fail(e){
  if(failed)return;failed=true;cancelAnimationFrame(raf);resizeObserver?.disconnect();clear();
  track.classList.remove('lr-active');track.style.removeProperty('height');hero.style.removeProperty('--lr-pin');fallback.hidden=false;
  console.warn('La Rocca: immagine alternativa del versamento',e);
 }
 function measure(){
  if(failed||!paint)return;
  try{
   const top=document.querySelector('.top')?.getBoundingClientRect().height||70;
   const viewport=document.documentElement.clientHeight;
   w=hero.clientWidth;h=hero.offsetHeight;
   if(w<1||h<1)return;
   const pin=Math.min(top,viewport-h);
   hero.style.setProperty('--lr-pin',pin+'px');
   travel=Math.max(650,Math.min(1400,viewport*1.32));
   track.style.height=(h+travel)+'px';
   home=track.getBoundingClientRect().top+window.scrollY-pin;
   const b=trigger.getBoundingClientRect(),r=hero.getBoundingClientRect();
   start={x:b.left+b.width/2-r.left,y:b.top+b.height*.505-r.top,l:b.height*1289/1404};
   dpr=Math.min(2,window.devicePixelRatio||1,Math.sqrt(1800000/(w*h)));
   const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
   if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
   ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
   // Precompute the oil's wetting map once, not during every scroll frame.
   paint.preload(w,h);last=-1;wake();
  }catch(e){fail(e);}
 }
 function draw(){
  raf=0;
  if(failed||!start||document.hidden)return;
  try{
   const q=clamp((window.scrollY-home)/travel);
   if(q===0){if(locked||last>0)clear();return;}
   if(q===last)return;last=q;
   if(!locked){locked=true;command('begin');}
   if(q<=.16)command('progress',s(0,.13,q));
   else command('progress',1);
   const p=clamp((q-.145)/.855),blend=s(0,.055,p);
   const fade=1-s(.02,.20,q);
   words.style.opacity=fade;words.style.transform='translateY('+(-35*(1-fade))+'px)';
   words.inert=q>.13;trigger.inert=q>.13;
   trigger.style.opacity=1-blend;hero.style.setProperty('--lr-shadow',String(1-blend));
   // Only the liquid is redrawn on a small transparent canvas; the bottle and background
   // are composited using transforms. No video, autoplay, or full-screen playback.
   ctx.clearRect(0,0,w,h);
   const pos=paint(ctx,w,h,dpr,p,0,p*9,start);
   pack.style.opacity=pos.alpha*blend;
   const shadow=hero.querySelector('.soft-shadow');if(shadow)shadow.style.opacity=(1-s(0,.18,p))*.82*blend;
  }catch(e){fail(e);}
 }
 function wake(){if(!failed&&!raf)raf=requestAnimationFrame(draw);}
 try{
  const first=await photo('extravergine');
  const landscapes=await Promise.all([photo('tavola'),photo('tavola-v')]);
  paint=create([first,first,first],landscapes,make,hero);
  pack=hero.querySelector('.packshot');
  if(!pack)throw Error('Packshot non disponibile');
  track.classList.add('lr-active');fallback.hidden=true;
  measure();
  if(failed)return;
  resizeObserver=new ResizeObserver(measure);resizeObserver.observe(hero);resizeObserver.observe(document.querySelector('.top'));
  addEventListener('scroll',wake,{passive:true});
  addEventListener('resize',measure,{passive:true});
  addEventListener('pageshow',measure);
  document.addEventListener('visibilitychange',wake);
  reduced.addEventListener?.('change',()=>{if(reduced.matches)fail('Movimento ridotto');});
  document.fonts?.ready.then(measure);
 }catch(e){fail(e);}
})();
