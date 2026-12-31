'use strict';
const $ = selector => document.querySelector(selector);
const root = $('#catalogo'), dialog = $('#viewer'), view = $('#modal-body');
const sections = {oli:'Oli e condimenti',confezioni:'Confezioni',spezie:'Sali e spezie'};
const phone = matchMedia('(max-width:750px)');
const icons = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const byId = Object.fromEntries(catalogo.map(x=>[x.id,x]));
const series = {
  'lattine-100':['#efdbad',[3,1,2,0]],
  'lattine-250':['#cdd9be',[2,0,7,3]],
  'lattine-500':['#e7ddbd',[0]],
  'lattine-1000':['#d4dfbd',[0]],
  'marasca-100':['#eed2bf',[4,1,3,2,0]],
  'marasca-250':['#cddde0',[8,6,7,0,2]],
  'spray-100':['#ecdfb5',[2,3,5,1,6]],
  'costolata-100':['#d4d8bd',[3,2,4,5,7]],
  'costolata-250':['#edcebc',[2,1,0,3,4]],
  'tonda-250':['#e5dcc5',[7,6,3,2,4]],
  'tonda-500':['#d6debf',[1,0,3,2,6]],
  'trio':['#e6d6bb',[0]],formati:['#e4dfc9',[0]],'confe-5':['#ccdabe',[0]],
  'confe-4':['#dad5c9',[0]],'confe-6':['#efd1bc',[0]],duo:['#d1dcbf',[3]],
  'macinino-piccolo':['#d1dfe4',[1,0,4,3,2]],
  'macinino-grande':['#eeddb8',[3,2,0,1,5]],lagrattina:['#d4ddbd',[0,5,1,2,4]]
};
let active=null, scrollTop=0;
const lines = (s)=>s.replace(/ (\d+ ml|\d+ litro|\d+|d’Autore|grande|piccolo)$/, ' <em>$1</em>');
const isMetal = d=>d.id.startsWith('lattine');
const largeTin = d=>d.id==='lattine-500'||d.id==='lattine-1000';
const isTonda = d=>d.id.startsWith('tonda');
const isPack = d=>d.type==='confezioni';
const wide = d=>isPack(d) && d.items[0].style;
const rounded = d => d.id==='tonda-250';
const escapeText = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Preview files use the same photographs; full-size files remain available in details.
const previews = {"foto/tonda-250-limone.webp":"foto/tonda-250-limone-anteprima.webp","foto/olio-al-limone.webp":"foto/olio-al-limone-anteprima.webp","foto/olio-al-peperoncino.webp":"foto/olio-al-peperoncino-anteprima.webp","foto/olio-al-basilico.webp":"foto/olio-al-basilico-anteprima.webp","foto/extravergine.webp":"foto/extravergine-anteprima.webp","foto/confe-4-x-20ml.webp":"foto/confe-4-x-20ml-anteprima.webp","foto/olio-al-tartufo-nero.webp":"foto/olio-al-tartufo-nero-anteprima.webp","foto/olio-aglio-peperoncino.webp":"foto/olio-aglio-peperoncino-anteprima.webp","foto/olio-al-tartufo-bianco.webp":"foto/olio-al-tartufo-bianco-anteprima.webp","foto/olio-all-aglio.webp":"foto/olio-all-aglio-anteprima.webp","foto/confe-3-tartufo-limone-porcino.webp":"foto/confe-3-tartufo-limone-porcino-anteprima.webp","foto/confe-6-x-20ml.webp":"foto/confe-6-x-20ml-anteprima.webp","foto/confe-3-peperoncino-aglio-basilico.webp":"foto/confe-3-peperoncino-aglio-basilico-anteprima.webp","foto/confe-5-x-10ml.webp":"foto/confe-5-x-10ml-anteprima.webp","foto/confe-3-peperoncino-extravergine-limone.webp":"foto/confe-3-peperoncino-extravergine-limone-anteprima.webp","foto/limone.webp":"foto/limone-anteprima.webp","foto/peperoncino.webp":"foto/peperoncino-anteprima.webp","foto/set-latta-3.webp":"foto/set-latta-3-anteprima.webp","foto/pizza.webp":"foto/pizza-anteprima.webp","foto/tartufo-nero.webp":"foto/tartufo-nero-anteprima.webp","foto/aglio-e-peperoncino.webp":"foto/aglio-e-peperoncino-anteprima.webp","foto/mediterraneo.webp":"foto/mediterraneo-anteprima.webp"};
const dimensions = {"foto/tonda-250-limone-anteprima.webp":[352,900],"foto/olio-al-limone-anteprima.webp":[351,900],"foto/olio-al-peperoncino-anteprima.webp":[351,900],"foto/olio-al-basilico-anteprima.webp":[351,900],"foto/extravergine-anteprima.webp":[351,900],"foto/confe-4-x-20ml-anteprima.webp":[825,1100],"foto/olio-al-tartufo-nero-anteprima.webp":[351,900],"foto/olio-aglio-peperoncino-anteprima.webp":[351,900],"foto/olio-al-tartufo-bianco-anteprima.webp":[351,900],"foto/olio-all-aglio-anteprima.webp":[351,900],"foto/confe-3-tartufo-limone-porcino-anteprima.webp":[825,1100],"foto/confe-6-x-20ml-anteprima.webp":[825,1100],"foto/confe-3-peperoncino-aglio-basilico-anteprima.webp":[825,1100],"foto/confe-5-x-10ml-anteprima.webp":[1100,733],"foto/confe-3-peperoncino-extravergine-limone-anteprima.webp":[825,1100],"foto/limone-anteprima.webp":[825,1100],"foto/peperoncino-anteprima.webp":[825,1100],"foto/set-latta-3-anteprima.webp":[1100,377],"foto/pizza-anteprima.webp":[825,1100],"foto/tartufo-nero-anteprima.webp":[825,1100],"foto/aglio-e-peperoncino-anteprima.webp":[825,1100],"foto/mediterraneo-anteprima.webp":[825,1100],"foto/latta-100-extravergine-piccola.webp":[516,516],"foto/latta-100-extravergine.webp":[1254,1254],"foto/latta-100-peperoncino-piccola.webp":[516,516],"foto/latta-100-peperoncino.webp":[1254,1254],"foto/latta-100-basilico-piccola.webp":[516,516],"foto/latta-100-basilico.webp":[1254,1254],"foto/latta-100-limone-piccola.webp":[516,516],"foto/latta-100-limone.webp":[1254,1254],"foto/latta-100-aglio-piccola.webp":[516,516],"foto/latta-100-aglio.webp":[1254,1254],"foto/latta-100-aglio-e-peperoncino-piccola.webp":[516,497],"foto/latta-100-aglio-e-peperoncino.webp":[1278,1230],"foto/latta-100-tartufo-nero-piccola.webp":[516,516],"foto/latta-100-tartufo-nero.webp":[1254,1254],"foto/latta-100-tartufo-bianco-piccola.webp":[516,516],"foto/latta-100-tartufo-bianco.webp":[1254,1254],"foto/latta-100-fungo-porcino-piccola.webp":[516,516],"foto/latta-100-fungo-porcino.webp":[1254,1254],"foto/latta-250-extravergine-piccola.webp":[500,720],"foto/latta-250-extravergine.webp":[1000,1440],"foto/latta-250-peperoncino-piccola.webp":[500,720],"foto/latta-250-peperoncino.webp":[1000,1440],"foto/latta-250-basilico-piccola.webp":[500,720],"foto/latta-250-basilico.webp":[1000,1440],"foto/latta-250-limone-piccola.webp":[500,720],"foto/latta-250-limone.webp":[1000,1440],"foto/latta-250-aglio-piccola.webp":[500,720],"foto/latta-250-aglio.webp":[1000,1440],"foto/latta-250-aglio-e-peperoncino-piccola.webp":[500,720],"foto/latta-250-aglio-e-peperoncino.webp":[1000,1440],"foto/latta-250-tartufo-nero-piccola.webp":[500,720],"foto/latta-250-tartufo-nero.webp":[1000,1440],"foto/latta-250-tartufo-bianco-piccola.webp":[500,720],"foto/latta-250-tartufo-bianco.webp":[1000,1440],"foto/latta-250-fungo-porcino-piccola.webp":[500,720],"foto/latta-250-fungo-porcino.webp":[1000,1440],"foto/marasca-100-extravergine-piccola.webp":[240,720],"foto/marasca-100-extravergine.webp":[600,1800],"foto/marasca-100-peperoncino-piccola.webp":[240,720],"foto/marasca-100-peperoncino.webp":[600,1800],"foto/marasca-100-basilico-piccola.webp":[240,720],"foto/marasca-100-basilico.webp":[600,1800],"foto/marasca-100-limone-piccola.webp":[240,720],"foto/marasca-100-limone.webp":[600,1800],"foto/marasca-100-aglio-piccola.webp":[240,720],"foto/marasca-100-aglio.webp":[600,1800],"foto/marasca-100-aglio-e-peperoncino-piccola.webp":[240,720],"foto/marasca-100-aglio-e-peperoncino.webp":[600,1800],"foto/marasca-100-tartufo-nero-piccola.webp":[240,720],"foto/marasca-100-tartufo-nero.webp":[600,1800],"foto/marasca-100-tartufo-bianco-piccola.webp":[240,720],"foto/marasca-100-tartufo-bianco.webp":[600,1800],"foto/marasca-100-fungo-porcino-piccola.webp":[240,720],"foto/marasca-100-fungo-porcino.webp":[600,1800],"foto/marasca-250-extravergine-piccola.webp":[180,720],"foto/marasca-250-extravergine.webp":[360,1440],"foto/marasca-250-peperoncino-piccola.webp":[180,720],"foto/marasca-250-peperoncino.webp":[360,1440],"foto/marasca-250-basilico-piccola.webp":[180,720],"foto/marasca-250-basilico.webp":[360,1440],"foto/marasca-250-limone-piccola.webp":[180,720],"foto/marasca-250-limone.webp":[360,1440],"foto/marasca-250-aglio-piccola.webp":[180,720],"foto/marasca-250-aglio.webp":[360,1440],"foto/marasca-250-aglio-e-peperoncino-piccola.webp":[180,720],"foto/marasca-250-aglio-e-peperoncino.webp":[360,1440],"foto/marasca-250-tartufo-nero-piccola.webp":[180,720],"foto/marasca-250-tartufo-nero.webp":[360,1440],"foto/marasca-250-tartufo-bianco-piccola.webp":[180,720],"foto/marasca-250-tartufo-bianco.webp":[360,1440],"foto/marasca-250-fungo-porcino-piccola.webp":[180,720],"foto/marasca-250-fungo-porcino.webp":[360,1440],"foto/spray-100-extravergine-piccola.webp":[180,690],"foto/spray-100-extravergine.webp":[360,1380],"foto/spray-100-peperoncino-piccola.webp":[180,690],"foto/spray-100-peperoncino.webp":[360,1380],"foto/spray-100-basilico-piccola.webp":[180,690],"foto/spray-100-basilico.webp":[360,1380],"foto/spray-100-limone-piccola.webp":[180,690],"foto/spray-100-limone.webp":[360,1380],"foto/spray-100-aglio-piccola.webp":[180,690],"foto/spray-100-aglio.webp":[360,1380],"foto/spray-100-aglio-e-peperoncino-piccola.webp":[180,690],"foto/spray-100-aglio-e-peperoncino.webp":[360,1380],"foto/spray-100-tartufo-nero-piccola.webp":[180,690],"foto/spray-100-tartufo-nero.webp":[360,1380],"foto/spray-100-tartufo-bianco-piccola.webp":[180,690],"foto/spray-100-tartufo-bianco.webp":[360,1380],"foto/spray-100-fungo-porcino-piccola.webp":[180,690],"foto/spray-100-fungo-porcino.webp":[360,1380],"foto/costolata-100-extravergine-piccola.webp":[180,724],"foto/costolata-100-extravergine.webp":[540,2172],"foto/costolata-100-peperoncino-piccola.webp":[180,724],"foto/costolata-100-peperoncino.webp":[540,2172],"foto/costolata-100-basilico-piccola.webp":[180,724],"foto/costolata-100-basilico.webp":[540,2172],"foto/costolata-100-limone-piccola.webp":[180,724],"foto/costolata-100-limone.webp":[540,2172],"foto/costolata-100-aglio-piccola.webp":[180,724],"foto/costolata-100-aglio.webp":[540,2172],"foto/costolata-100-aglio-e-peperoncino-piccola.webp":[180,724],"foto/costolata-100-aglio-e-peperoncino.webp":[540,2172],"foto/costolata-100-tartufo-nero-piccola.webp":[180,724],"foto/costolata-100-tartufo-nero.webp":[540,2172],"foto/costolata-100-tartufo-bianco-piccola.webp":[180,724],"foto/costolata-100-tartufo-bianco.webp":[540,2172],"foto/costolata-100-fungo-porcino-piccola.webp":[180,724],"foto/costolata-100-fungo-porcino.webp":[540,2172],"foto/costolata-250-extravergine-piccola.webp":[234,825],"foto/costolata-250-extravergine.webp":[624,2200],"foto/costolata-250-peperoncino-piccola.webp":[234,825],"foto/costolata-250-peperoncino.webp":[624,2200],"foto/costolata-250-basilico-piccola.webp":[234,825],"foto/costolata-250-basilico.webp":[624,2200],"foto/costolata-250-limone-piccola.webp":[234,825],"foto/costolata-250-limone.webp":[624,2200],"foto/costolata-250-aglio-piccola.webp":[234,825],"foto/costolata-250-aglio.webp":[624,2200],"foto/costolata-250-aglio-e-peperoncino-piccola.webp":[234,825],"foto/costolata-250-aglio-e-peperoncino.webp":[624,2200],"foto/costolata-250-tartufo-nero-piccola.webp":[234,825],"foto/costolata-250-tartufo-nero.webp":[624,2200],"foto/costolata-250-tartufo-bianco-piccola.webp":[234,825],"foto/costolata-250-tartufo-bianco.webp":[624,2200],"foto/costolata-250-fungo-porcino-piccola.webp":[234,825],"foto/costolata-250-fungo-porcino.webp":[624,2200],"foto/extravergine.webp":[548,1404],"foto/olio-al-peperoncino.webp":[599,1536],"foto/olio-al-basilico.webp":[599,1536],"foto/tonda-250-limone.webp":[600,1536],"foto/olio-all-aglio.webp":[599,1536],"foto/olio-aglio-peperoncino.webp":[599,1536],"foto/olio-al-tartufo-nero.webp":[599,1536],"foto/olio-al-tartufo-bianco.webp":[599,1536],"foto/olio-al-limone.webp":[599,1536],"foto/confe-4-x-20ml.webp":[1086,1448],"foto/confe-5-x-10ml.webp":[1536,1024],"foto/confe-6-x-20ml.webp":[1086,1448],"foto/confe-3-tartufo-limone-porcino.webp":[1086,1448],"foto/confe-3-peperoncino-aglio-basilico.webp":[1086,1448],"foto/confe-3-peperoncino-extravergine-limone.webp":[1086,1448],"foto/set-latta-3.webp":[1536,526],"foto/tartufo-nero.webp":[1086,1448],"foto/peperoncino.webp":[1086,1448],"foto/pizza.webp":[1086,1448],"foto/limone.webp":[1086,1448],"foto/aglio-e-peperoncino.webp":[1086,1448],"foto/mediterraneo.webp":[1086,1448],"foto/macinino-piccolo-sale-mediterraneo-piccola.webp":[224,742],"foto/macinino-piccolo-sale-mediterraneo.webp":[640,2120],"foto/macinino-piccolo-sale-rosa-dell-himalaya-piccola.webp":[224,742],"foto/macinino-piccolo-sale-rosa-dell-himalaya.webp":[640,2120],"foto/macinino-piccolo-sale-al-limone-piccola.webp":[224,742],"foto/macinino-piccolo-sale-al-limone.webp":[640,2120],"foto/macinino-piccolo-sale-al-peperoncino-piccola.webp":[224,742],"foto/macinino-piccolo-sale-al-peperoncino.webp":[640,2120],"foto/macinino-piccolo-pepe-nero-piccola.webp":[224,742],"foto/macinino-piccolo-pepe-nero.webp":[640,2120],"foto/macinino-piccolo-pepe-fantasy-piccola.webp":[224,742],"foto/macinino-piccolo-pepe-fantasy.webp":[640,2120],"foto/macinino-grande-sale-mediterraneo-piccola.webp":[224,784],"foto/macinino-grande-sale-mediterraneo.webp":[640,2240],"foto/macinino-grande-sale-rosa-dell-himalaya-piccola.webp":[224,784],"foto/macinino-grande-sale-rosa-dell-himalaya.webp":[640,2240],"foto/macinino-grande-sale-al-limone-piccola.webp":[224,784],"foto/macinino-grande-sale-al-limone.webp":[640,2240],"foto/macinino-grande-sale-al-peperoncino-piccola.webp":[224,784],"foto/macinino-grande-sale-al-peperoncino.webp":[640,2240],"foto/macinino-grande-pepe-nero-piccola.webp":[224,784],"foto/macinino-grande-pepe-nero.webp":[640,2240],"foto/macinino-grande-pepe-fantasy-piccola.webp":[224,784],"foto/macinino-grande-pepe-fantasy.webp":[640,2240],"foto/lagrattina-sale-mediterraneo-piccola.webp":[238,784],"foto/lagrattina-sale-mediterraneo.webp":[680,2240],"foto/lagrattina-sale-rosa-dell-himalaya-piccola.webp":[238,784],"foto/lagrattina-sale-rosa-dell-himalaya.webp":[680,2240],"foto/lagrattina-sale-al-limone-piccola.webp":[238,784],"foto/lagrattina-sale-al-limone.webp":[680,2240],"foto/lagrattina-sale-al-peperoncino-piccola.webp":[238,784],"foto/lagrattina-sale-al-peperoncino.webp":[680,2240],"foto/lagrattina-pepe-nero-piccola.webp":[238,784],"foto/lagrattina-pepe-nero.webp":[680,2240],"foto/lagrattina-pepe-fantasy-piccola.webp":[238,784],"foto/lagrattina-pepe-fantasy.webp":[680,2240],"foto/latta-500-extravergine-piccola.webp":[271,480],"foto/latta-1000-extravergine-piccola.webp":[273,480]};
// Error recovery is installed before the catalogue's first images are inserted.
const retryCounts=new WeakMap();
document.addEventListener('error',event=>{
 const img=event.target;
 if(!(img instanceof HTMLImageElement)||!img.dataset.lrFallback)return;
 const attempt=retryCounts.get(img)||0;
 if(attempt>=2)return;
 retryCounts.set(img,attempt+1);
 img.loading='eager';
 const fallback=img.dataset.lrFallback;
 const url=new URL(fallback,document.baseURI);
 if(attempt===1||img.src===url.href)url.searchParams.set('lr-retry','1');
 img.src=url.href;
},true);
const cachedSmall = new Map();
const idle = () => new Promise(resolve => {
  if ('requestIdleCallback' in window) requestIdleCallback(resolve,{timeout:300});
  else setTimeout(resolve,32);
});
const nearLoading = new IntersectionObserver(entries=>{
  for(const e of entries) if(e.isIntersecting){
    nearLoading.unobserve(e.target);
    e.target.loading='eager';
  }
},{rootMargin:'1100px 0px'});
let modelPromise;
// Reuse the catalogue's 250 ml Tonda profile and its matching label coordinates.
function smallPhoto(item) {
  if(!item.print) return Promise.resolve(item.file);
  if(cachedSmall.has(item.file)) return cachedSmall.get(item.file);
  const load = src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});
  modelPromise ||= load('foto/tonda-250.webp').catch(e=>{modelPromise=null;throw e;});
  const result=Promise.all([modelPromise,load(item.file)]).then(async ([model,img])=>{
    await idle();
    const surface=document.createElement('canvas'); surface.width=600; surface.height=1536;
    const c=surface.getContext('2d');
    c.fillStyle='#fff';c.fillRect(0,0,600,1536);
    c.drawImage(model,0,98,793,610,16,75,568,437);
    for(let y=512;y<766;y++){
      const t=Math.min(1,(y-512)/108), w=568+98*t*t*(3-2*t);
      c.drawImage(model,0,708+(y-512)*310/254,793,310/254,(600-w)/2,y,w,1);
    }
    const [left,seam,width,base]=item.print.split(' ').map(Number);
    c.drawImage(img,left-10,seam,width+20,base-seam,50-5000/width,766,500+10000/width,720);
    return new Promise(resolve=>surface.toBlob(b=>resolve(b?URL.createObjectURL(b):item.file),'image/png'));
  }).catch(()=>item.file);
  cachedSmall.set(item.file,result);
  return result;
}
const fitting = new IntersectionObserver(entries=>{
  for (const e of entries) if(e.isIntersecting){
    fitting.unobserve(e.target);
    const p=byId['tonda-250'].items[Number(e.target.dataset.small)];
    smallPhoto(p).then(url=>{if(e.target.isConnected){if(url.startsWith('blob:'))e.target.dataset.lrFallback=previews[p.file]||p.file;e.target.src=url;}});
  }
},{rootMargin:'900px 0px'});
function fit(el){
  el.querySelectorAll('img[data-small]').forEach(img=>fitting.observe(img));
  // All main/catalogue previews are requested immediately, at low priority.
  el.querySelectorAll('img[loading="lazy"]').forEach(img=>nearLoading.observe(img));
}
function photo(line,i,size,full=false,priority=false){
  const item=line.items[i];
  const kind=isMetal(line)&&!largeTin(line)?'metal':isTonda(line)?'tonda':isPack(line)?'pack':'clear';
  const ratio=isMetal(line)?'--ratio:'+(line.id==='lattine-100'?1.25:1.63)+';':'';
  const model=item.print?' data-small="'+i+'"':'';
  const truffle=line.id==='tonda-500'&&/^foto\/olio-al-tartufo-(nero|bianco)\.webp$/.test(item.file);
  const poster=truffle?item.file.replace('olio-al-','tonda-500-').replace('.webp','-lancio-piccola.webp'):null;
  const original=truffle?item.file.replace('olio-al-','tonda-500-').replace('.webp','-lancio.webp'):null;
  const src=truffle?(full?original:poster):(full?item.full:(previews[item.file]||item.file));
  const dim=truffle?(full?[599,1536]:[351,900]):dimensions[src];
  const intrinsic=dim?' width="'+dim[0]+'" height="'+dim[1]+'"':'';
  const alternative=truffle?(full?poster:original):(full?item.file:((src!==item.file)?item.file:(item.full||item.file)));
  const img='<img draggable="false" alt="" data-lr-fallback="'+alternative+'" src="'+src+'" decoding="async"'+intrinsic+' '+(full?'loading="eager"':priority?'loading="eager"':'loading="eager" fetchpriority="low"')+model+'>';
  return '<span class="item '+kind+(rounded(line)?' small':'')+'" style="--size:'+size+';'+ratio+(item.style||'')+'"><span class="cut">'+img+'</span></span>';
}
function size(line,mode,number) {
  const band=mode==='fasce', compact=band&&phone.matches, solo=mode==='solo';
  const pct=(h,w)=>'min('+h+'cqh,'+w+'cqw)';
  if(isPack(line)){
    const ratio=Number(line.items[0].style?.match(/ratio:(\d+)/)?.[1]||4)/Number(line.items[0].style?.match(/ratio:\d+\/(\d+)/)?.[1]||5);
    return pct(wide(line)?68:78,(band?(compact?50:52):85)/ratio);
  }
  if(largeTin(line)){
    const tall=line.id==='lattine-1000';
    // The 500 ml tin is displayed at 75% of the 1 L tin height.
    return solo?(tall?pct(86,100):pct(64.5,75)):pct(tall?80:70,62);
  }
  if(isMetal(line)){
    const little=line.id==='lattine-100';
    if(solo)return little?pct(66,92):pct(76,120);
    // One shared width, and a common baseline, for both tin heights.
    const ratio=little?1.25:1.63;
    return band?pct(44.5*ratio,(compact?24:18)*ratio):pct(46*ratio,39*ratio);
  }
  if(isTonda(line)){
    const adj=rounded(line)?.86:1;
    if(solo)return pct(86*adj,164);
    if(band)return pct(86*adj,compact?40:28);
    return pct(86*adj,67);
  }
  const widths={'marasca-100':.333,'marasca-250':.25,'spray-100':.261,'costolata-100':.249,'costolata-250':.284,'macinino-piccolo':.302,'macinino-grande':.286,'lagrattina':.304};
  const proportion={'marasca-100':.88,'costolata-100':.86,'macinino-piccolo':.85};
  return pct(86*(proportion[line.id]||1), (band?(compact?15.8:10.45):solo?64:27.2)/widths[line.id]);
}
function stage(line,mode,index=0,full=false){
  const [color,all]=series[line.id], solo=mode==='solo', band=mode==='fasce';
  const n=solo||isPack(line)||line.items.length===1?1:isMetal(line)?(band&&!phone.matches?3:2):band&&!phone.matches&&!isTonda(line)?5:3;
  const selection=solo?[index]:n===5?[all[3],all[0],all[1],all[2],all[4]]:all.slice(0,n);
  const h=size(line,mode,n);
  const tint=solo?line.items[index].color:color;
  return '<span class="stage group-'+n+'" style="--tint:'+tint+'"><span class="arrangement">'+selection.map(i=>photo(line,i,h,full,(!solo&&catalogo.indexOf(line)<3))).join('')+'</span></span>';
}

