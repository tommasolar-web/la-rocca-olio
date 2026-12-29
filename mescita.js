/* La Rocca — a reversible scroll sequence. Model units are from the 548 x 1404 packshot. */
(function(scope){
'use strict';
const {PI,sin,cos,abs,min,max,pow,sqrt,round,hypot}=Math;
const clamp=x=>min(1,max(0,x)), lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const s=(a,b,t)=>smooth(clamp((t-a)/(b-a)));
const rad=PI/180;
function rgb(c,stops) {stops.forEach(([p,col])=>c.addColorStop(p,col));return c}
function ring(c,x,y,rx,ry,color){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2);c.fillStyle=color;c.fill();
}
// The photograph stays at its own 548 × 1404 resolution. Only the sleeve turns.
// The cap pivots separately, so the same unbroken heel is visible at every pitch.
function studio(photos,make) {
  const full=()=>make(548,1404);
  const body=full(), cap=full();
  const glass=body.getContext('2d'),lid=cap.getContext('2d');
  function heel(c){
    c.beginPath();
    c.moveTo(166,159);c.lineTo(372,159);c.lineTo(373,176);
    c.lineTo(375,354);c.lineTo(372,359);
    c.bezierCurveTo(374,396,374,405,406,412);
    c.bezierCurveTo(479,428,516,483,516,534);
    c.lineTo(516,630);c.quadraticCurveTo(516,640,506,645);c.lineTo(506,652);
    c.quadraticCurveTo(515,653,515,665);c.lineTo(515,1255);
    c.bezierCurveTo(515,1278,510,1289,491,1297);
    c.bezierCurveTo(478,1331,464,1347,431,1351);
    c.bezierCurveTo(376,1359.4,164,1359.4,105,1350);
    c.bezierCurveTo(74,1346,65,1331,52,1297);
    c.bezierCurveTo(35,1291,29,1280,29,1255);
    c.lineTo(29,665);c.quadraticCurveTo(29,654,37,652);c.lineTo(38,645);
    c.quadraticCurveTo(29,640,29,631);c.lineTo(29,533);
    c.bezierCurveTo(32,475,70,428,138,412);
    c.bezierCurveTo(166,408,166,391,168,359);c.lineTo(165,355);
    c.lineTo(164,180);c.closePath();
  }
  glass.save();heel(glass);glass.clip();
  glass.drawImage(photos[0],0,0,548,1404);
  glass.restore();
  lid.beginPath();lid.moveTo(165,153);lid.quadraticCurveTo(163,85,169,78);
  lid.bezierCurveTo(174,65,349,65,367,76);
  lid.quadraticCurveTo(374,80,373,153);
  lid.quadraticCurveTo(370,163,363,163);lid.lineTo(177,163);
  lid.quadraticCurveTo(166,163,165,153);lid.closePath();lid.clip();
  lid.drawImage(photos[0],0,0,548,1404);
  const sleeves=photos.map((im,i)=>{
    const surface=make(486,626),c=surface.getContext('2d');
    const [l,t,r,b]=[[29,654,515,1280],[30,652,514,1286],[31,649,516,1298]][i];
    c.imageSmoothingQuality='high';
    c.drawImage(im,l*im.width/548,t*im.height/1404,(r-l)*im.width/548,(b-t)*im.height/1404,0,0,486,626);
    return surface;
  });
  function topper(c,phi){
    const py=y=>69+(y-69)*cos(phi);
    function band(y,h,r,stops){
      const fill=rgb(c.createLinearGradient(-r,0,r,0),stops);
      c.fillStyle=fill;c.fillRect(-r,y,r*2,h);
      ring(c,0,y+h,r,r*sin(phi),fill);
    }
    const glass=[[0,'#100f0c'],[.05,'#3d3828'],[.14,'#181915'],[.3,'#090906'],[.71,'#2b291c'],[.89,'#8d8258'],[.94,'#2c2b20'],[1,'#0d0f0e']];
    const black=[[0,'#181a1b'],[.16,'#383835'],[.36,'#10100f'],[.64,'#080809'],[.81,'#575653'],[1,'#111210']];
    const metal=[[0,'#55482b'],[.18,'#ccba87'],[.32,'#fff0cb'],[.46,'#98763b'],[.61,'#554d2e'],[.82,'#eed391'],[.93,'#fffde1'],[1,'#695534']];
    band(py(147),py(167)-py(147),99,black);
    band(py(121),py(154)-py(121),82,glass);
    band(py(127),py(133)-py(127),91,metal);
    band(py(107),py(125)-py(107),86,black);
    band(py(101),py(111)-py(101),91,glass);
    ring(c,0,py(101),91,91*sin(phi),'#302c1d');
    ring(c,0,py(100),79,79*sin(phi),'#070806');
    band(py(97),py(103)-py(97),70,metal);
    ring(c,0,py(97),70,70*sin(phi),'#c2b487');
    band(py(75),py(98)-py(75),43,black);
    band(py(76),py(80)-py(76),49,metal);
    ring(c,0,py(76),49,49*sin(phi),'#ceb887');
    ring(c,0,py(76),40,40*sin(phi),'#322d14');
    ring(c,0,py(76),33,33*sin(phi),'#141204');
  }
  // Keep the original neck and machine-finished spout at native resolution.
  glass.save();glass.translate(270,0);topper(glass,.16);glass.restore();
  const gpu=make(548,1404);
  let active=null, art=body,last=NaN;
  if(false){ // Pour uses the original olive label; no additional WebGL context is needed.
    try{active=labelShader(gpu,body,sleeves)}catch(e){active=null}
    if(active)art=gpu;
  }
  let raster;
  const choose=yaw=>{
    if(last===yaw)return;
    last=yaw;
    const side=Math.floor(yaw),from=((side%3)+3)%3,to=(from+1)%3;
    const t=yaw-side;
    if(active){active(t,from,to);return;}
    if(t<.000001){glass.drawImage(sleeves[from],29,654);return}
    if(!raster)raster=portable(glass,sleeves);
    raster(t,from,to);
  };
  choose(0);
  // A software fallback uses the same cylinder, including the continuous change of label.
  function portable(c,maps) {
    const W=486,H=626;
    const input=maps.map(img=>new Uint32Array(img.getContext('2d').getImageData(0,0,W,H).data.buffer));
    const output=c.createImageData(W,H),pixels=new Uint32Array(output.data.buffer);
    const cols=new Int32Array(W),shift=new Int32Array(W),weight=new Int32Array(W);
    const xz=Float64Array.from({length:W},(_,i)=>Math.asin((i+.5)*2/W-1));
    const bow=Float64Array.from({length:W},(_,i)=>pow((i+.5)*2/W-1,2));
    return (t,i,j)=>{
      const phase=PI*t,k=sin(phase)*.64;
      let seam=W;
      for(let x=0;x<W;x++){
        let theta=xz[x]+phase;
        if(theta>PI/2){theta-=PI;seam=min(seam,x)}
        let u=lerp(sin(theta),theta*2/PI,k);
        const fx=clamp((u+1)/2)*485;
        cols[x]=min(484,Math.floor(fx));weight[x]=round((fx-cols[x])*256);
        shift[x]=round((bow[x]-u*u)*10);
      }
      // Bilinear horizontal filtering. All tables and frame storage are reused.
      for(let y=0;y<H;y++){
        const f=y/H,base=y*W;
        for(let x=0;x<W;x++){
          const m=x<seam?input[i]:input[j],pos=cols[x]+W*min(H-1,max(0,y+round(shift[x]*f)));
          const a=m[pos],b=m[pos+1],v=weight[x],u=256-v;
          const rb=(((a&0xff00ff)*u+(b&0xff00ff)*v)>>>8)&0xff00ff;
          const green=(((a&0xff00)*u+(b&0xff00)*v)>>>8)&0xff00;
          pixels[base+x]=0xff000000|rb|green;
        }
      }
      c.putImageData(output,29,654);
      const lighting=c.createLinearGradient(29,0,515,0);
      rgb(lighting,[[0,'#140d0699'],[.21,'#140c0108'],[.51,'#fff9e615'],[.77,'#20160800'],[1,'#241303a8']]);
      c.globalAlpha=sin(phase);c.fillStyle=lighting;c.fillRect(29,654,486,626);c.globalAlpha=1;
    };
  }
  return {art,body,cap,choose,lost:()=>{active=null;last=NaN}};
}
// GPU ray/cylinder intersection. Photos are uploaded once. Every subsequent
// frame changes only the rotation phase and selects the two sides of the turn.
function labelShader(canvas,body,labels){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,preserveDrawingBuffer:false});
  if(!gl||!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision)return;
  const program=gl.createProgram();
  function shader(kind,source){
    const obj=gl.createShader(kind);gl.shaderSource(obj,source);gl.compileShader(obj);
    if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));
    gl.attachShader(program,obj);gl.deleteShader(obj);
  }
  shader(gl.VERTEX_SHADER,'attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}');
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    uniform sampler2D glass;
    uniform sampler2D first;
    uniform sampler2D second;
    uniform float phase;
    const float PI=3.14159265;
    void main(){
      vec2 dim=vec2(548.,1404.);
      vec2 pos=vec2(gl_FragCoord.x,1404.-gl_FragCoord.y);
      float x=(pos.x-272.)/243.;
      float edge=sin(PI*phase);
      vec4 color=texture2D(glass,pos/dim);
      if(abs(x)<1. && pos.y>654. && pos.y<1280.){
        float theta=asin(x)+phase*PI;
        bool back=theta>1.570796327;
        if(back)theta-=PI;
        float u=mix(sin(theta),theta*.63661977,edge*.64);
        vec2 uv=vec2(.5+.5*u,(pos.y-654.)/626.);
        uv.y+=uv.y*.015975*(x*x-u*u);
        uv.x=clamp(uv.x,.004,.996);
        color=back?texture2D(second,uv):texture2D(first,uv);
        float highlight=exp(-25.*pow(abs(x-.54*cos(phase*PI)),2.));
        color.rgb*=1.+edge*(.07*highlight-.51*x*x*x*x);
      }else if(edge>0. && abs(x)<.994 && color.a>.99){
        // The flutes catch the light in sequence. Never sample outside the real heel.
        float top=smoothstep(450.,535.,pos.y)*(1.-smoothstep(608.,645.,pos.y));
        float bottom=smoothstep(1296.,1309.,pos.y)*(1.-smoothstep(1330.,1355.,pos.y));
        float gleam=sin(asin(x)*54.+phase*PI*54.);
        color.rgb+=(.034+.033*gleam)*edge*(top+bottom)*(1.-x*x);
        color.rgb+=edge*.055*exp(-31.*pow(abs(x-.48*cos(phase*PI)),2.));
      }
      gl_FragColor=color;
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(program,'position');
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const all=[body,...labels].map((bitmap,idx)=>{
    const texture=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+idx);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);return texture;
  });
  gl.uniform1i(gl.getUniformLocation(program,'glass'),0);
  const phase=gl.getUniformLocation(program,'phase'),left=gl.getUniformLocation(program,'first'),right=gl.getUniformLocation(program,'second');
  let prev=-1;
  return (t,i,j)=>{
    if(i!==prev){gl.uniform1i(left,i+1);gl.uniform1i(right,j+1);prev=i}
    gl.uniform1f(phase,t);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
const layout=(w,h,p,start)=>{
  const tall=w/h<.89;
  const iw=tall?941:1536,ih=tall?1672:1024;
  const entry=s(.085,.355,p),zoom=1.035-.055*s(.05,.46,p)+.071*s(.43,1,p);
  const scale=max(w/iw,h/ih)*max(1,zoom)+.001;
  const tx=w*.5-iw*.5*scale,ty=min(0,h-ih*scale+(1-entry)*h*.24);
  const cx=tx+(tall?461:748)*scale, cy=ty+(tall?1374:706)*scale;
  const amp=scale*min(tall?181:220,.185*w/(max(w/iw,h/ih)*1.052+.001)),depth=(tall?31:33)*scale;
  const flowDelay=.034,flowStart=.469,span=.307;
  function target(t){
    const u=clamp(t), z=2.5*PI*u+.38;
    return {x:cx+amp*(2.16*u-1.08+.044*sin(z*2)),y:cy+depth*(.77*cos(z*2+.24)+.21*sin(z*.95)+.16-.30*u)};
  }
  function position(u){
    const enter=s(0,.26,u),tilt=s(.228,.462,u),out=s(.783,.978,u);
    const t=clamp((u-flowStart)/span);
    const aim=target(t);
    const lean=tall?lerp(145,154,clamp((.93-w/h)*2.2)):118+9*(1-s(1.02,1.44,w/h));
    const tip=(lean+sin(t*PI)*3+t*(tall?11:5)+1.4*cos(t*5*PI))*rad;
    const pourLen=tall?min(w*.716,h*.485):min(.568*h,.403*w);
    const spoutY=min((tall?.542:.485)*h,cy-h*.145)+(aim.y-cy)*.67;
    const mx=aim.x+pourLen*.028;
    const midL=min(w*.601,h*.646);
    const a=lerp(lerp(-.113,.085,enter),tip,tilt)-out*1.13;
    const phi=.027+.13*tilt+.026*sin(t*PI)+.036*s(.08,.24,u);
    const L=lerp(lerp(start.l,midL,enter),pourLen,tilt)*(1-.06*out);
    const x=lerp(lerp(start.x,w*(tall?.53:.564),enter),mx+.5*L*sin(tip),tilt)+out*.5*w;
    const y=lerp(lerp(start.y,h*.545,enter)+.068*h*sin(PI*enter),spoutY+.5*L*cos(tip),tilt)-.076*h*sin(PI*tilt)-out*h*.376;
    return {L,a,phi,mx:x-.5*L*sin(a),my:y-.5*L*cos(a),x,y,open:s(.185,.294,u),alpha:1-s(.84,.975,u),travel:tilt};
  }
  return {tall,iw,ih,scale,tx,ty,entry,cx,cy,amp,depth,flowDelay,flowStart,span,target,position};
};
// A ribbon of oil with a soft capillary edge on the porous bread.
// Oil is anchored in the coordinates of the bread, not the viewport.
// Fit a wetting front once per composition. Cavity shadows on the actual
// bread modulate local depth, and displacement grows with sqrt(elapsed).
function crumb(plan,photo,make){
  const {tall,tx,ty,scale,target}=plan;
  const X=tall?154:390,Y=tall?1298:619,W=tall?620:710,H=tall?161:185;
  const tex=make(W,H),q=tex.getContext('2d',{willReadFrequently:true});
  q.drawImage(photo,X,Y,W,H,0,0,W,H);
  const frame=q.getImageData(0,0,W,H),data=frame.data,n=W*H;
  const wet=new Float32Array(n).fill(4),level=new Float32Array(n),wobble=new Float32Array(n);
  const absorb=new Float32Array(n),shine=new Float32Array(n),contact=new Float32Array(n);
  const pigment=new Uint8ClampedArray(n*3),indices=[];
  let seed=58000191;
  function local(t){
    const pt=target(t);
    return [(pt.x-tx)/scale-X,(pt.y-ty)/scale-Y];
  }
  for(let j=0;j<n;j++){
    const x=j%W,y=(j/W)|0,r=data[j*4],g=data[j*4+1],b=data[j*4+2];
    const rough=(seed=(1664525*seed+1013904223)>>>0)/4294967296;
    const pores=clamp((181-g)/118);
    wobble[j]=.84+.15*sin(x*.33+y*.27)+.13*cos(x*.17-y*.38)+.07*sin(y*.94+x*1.56)+rough*.14;
    absorb[j]=wobble[j]*(1.15-.34*pores);
    level[j]=.67*pores+.24*rough+.09*(1-wobble[j]);
    data[j*4+3]=0;
  }
  function deposit(x,y,rx,ry,born,rate){
    for(let j=max(0,Math.floor(y-ry*1.37));j<min(H,y+ry*1.37);j++){
      const dy=(j-y)/ry;
      for(let i=max(0,Math.floor(x-rx*1.37));i<min(W,x+rx*1.37);i++){
        const dx=(i-x)/rx,k=j*W+i;
        const d=(dx*dx+dy*dy)*absorb[k],a=born+rate*max(0,d-.024);
        if(d<1.02&&a<wet[k]){wet[k]=a;contact[k]=d}
      }
    }
  }
  for(let i=0;i<=160;i++){
    const t=i/160,[x,y]=local(t);
    const radius=64+9*sin(t*28)+4*cos(t*67)+7*sin(t*11)+9*pow(cos(t*PI*5+.38),4);
    deposit(x+1.3*sin(t*95),y+1.1*cos(t*68),radius,radius*.67,.503+.307*t,.145);
  }
  // One small stream reaches the forward edge at a low point of the slice.
  const [sx,sy]=local(.333),rim=tall?1445:794,lx=sx+15;
  for(let i=0;i<=32;i++){
    let t=i/32;
    deposit(lerp(sx,lx,t)+2.4*sin(8*t),lerp(sy,rim-Y,t),lerp(19,9,t),10,.627+.078*t,.053);
  }
  for(let j=1;j<n-W;j++){
    if(wet[j]>1)continue;
    const k=j*4,z=j*3,depth=level[j],edge=contact[j];
    const r=data[k],g=data[k+1],b=data[k+2],h=absorb[j]-absorb[j+W];
    // Warm transmission, darker crumb beneath, bright arcs on the meniscus.
    pigment[z]=.79*r+13+depth*34;
    pigment[z+1]=.73*g+12+depth*52;
    pigment[z+2]=.13*b+2;
    const rough=(wet[j-W]-wet[j+W]);
    shine[j]=min(1,max(0,h*.44+depth*.49+max(0,min(.37,rough*13))-.27));
    indices.push(j);
  }
  let latest=-1;
  function field(c,p){
    if(p===latest){c.drawImage(tex,X,Y);return}
    latest=p;
    for(let i=0;i<indices.length;i++){
      const j=indices[i],k=j*4,z=j*3,age=p-wet[j],d=contact[j],ridge=level[j];
      if(age<=0){data[k+3]=0;continue}
      const m=clamp(age*155),front=(1-m)*.55;
      const glossy=clamp(.99-1.35*age-.37*d);
      const sheen=shine[j]*glossy;
      const spec=min(1,sheen*sheen*6.2+front*shine[j]);
      data[k]=lerp(pigment[z],255,spec);
      data[k+1]=lerp(pigment[z+1],250,spec);
      data[k+2]=lerp(pigment[z+2],171,spec);
      data[k+3]=clamp(age*290)*min(255,(211+70*ridge+20*spec)*(1-.87*d*d));
    }
    q.putImageData(frame,0,0);c.drawImage(tex,X,Y);
  }
  return (c,plan,p)=>{
    if(p<.503)return;
    c.save();c.translate(plan.tx,plan.ty);c.scale(plan.scale,plan.scale);
    field(c,p);
    // Small irregular pools in the recesses, with highlights facing the window.
    for(let j=0;j<34;j++){
      const t=.002+.0298*j,age=p-(.503+.307*t);
      if(age<=0)break;
      const [x,y]=local(t);
      const z=sqrt(s(0,.056,age)),b=.5+.5*cos(j*32.27),r=z*(5+9*b)*(tall?.98:1.11);
      c.save();c.translate(X+x+5*sin(j*127),Y+y+4*cos(j*37));c.rotate(.18*sin(j*2));
      c.globalAlpha=(.47+.4*b)*(1-.53*s(.055,.43,age));
      ring(c,0,0,r,r*.43,'#ad700265');
      ring(c,.05*r,-.04*r,r*.91,r*.35,'#edbd007a');
      if(b>.28){
        c.strokeStyle='#ffffd8';c.lineCap='round';c.lineWidth=r*.087;
        c.beginPath();c.moveTo(-.75*r,-.1*r);c.quadraticCurveTo(-.51*r,-.31*r,.08*r,-.28*r);c.stroke();
      }
      ring(c,r*.39,.18*r,r*.34,r*.045,'#fef37b');
      c.restore();
    }
    if(p>.706)spill(c,p,X+lx+2,rim,tall);
    c.restore();
  };
}
// Tension holds the first bead against the crust, then it detaches and
// accelerates down to the plate. Two satellites follow the landing.
function spill(c,p,x,y,tall){
  const fall=tall?87:103;
  const run=s(.706,.757,p),height=run*fall*.49;
  const film=(1-.33*s(.786,.99,p));
  c.save();c.translate(x,y);
  if(!run){c.restore();return}
  c.globalAlpha=run*film;
  c.beginPath();c.moveTo(-15,-26);c.bezierCurveTo(3,-12,1,-20,.6,2);
  c.lineCap='round';c.strokeStyle='#95550380';c.lineWidth=7*run;c.stroke();
  c.strokeStyle='#e6aa0090';c.lineWidth=5*run;c.stroke();c.strokeStyle='#fff7ae94';c.lineWidth=1.45*run;c.stroke();
  function ribbon(dx,width,color,from=0,to=1){
    if(to<=from)return;
    c.beginPath();c.lineWidth=width;c.strokeStyle=color;c.lineCap='round';c.lineJoin='round';
    for(let i=0;i<23;i++){
      let t=lerp(from,to,i/22),v=t*height;
      c.lineTo(dx+1.15*sin(v*.16)+1.06*sin(v*.071)+v*.033,v);
    }
    c.stroke();
  }
  c.globalAlpha=film;
  ribbon(1,10*run,'#7134008b');
  ribbon(0,7.8*run,'#aa7200ba');
  ribbon(-1,4.3*run,'#f4be05b0');
  ribbon(-1.9,1.02*run,'#fff5aacb',.07,.64);
  ribbon(.8,.8*run,'#ffffd6a8',.6,.94);
  c.globalAlpha=1;
  const bead=s(.724,.756,p),free=clamp((p-.756)/.048);
  if(free<1&&bead>0){
    const cy=height+(fall-height)*free*free;
    const sep=s(0,.32,free);
    const r=6.8*bead*(1+.09*sin(free*PI));
    if(free<.32){c.globalAlpha=1-sep;ribbon(0,4*bead,'#f3b200');c.globalAlpha=1}
    drop(c,3+10*free,cy,r);
  }
  if(free>=1){
    const age=p-.804;
    const f=clamp(age/.038);
    pool(c,13+10*f,fall+8*f,30*sqrt(s(0,.045,age))*(1+.18*s(.045,.175,age)),.356,.05);
    for(const [dx,dy,dur,size] of [[55,7,.026,6.8],[-35,11,.032,9.3],[40,-7,.02,4.4]]){
      const t=clamp(age/dur);
      if(t<1){if(t>.08)drop(c,13+dx*t,fall+dy*t-32*t*(1-t),size*.35)}
      else pool(c,13+dx,fall+dy,size*sqrt(s(0,.015,age-dur)),.42,-.16);
    }
  }
  if(p>.792){
    const h=s(.792,.862,p);
    ring(c,3,height,3.2*h,4*h,'#d38e00ca');
    ring(c,2,height-1,1*h,1.5*h,'#fffac7');
  }
  c.restore();
}
function pool(c,x,y,r,a,tilt){
  if(r<.1)return;
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(r,r*a);
  const lens=(x,y,scale,fill)=>{
    c.save();c.translate(x,y);c.scale(scale,scale);c.beginPath();c.moveTo(-1,.02);
    c.bezierCurveTo(-1,-.63,-.76,-1.1,-.18,-1);
    c.bezierCurveTo(.45,-.87,.83,-1.18,.98,-.19);
    c.bezierCurveTo(1.14,.61,.42,1.21,.04,.97);
    c.bezierCurveTo(-.5,.85,-.96,.9,-1,.02);
    c.fillStyle=fill;c.fill();c.restore()
  };
  lens(.05,.13,1.045,'#65360043');
  const grad=rgb(c.createLinearGradient(0,-1,0,1),[[0,'#99751bd9'],[.16,'#c88700db'],[.41,'#e5a600cd'],[.74,'#f6c304c7'],[.92,'#ffe25cd7'],[1,'#ab771cbb']]);
  lens(0,0,1,grad);
  ring(c,-.35,-.48,.275,.083,'#fffedee2');
  ring(c,-.77,-.12,.086,.076,'#fffcdacc');
  ring(c,.24,.63,.31,.054,'#fff8a899');
  c.restore();
}

function oil(c,plan,p,clock,diffuse){
  const {flowDelay:delay,flowStart:t0,span,target,position,scale}=plan;
  if(p<t0)return;
  const u=clamp((p-t0-delay)/span);
  const pt=target(u), gold=scale*7.8;
  c.save();
  if(u>0){
    diffuse(c,plan,p);
    const landing=(1-s(.799,.835,p))*s(0,.02,u);
    if(landing>0){
      c.globalAlpha=landing;
      ring(c,pt.x,pt.y,1.61*gold,gold*.91,'#b08209');
      ring(c,pt.x,pt.y-gold*.22,1.5*gold,gold*.82,'#f7c808');
      ring(c,pt.x-gold*.08,pt.y-gold*.32,gold*1.31,gold*.46,'#d99400');
      ring(c,pt.x+gold*.52,pt.y-gold*.42,gold*.52,gold*.13,'#fffdd9');
    }
    c.globalAlpha=1;
  }
  const behind=p-t0-span;
  if(behind<delay){
    // Parcels retain their horizontal momentum and accelerate vertically under gravity.
    const f0=clamp(behind/delay),f1=clamp((p-t0)/delay);
    let pts=[], radii=[];
    for(let j=0;j<=48;j++){
      let v=lerp(f0,f1,j/48),birth=p-delay*v,t=(birth-t0)/span;
      const lip=position(birth), end=target(t),my=lip.my;
      const fall=.225*v+.775*v*v;
      const x=lerp(lip.mx-2*lip.L/1289,end.x,v*(1.52-.52*v))+scale*.29*sin(16*v-5*clock)*v;
      const y=lerp(my-10*lip.L/1289,end.y,fall);
      const thickness=clamp((birth-t0)*460)*clamp((t0+span-birth)*350);
      pts.push({x,y});radii.push(gold*(1.08/sqrt(1+v*3.6))*(.78+.22*cos(v*6-clock*4)*.18)*(.26+.74*thickness));
    }
    function strand(l,r,color){
      c.beginPath();
      for(let i=0;i<pts.length;i++)c.lineTo(pts[i].x+radii[i]*l,pts[i].y);
      for(let i=pts.length-1;i>=0;i--)c.lineTo(pts[i].x+radii[i]*r,pts[i].y);
      c.closePath();c.fillStyle=color;c.fill();
    }
    strand(-1.22,1.22,'rgba(100,61,2,.89)');
    strand(-1.04,.91,'#d49a00');strand(-.89,.14,'#ffe025');
    strand(-.78,-.47,'#fffed3');strand(-.33,-.12,'#fff493');strand(.17,.55,'#ab6800');strand(.72,1,'#ffdd39');
    for(let i=1;i<pts.length;i+=1) {
      const phase=sin(i*.47-9*clock);
      if(phase>.78) ring(c,pts[i].x-radii[i]*.64,pts[i].y,radii[i]*.11,gold*.52,'#fffce7bb');
    }
    if(f1<1&&f1>.03)drop(c,pts[48].x,pts[48].y,gold*.99*min(1,f1*4));
    if(f0>0)drop(c,pts[0].x,pts[0].y,gold*.56);
  }
  if(behind>.008&&behind<delay*1.55){
    const k=clamp((behind-.008)/(delay*1.31)),lip=position(t0+span+.008);
    drop(c,lerp(lip.mx,pt.x+gold,k),lerp(lip.my,pt.y,k*k),gold*.69*(1-s(.89,1,k)));
  }
  c.restore();
}
function drop(c,x,y,r) {
  if(r<.02)return;
  let g=rgb(c.createRadialGradient(x-r*.32,y-r*.7,0,x,y,r*1.58),[[0,'#fffcc0'],[.17,'#ffe53a'],[.46,'#d18b00'],[.77,'#825309'],[1,'#fdda11']]);
  ring(c,x,y,r,r*1.54,g);ring(c,x-r*.4,y-r*.66,r*.24,r*.38,'#ffffff');
}
function create(photos,backdrops,make,host){
  const model=studio(photos,make);
  let pack,shadow,back,field,active,lastFade,lit,lastOpen=0,wetMap,viewW,viewH;
  if(host){
    const layer=(name)=>{
      const node=document.createElement('div');
      node.setAttribute('aria-hidden','true');node.className=name;host.append(node);return node;
    };
    field=layer('warm-layer');back=layer('table-layer');
    shadow=layer('soft-shadow');pack=layer('packshot');
    pack.append(model.art,model.cap);
    model.cap.className='cork';
    if(model.art!==model.body){
      model.art.addEventListener('webglcontextlost',e=>{
        e.preventDefault();model.lost();model.choose(active||0);model.art.replaceWith(model.body);
      });
    }
  }
  function preload(w,h){
    if(w===viewW&&h===viewH)return;
    const plan=layout(w,h,0,{});
    wetMap=crumb(plan,backdrops[plan.tall?1:0],make);
    viewW=w;viewH=h;
  }
  function render(c,w,h,res,p,yaw,clock,start){
    const plan=layout(w,h,p,start),{position,entry,scale,tx,ty,iw,ih,tall}=plan;
    const pos=position(p);
    const {a,mx,my,phi,L,open,alpha}=pos,f=L/1289;
    const glow=s(.035,.23,p)*(1-s(.22,.36,p));
    const under=1-s(0,.18,p);
    const lift=1-s(.22,.96,open);
    // One transform from the photograph to the screen, with no intermediate
    // low-resolution tile. The transform origin is the mouth of the bottle.
    if(alpha>0&&active!==yaw){model.choose(yaw);active=yaw}
    if(pack){
      const crop=tall?1:0;
      if(lastFade!==p||under>0){
        field.style.opacity=glow;back.style.opacity=entry;
        shadow.style.opacity=under*.82;pack.style.opacity=alpha;
        if(under>0)shadow.style.transform='translate3d('+start.x+'px,'+(start.y+start.l*.505)+'px,0) scale('+(start.l*.0068)+','+(start.l*.00122)+')';
        lastFade=p;
      }
      if(entry>0){
        if(lit!==crop){back.style.backgroundImage='url("'+backdrops[crop].src+'")';lit=crop}
        back.style.transform='translate3d('+tx+'px,'+ty+'px,0) scale('+(iw*scale/1000)+','+(ih*scale/1000)+')';
      }
      if(alpha>0){
        pack.style.transform='translate3d('+(mx-272)+'px,'+(my-69)+'px,0) rotate('+(-a)+'rad) scale('+f+','+(f*cos(phi))+')';
        if(lastOpen!==open){
          model.cap.style.transform='translateY('+(-open*326)+'px) rotate('+(-open*.09)+'rad)';
          model.cap.style.opacity=lift;lastOpen=open;
        }
      }
    }else{
      c.save();
      if(glow){c.globalAlpha=glow;c.fillStyle='#f7e7c7';c.fillRect(0,0,w,h)}
      if(entry>0){c.globalAlpha=entry;c.drawImage(backdrops[tall?1:0],tx,ty,iw*scale,ih*scale)}
      if(under>0){
        c.save();c.translate(start.x,start.y+.505*start.l);c.scale(start.l*.34,start.l*.061);
        c.fillStyle=rgb(c.createRadialGradient(0,0,0,0,0,1),[[0,'#3b1a0590'],[1,'#42250600']]);
        c.globalAlpha=.78*under;c.fillRect(-1,-1,2,2);c.restore();
      }
      if(alpha>0){
        c.globalAlpha=alpha;c.translate(mx,my);c.rotate(-a);c.scale(f,f*cos(phi));c.translate(-272,-69);
        c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
        c.drawImage(model.body,0,0);
        if(lift>0){c.translate(272,69-open*326);c.rotate(-open*.09);c.globalAlpha=alpha*lift;c.drawImage(model.cap,-272,-69)}
      }
      c.restore();
    }
    if(p>.06)preload(w,h);
    oil(c,plan,p,clock,wetMap);
    return pos;
  }
  render.preload=preload;
  return render;
}
// Cruise at a steady angular velocity, easing just at the edges.
function turn(value){
  const t=clamp(value),r=.15;
  if(t<r)return t*t/(2*r*(1-r));
  if(t>1-r)return 1-(1-t)*(1-t)/(2*r*(1-r));
  return (t-r/2)/(1-r);
}
function spin(t) {return turn((t-.38)/1.08)+turn((t-1.92)/1.08)+turn((t-3.43)/1.08)}
scope.Mescita={create,layout,s,spin,turn};
})(typeof module==='object'?module.exports:window);
