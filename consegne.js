// Percorso illustrativo delle consegne La Rocca
(()=>{
 const panel=document.querySelector('#consegne');
 const route=panel.querySelector('#itinerary'),bus=panel.querySelector('#van-position');
 const trace=panel.querySelector('#driven'),wheels=panel.querySelectorAll('.rolling-wheel');
 const control=panel.querySelector('.delivery-stop');
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const distance=route.getTotalLength(),cycle=12200;
 // Take a short break at each stop and ease gently into the next leg.
 function station(x){
   let a=0,b=distance;
   for(let i=0;i<16;i++){
     const mid=(a+b)/2;
     if(route.getPointAtLength(mid).x<x)a=mid;else b=mid;
   }
   return (a+b)/2;
 }
 const one=station(528),two=station(728);
 function segment(t,a,b){
   const f=Math.min(1,Math.max(0,(t-a)/(b-a)));
   return f*f*(3-2*f);
 }
 let paused=motion.matches,shown=false,frame=0,last=null,elapsed=paused?6100:450;
 function paint(t){
   const pos=one*segment(t,650,3860)+(two-one)*segment(t,4550,8240)+(distance-two)*segment(t,8850,10850);
   const p=route.getPointAtLength(pos);
   const v=segment(t,0,430)*(1-segment(t,11600,cycle));
   const bounce=paused?0:Math.sin(pos*.085)*.8;
   bus.setAttribute('transform','translate('+p.x+' '+(p.y+bounce)+')');
   bus.style.opacity=v;
   trace.setAttribute('stroke-dasharray',pos+' 1600');
   trace.style.opacity=v;
   wheels.forEach((wheel,i)=>wheel.setAttribute('transform','rotate('+(pos*180/Math.PI/(i?23:27))+')'));
 }
 function tick(now){
   if(last!==null)elapsed=(elapsed+Math.min(now-last,90))%cycle;
   last=now;paint(elapsed);frame=requestAnimationFrame(tick);
 }
 function update(){
   cancelAnimationFrame(frame);last=null;
   control.dataset.paused=String(paused);
   if(shown&&!document.hidden&&!paused)frame=requestAnimationFrame(tick);
 }
 control.hidden=false;
 control.addEventListener('click',()=>{paused=!paused;update()});
 motion.addEventListener('change',()=>{paused=motion.matches;if(paused){elapsed=6100;paint(elapsed)}update()});
 document.addEventListener('visibilitychange',update);
 paint(elapsed);
 const visible=new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;update()});
 visible.observe(panel);
})();