let locale='it';
const original=JSON.parse(JSON.stringify(catalogo));
const t=s=>locale==='it'?s:lingue[s]?.[locale==='en'?0:1]||s;
const spans=Array.from(document.querySelectorAll('[data-en]')).map(el=>[el,el.textContent]);
function language(code){
  locale=code;
  document.documentElement.lang=code;
  $('#short').textContent=code.toUpperCase();
  for(const [el,it] of spans)el.textContent=el.dataset[code]||it;
  $('#prodotti').setAttribute('aria-label',t('Prodotti'));
  $('.jump').setAttribute('aria-label',t('Catalogo'));
  $('.close').setAttribute('aria-label',t('Chiudi'));
  catalogo.forEach((line,i)=>{
    const source=original[i];
    for(const key of ['name','count','intro'])line[key]=t(source[key]);
    line.items.forEach((item,j)=>{
      item.name=t(source.items[j].name);
      item.contains=source.items[j].contains.map(t);
    });
  });
  draw();
  refresh();
}
function largeTinsCard(){
  const small=byId["lattine-500"], big=byId["lattine-1000"];
  const title=locale==="it"?"Lattina <em>500 ml e 1 litro</em>":escapeText(t("Lattina 500 ml e 1 litro"));
  const pictures=photo(small,0,"min(70cqh,40cqw)")+photo(big,0,"min(80cqh,46cqw)");
  return '<button class="line" id="lattine-500" data-line="lattine-grandi" aria-haspopup="dialog"><span class="stage group-2" style="--tint:#e7ddbd"><span class="arrangement">'+pictures+'</span></span><span class="legend"><span class="legends"><span class="title">'+title+'</span><span class="count">'+t("100% italiano")+'</span></span><span class="circle" aria-hidden="true" data-caption="'+t("Scopri")+'">'+icons("plus")+'</span></span></button>';
}
function card(line){
  const label=t(line.items.length===1?'Dettagli':'Scopri');
  return '<button class="line" id="'+line.id+'" data-line="'+line.id+'" aria-haspopup="dialog">'+stage(line,'fasce')+
    '<span class="legend"><span class="legends"><span class="title">'+lines(line.name)+'</span><span class="count">'+line.count+'</span></span><span class="circle" aria-hidden="true" data-caption="'+label+'">'+icons('plus')+'</span></span></button>';
}

