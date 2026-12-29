(function(){
 'use strict';
 const video=document.getElementById('lr-pour-video');
 if(!video)return;
 const small=matchMedia('(max-width:600px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let format=small.matches?'mobile':'wide',loaded=false,autoStarted=false,resume=false,visible=false;
 video.dataset.format=format;
 video.poster='foto/versamento-'+format+'.webp';
 video.muted=true;video.defaultMuted=true;video.playsInline=true;
 function load(){
  if(loaded)return;
  loaded=true;video.src='foto/versamento-'+format+'.mp4';video.preload='metadata';
 }
 function play(){if(!reduce.matches){load();const promise=video.play();if(promise)promise.catch(()=>{});}}
 function show(inside){
  visible=inside;
  if(inside){
   load();
   if(!autoStarted||resume){autoStarted=true;resume=false;play();}
  }else if(!video.paused&&!video.ended){resume=true;video.pause();}
 }
 if('IntersectionObserver' in window){
  const near=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){load();near.disconnect()}},{rootMargin:'160px'});
  near.observe(video);
  new IntersectionObserver(entries=>{for(const e of entries)show(e.isIntersecting&&e.intersectionRatio>=.25)},{threshold:[0,.25]}).observe(video);
 }else{load();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!video.paused&&!video.ended){resume=true;video.pause()}else if(!document.hidden&&visible&&resume){resume=false;play();}});
})();