function compareButton(context){
  return '<button class="compare-btn" data-compare="'+context+'">'+icons('compare')+t('Confronta i modelli')+'</button>';
}
function draw(){
  root.querySelectorAll('[data-small]').forEach(el=>fitting.unobserve(el));
  root.querySelectorAll('img').forEach(img=>nearLoading.unobserve(img));
  root.querySelectorAll(':scope>section').forEach(el=>el.remove());
  const desc=descrizioni.map(d=>d[['it','en','de'].indexOf(locale)]);
  for(const [type,name] of Object.entries(sections)){
    const id=type==='spezie'?'sali-e-spezie':type;
    const shortcut=type==='confezioni'?'':compareButton(type);
    const info=shortcut?'<p class="blurb">'+desc[type==='oli'?0:1]+'</p>':'';
    const extra=type==='spezie'?'<div class="other"><h3>'+t('Specialità alimentari')+'</h3><p>'+desc[2]+'</p></div>':'';
    const cards=catalogo.filter(x=>x.type===type&&x.id!=='lattine-1000').map(x=>x.id==='lattine-500'?largeTinsCard():card(x)).join('');
    root.insertAdjacentHTML('beforeend','<section id="'+id+'" aria-labelledby="'+id+'-title"><div class="intro"><div><p class="eyebrow">'+t('La selezione La Rocca')+'</p><h2 id="'+id+'-title">'+t(name)+'</h2></div><div class="tools">'+shortcut+'</div></div>'+info+'<div class="collection" data-type="'+type+'">'+cards+'</div>'+extra+'</section>');
  }
  fit(root);
}
phone.addEventListener('change',draw);
let selected=0;
function largeTinsListing(){
  active=byId['lattine-500'];
  const items=['lattine-500','lattine-1000'].map(id=>{
    const line=byId[id];
    return '<button class="variant" data-tin-format="'+id+'">'+stage(line,'solo',0)+'<span class="variant-name">'+escapeText(line.name)+'</span></button>';
  }).join('');
  view.innerHTML='<div class="listing large-tins-list"><p class="eyebrow">'+t('100% italiano')+'</p><div class="list-head"><h2 id="modal-title" tabindex="-1">'+t('Lattina 500 ml e 1 litro')+'</h2>'+compareButton('large-tins')+'</div><p class="description">'+t('Olio extra vergine di oliva 100% italiano')+'</p><div class="variants">'+items+'</div></div>';
  fit(view); dialog.scrollTop=0;
  if(dialog.open)$('#modal-title').focus({preventScroll:true});
}
function listing(line,restoreIndex) {
  const items=line.items.map((item,i)=>'<button class="variant" data-index="'+i+'">'+stage(line,'solo',i)+'<span class="variant-name">'+item.name+'</span></button>').join('');
  const explanation=line.intro?'<p class="description">'+line.intro+'</p>':'';
  view.innerHTML='<div class="listing"><p class="eyebrow">'+line.count+'</p><div class="list-head"><h2 id="modal-title">'+lines(line.name)+'</h2>'+(isPack(line)?'':compareButton('listing'))+'</div>'+explanation+'<div class="variants">'+items+'</div></div>';
  fit(view);
  if(restoreIndex!=null){
    dialog.scrollTop=scrollTop;
    view.querySelectorAll('.variant')[restoreIndex].focus({preventScroll:true});
  }else dialog.scrollTop=0;
}
function details(line,index) {
  const item=line.items[index], many=line.items.length>1;
  const name=many?item.name:line.name;
  const caption=many?line.name:line.count;
  const contents=isPack(line)?'<p>'+line.intro+'</p><ul>'+item.contains.map(t=>'<li>'+escapeText(t)+'</li>').join('')+'</ul>':'<p>'+item.contains.map(escapeText).join(' · ')+'</p>';

  selected=index;
  const subject=encodeURIComponent(t('Richiedi informazioni')+' · '+line.name+(many?' · '+item.name:''));
  const back=largeTin(line)?'<button class="back" data-large-tins>'+icons('griglia')+t('Tutti i formati')+'</button>':many?'<button class="back" data-return="'+index+'">'+icons('griglia')+t(isPack(line)?'Tutte le varianti':'Tutti i gusti')+'</button>':'';
  const pager=many?'<div class="pager"><button data-go="-1">‹ '+t('Precedente')+'</button><span>'+(index+1)+' / '+line.items.length+'</span><button data-go="1">'+t('Successiva')+' ›</button></div>':'';
  const shot='<div class="shot">'+stage(line,'solo',index,true)+'<button class="magnify circle" aria-label="'+t('Ingrandisci')+'">'+icons('lens')+'</button></div>';
  view.innerHTML='<div class="details">'+shot+'<div class="info"><p class="eyebrow">'+caption+'</p><h2 id="modal-title" tabindex="-1">'+name+'</h2>'+contents+
    (isPack(line)?'':compareButton(index))+
    '<a class="cta" href="mailto:romano.larocca@gmail.com?subject='+subject+'">'+icons('lettera')+t('Richiedi informazioni')+'</a>'+back+pager+'</div></div>';
  fit(view);
  dialog.scrollTop=0;
  if(dialog.open)$('#modal-title').focus({preventScroll:true});
}
root.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-compare')){
    const type=button.dataset.compare;
    openComparison(byId[type==='oli'?'lattine-100':'macinino-piccolo'],type);
    return;
  }
  if(button.dataset.line==='lattine-grandi'){largeTinsListing();dialog.showModal();return;}
  active=byId[button.dataset.line];
  if(!active)return;
  if(active.items.length>1)listing(active);else details(active,0);
  dialog.showModal();
  dialog.scrollTop=0;
});
dialog.addEventListener('click',e=>{
  if(e.target===dialog||e.target.closest('.close')){dialog.close();return}

  const shot=e.target.closest('.shot');
  if(shot){
    const big=shot.classList.toggle('big');
    shot.querySelector('button').setAttribute('aria-label',t(big?'Riduci':'Ingrandisci'));
    dialog.scrollTop=0;
    shot.scrollLeft=big?(shot.scrollWidth-shot.clientWidth)/2:0;
    shot.scrollTop=big?(shot.scrollHeight-shot.clientHeight)/2:0;
    return;
  }
  const go=e.target.closest('[data-go]');
  if(go){step(Number(go.dataset.go));return}
  const button=e.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-tin-format')){
    active=byId[button.dataset.tinFormat]; details(active,0);
  }else if(button.hasAttribute('data-large-tins')){
    largeTinsListing();
  }else if(button.hasAttribute('data-compare')){
    openComparison(active,button.dataset.compare);
  }else if(button.hasAttribute('data-resume')){
    resumeComparison();
  }else if(button.hasAttribute('data-index')){
    scrollTop=dialog.scrollTop;
    details(active,Number(button.dataset.index));
  }else if(button.hasAttribute('data-return'))listing(active,Number(button.dataset.return));
});
dialog.addEventListener('close',()=>{view.replaceChildren()});

function step(delta){details(active,(selected+delta+active.items.length)%active.items.length)}
dialog.addEventListener('keydown',e=>{
  if(view.querySelector('.pager')&&!view.querySelector('.big')&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();
    step(e.key==='ArrowLeft'?-1:1);
  }
});
// Matched product families open as pairs. Any two models with a shared flavour can be selected.
const pairs=[
  ['lattine-100','lattine-250'],['lattine-500','lattine-1000'],['marasca-100','marasca-250'],
  ['costolata-100','costolata-250'],['tonda-250','tonda-500'],
  ['macinino-piccolo','macinino-grande'],['marasca-100','spray-100'],
  ['macinino-grande','lagrattina']
];
// Relative visible height, photo aspect ratio, visible fraction, unprinted lower margin.
// Heights are illustrative and follow the existing paired photography.
const profiles={
  'lattine-100':[.364,1/1.25,1,0],
  'lattine-250':[.364*1.63/1.25,1/1.63,1,0],
  'lattine-500':[.65,320/566,1,0],
  'lattine-1000':[.65*647/566,368/647,1,0],
  'marasca-100':[.681,1/3,.933,.034],
  'marasca-250':[1,.25,.949,.028],
  'spray-100':[.818,360/1380,.956,.021],
  'costolata-100':[.85,540/2172,.949,.03],
  'costolata-250':[1,624/2200,.953,.026],
  'tonda-250':[.902,600/1536,.918,.034],
  'tonda-500':[1.1,599/1536,.918,.034],
  'macinino-piccolo':[.741,640/2120,.954,.023],
  'macinino-grande':[1,640/2240,.947,.027],
  'lagrattina':[1,680/2240,.947,.027]
};
let comparison;
function picker(key,label,options,selected) {
  const list=options.map(({value,name})=>'<option value="'+escapeText(value)+'"'+(value===selected?' selected':'')+'>'+escapeText(name)+'</option>').join('');
  return '<label class="picker" data-key="'+key+'"><span>'+escapeText(options.find(o=>o.value===selected).name)+'</span>'+icons('down')+'<select aria-label="'+label+'" name="'+key+'">'+list+'</select></label>';
}
function openComparison(line,source){
  const fromCard=/^\d+$/.test(source);
  const initial=Math.min(line.items.length-1,fromCard?Number(source):line.type==='oli'?3:0);
  comparison={ids:[...pairs.find(p=>p.includes(line.id))],taste:line.items[initial].name,source,type:line.type,scroll:dialog.scrollTop};
  const back=fromCard?t('Torna al prodotto'):source==='large-tins'?t('Tutti i formati'):source==='listing'?t('Tutti i gusti'):'';
  view.innerHTML='<div class="comparison"><p class="eyebrow">'+t(sections[line.type])+'</p>'+
    '<div class="compare-top"><h2 id="modal-title" tabindex="-1">' +t('Confronta i modelli')+'</h2><div class="taste-pick"></div></div>'+
    '<div class="stage pair-stage" aria-live="polite" aria-atomic="true"></div><div class="pick-models"></div>'+
    '<div class="pair-info">'+(back?'<button class="back" data-resume>'+icons('griglia')+back+'</button>':'')+
    '<span>' +t('Proporzioni indicative')+'</span></div></div>';
  renderComparison();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('#modal-title').focus({preventScroll:true});
}
function renderComparison(focus){
  const {type,ids,taste}=comparison;
  const models=ids.map(id=>byId[id]);
  const flavours=models[0].items.filter(f=>models[1].items.some(other=>other.name===f.name));
  const options=catalogo.filter(l=>l.type===type && l.items.some(f=>f.name===taste)).map(l=>({value:l.id,name:l.name}));
  const scene=view.querySelector('.pair-stage');
  const geometry=ids.map(id=>profiles[id]);
  const tallest=Math.max(...geometry.map(g=>g[0]));
  const widest=Math.max(...geometry.map(([h,ratio,visible])=>h*ratio/visible));
  const current=flavours.find(f=>f.name===taste);
  scene.style.setProperty('--tint',current.color);
  scene.querySelectorAll('img[data-small]').forEach(img=>fitting.unobserve(img));
  scene.innerHTML=models.map((line,i)=>{
    const idx=line.items.findIndex(item=>item.name===taste);
    const [h,,visible,inset]=geometry[i];
    const scale=h/visible;
    const size='min('+(scale/tallest*81)+'cqh,'+(scale/widest*39)+'cqw)';
    return '<span class="pair-model" style="--inset:'+(inset*100)+'%">'+photo(line,idx,size,true)+'</span>';
  }).join('')+'<span class="sr">'+escapeText(taste)+' · '+models.map(l=>l.name).join(' · ')+'</span>';
  const picks=view.querySelector('.pick-models');
  picks.innerHTML=ids.map((id,i)=>picker('model'+i,i?t('Modello a destra'):t('Modello a sinistra'),options,id)).join('');
  view.querySelector('.taste-pick').innerHTML='<span>' +t('Gusto')+'</span>'+picker('flavour',t('Gusto'),flavours.map(item=>({value:item.name,name:item.name})),taste);
  fit(scene);
  if(focus)view.querySelector('select[name="'+focus+'"]').focus({preventScroll:true});
}
view.addEventListener('change',e=>{
  const select=e.target.closest('.comparison select');
  if(!select)return;
  const {name,value}=select;
  const {ids}=comparison;
  if(name==='flavour')comparison.taste=value;
  else{
    const side=name==='model0'?0:1;
    if(value===ids[1-side])ids.reverse();
    else ids[side]=value;
  }
  renderComparison(name);
});
function resumeComparison(){
  const {source,scroll}=comparison;
  if(source==='large-tins')largeTinsListing();
  else if(source==='listing')listing(active);
  else details(active,Number(source));
  dialog.scrollTop=scroll;
  view.querySelector('.compare-btn')?.focus({preventScroll:true});
}

const nav=$('#nav'),toggle=$('#toggle'),hero=$('.hero'),flask=$('.flask'),heroArea=$('.scene');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function menu(open){
  nav.classList.toggle('show',open);
  toggle.setAttribute('aria-expanded',String(open));
}
document.addEventListener('click',e=>menu(toggle.contains(e.target)&&!nav.classList.contains('show')));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('show')){menu(false);toggle.focus()}
});
function highlight(selector,top){
  const links=Array.from(document.querySelectorAll(selector));
  let current=links.filter(a=>document.getElementById(a.hash.slice(1)).getBoundingClientRect().top<=top).pop();
  if(selector==='.nav a'&&innerHeight+scrollY>=document.documentElement.scrollHeight-2)current=links.at(-1);
  for(const a of links){
    if(current===a)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
let wait=false;
function refresh(){
  wait=false;
  const top=$('.top').offsetHeight;
  highlight('.nav a',top+65);
  highlight('.jump a',top+$('.jump').offsetHeight+65);
 const pos=hero.getBoundingClientRect();
 const delta=reduced.matches?0:Math.min(Math.max(0,(top-pos.top)/pos.height),1);
 flask.style.setProperty('--shift',(delta*21)+'px');
 flask.style.setProperty('--turn',(-delta*11)+'deg');
 flask.style.setProperty('--scale',1+delta*.052);
}
function onScroll(){if(!wait){wait=true;requestAnimationFrame(refresh)}}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);addEventListener('load',onScroll);
heroArea.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduced.matches)return;
 let rect=heroArea.getBoundingClientRect();
 flask.style.setProperty('--spin',(((e.clientX-rect.left)/rect.width-.5)*24)+'deg')
});
heroArea.addEventListener('pointerleave',()=>flask.style.removeProperty('--spin'));

$('#lang').addEventListener('change',e=>language(e.target.value));
language($('#lang').value);
function followAnchor(initial=false){
  const slug=location.hash.slice(1);
  if(!slug)return;
  const id=({spezie:'sali-e-spezie',macinini:'sali-e-spezie',results:'confezioni',fasce:'prodotti',griglia:'prodotti'})[slug]||aliases[slug]?.[0]||slug;
  const line=byId[id]||catalogo.find(l=>l.items.some(item=>item.id===id));
  if(line&&line.items){
    active=line;
    document.getElementById(largeTin(line)?'lattine-500':line.id)?.scrollIntoView({behavior:'instant',block:'center'});
    if(line.id==='lattine-500'&&id===line.id){largeTinsListing();if(!dialog.open)dialog.showModal();return;}
    const pos=line.items.findIndex(item=>item.id===id);
    if(pos>=0||line.items.length===1)details(line,Math.max(0,pos));else listing(line);
    if(!dialog.open)dialog.showModal();
  }else if(initial||id!==slug)document.getElementById(id)?.scrollIntoView({behavior:'instant'});
}
window.addEventListener('hashchange',()=>followAnchor());
followAnchor(true);
