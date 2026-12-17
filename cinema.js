(()=>{
const root=document.getElementById('cinema');
const el=id=>root.querySelector('#fg-'+id);
const node=(tag,cl='',text='')=>{const o=document.createElement(tag);if(cl)o.className=cl;if(text)o.textContent=text;return o};

const normalize=s=>String(s).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f\s.·，。、《》’'—/–-]/g,'').replace(/œ/g,'oe').replace(/臺/g,'台').replace(/電影/g,'电影').replace(/年代/g,'s');

const search=el('input'),tray=el('bands'),hits=el('hits'),timeline=el('index'),surface=root.querySelector('.lake');
const ns='http://www.w3.org/2000/svg';
for(let i=0;i<108;i++){
 const s=document.createElementNS(ns,'circle');
 s.setAttribute('cx',210+((i*157)%496));s.setAttribute('cy',65+14*Math.cos(i*.56)-i%7*4);
 s.setAttribute('r',.4+(i%11)/9);s.setAttribute('opacity',.23+i%8*.087);root.querySelector('#fd-snow').append(s)
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)');

const canvas=el('glass'),ctx=canvas.getContext('2d');
const style={size:8.5,glass:90,rain:65,wind:16};
const genre='新黑色电影';
// Browsing periods are fixed, independent of the dates of the owner's reviews.
const eras=[
 [1890,1919,['早期电影','默片']],
 [1920,1929,['德国表现主义','法国印象派','苏联蒙太奇','超现实主义电影']],
 [1930,1949,['中国左翼电影','法国诗意现实主义','经典好莱坞','黑色电影','意大利新现实主义']],
 [1950,1959,['印度平行电影','法国新浪潮','法国左岸派']],
 [1960,1969,['英国新浪潮','日本新浪潮','巴西新电影','捷克斯洛伐克新浪潮','非洲独立电影','新好莱坞','第三电影','伊朗新浪潮']],
 [1970,1989,['新德国电影',genre,'香港新浪潮','台湾新电影','中国第五代']],
 [1990,1999,['新酷儿电影','道格玛95','中国第六代']],
 [2000,2009,['韩国新电影','罗马尼亚新浪潮','希腊怪浪潮']],
 [2010,2099,['慢电影','桌面电影','独立动画']]
];
const labels=eras.flatMap(era=>era[2]),key='FayD.cinema.visible.v1';
let picked=new Set(labels.slice(2)),draft=null,cards=[],drawing=0;
try{
 const saved=JSON.parse(localStorage.getItem(key));
 if(Array.isArray(saved)&&saved.includes(genre))picked=new Set(labels.filter(t=>saved.includes(t)));
}catch{}

function year(from,to){
 const t=node('time'),now=to===2099;
 t.setAttribute('aria-label',from+' 年至'+(now?'今':to+' 年'));
 t.append(node('span','',String(from)),node('i'));
 if(now)t.append(node('span','now','至今'));
 else if(from===1890)t.append(node('span','century',String(to)));
 else t.append(node('span','wide',String(to)),node('span','narrow',String(to).slice(-2)));
 return t
}
function button(text,cl,action){
 const b=node('button',cl,text);b.type='button';b.onclick=action;return b
}

// The rain lives between the lake and the type, outside the buttons' clipping boxes.
const veil=el('rain'),water=veil.getContext('2d');
let shower=false,frame=0,visible=true,streaks=[],level=0,previous=0,sw=0,sh=0;
const random=(a,b)=>a+(b-a)*Math.random();
const clamp01=n=>Math.max(0,Math.min(1,n));
const sprite=document.createElement('canvas');
sprite.width=18;sprite.height=84;
const brush=sprite.getContext('2d');
if(brush){
 const stream=brush.createLinearGradient(0,0,0,78);
 stream.addColorStop(0,'rgba(129,198,224,0)');
 stream.addColorStop(.56,'rgba(105,184,218,.50)');
 stream.addColorStop(.94,'rgba(70,143,184,.88)');
 stream.addColorStop(1,'rgba(111,191,221,.32)');
 brush.fillStyle=stream;
 brush.beginPath();brush.moveTo(9,0);brush.lineTo(12.3,77);brush.lineTo(7.7,77);brush.fill();
 brush.translate(-3,-2);brush.globalAlpha=.92;
 brush.fillStyle='white';brush.beginPath();brush.moveTo(11,8);brush.lineTo(11,76);brush.lineTo(8.7,76);brush.fill();
 brush.fillStyle='#73bbdc';brush.beginPath();brush.ellipse(12.2,78,3.6,5.7,0,0,2*Math.PI);brush.fill();
 brush.fillStyle='white';brush.beginPath();brush.ellipse(11.4,77,2.4,3.3,0,0,2*Math.PI);brush.fill()
}
function wake(){
 if(!frame&&water&&brush&&visible&&!document.hidden&&!reduce.matches&&(shower||streaks.length||level>0)){
   veil.hidden=false;frame=requestAnimationFrame(rainFrame)
 }
}
function rest(){
 cancelAnimationFrame(frame);frame=0;previous=level=0;streaks=[];veil.hidden=true;
 if(water)water.clearRect(0,0,sw,sh)
}
function weather(on){
 shower=on;
 if(!on)streaks.length=0;
 wake()
}
function sprinkle(target,pressed){
 if(!water||!visible||reduce.matches||document.hidden||!target)return;
 const box=target.getBoundingClientRect(),lake=surface.getBoundingClientRect();
 if(!box.width||!box.height)return;
 const x=box.left-lake.left,y=box.bottom-lake.top-4;
 const count=pressed?12:6,start=performance.now();
 for(let i=0;i<count;i++){
   const main=i===0;
   streaks.push({x:x+box.width*(main ? .50 : (i+random(-.2,.8))/count),
     y:y+(main?0:random(-4,4)),start:start+(main?0:random(0,pressed?410:240)),
     life:main?225:random(205,370),height:main?64:random(35,78),
     radius:main?Math.min(pressed?39:23,box.width*.45):i%4===1?random(7,13):0,
     power:(pressed?1:.77)*(main?1:random(.53,.94)),main})
 }
 if(streaks.length>60)streaks.splice(0,streaks.length-60);
 wake()
}
function trail(x,y,size,alpha,angle){
 water.save();water.globalAlpha=alpha;
 water.translate(x,y);water.rotate(angle);
 water.drawImage(sprite,-2.65*size,-22*size,5.3*size,24*size);
 water.restore()
}
function ring(x,y,r,age,alpha){
 const a=clamp01(age),radius=(1-Math.pow(1-a,2.15))*r+.45;
 water.save();water.translate(x,y);water.globalAlpha=alpha*(1-a)*(1-a*.25);
 water.lineWidth=1;water.strokeStyle='#5ca2c7';
 water.beginPath();water.ellipse(0,0,radius,radius*.17+.35,0,0,2*Math.PI);water.stroke();
 water.strokeStyle='#fff';water.lineWidth=1.25;
 water.beginPath();water.ellipse(0,-.8,radius,radius*.17+.35,0,0,2*Math.PI);water.stroke();
 if(a>.15&&r>16){
   const inner=radius*(a-.15)*.95;
   water.globalAlpha*=.64;water.strokeStyle='#5ca2c7';water.lineWidth=.85;
   water.beginPath();water.ellipse(0,.3,inner,inner*.16+.3,0,0,2*Math.PI);water.stroke()
 }
 if(a<.41&&r>15){
   const u=a/.41;
   for(const side of [-1,1]){
     const dx=side*(u*11+.3),dy=-4*u*(1-u)*(side<0?6:9);
     water.fillStyle='#76b3d1';water.beginPath();water.arc(dx,dy,1.55-u*.8,0,Math.PI*2);water.fill();
     water.fillStyle='#fff';water.beginPath();water.arc(dx-.25,dy-.6,.9-u*.5,0,Math.PI*2);water.fill()
   }
 }
 water.restore()
}
// Staggered trajectories at different depths, with a light breeze over the lake.
const mist=Array.from({length:180},(_,i)=>({x:Math.random(),y:Math.random(),phase:Math.random(),
 depth:random(.4,1.09),speed:random(.78,1.12),land:i%9===1,far:i%4===0}));
function rainFrame(now){
 frame=0;
 if(!visible||reduce.matches||document.hidden||!surface.isConnected){rest();return}
 const dt=previous?Math.min(65,now-previous):17;previous=now;
 level=clamp01(level+(shower?dt/420:-dt/360));
 if(!level&&!streaks.length){rest();return}
 const w=surface.clientWidth,h=surface.clientHeight;
 if(!w||!h){rest();return}
 if(w!==sw||h!==sh){
   sw=w;sh=h;
   const dpi=Math.min(devicePixelRatio||1,2,Math.sqrt(2400000/(w*h)));
   veil.width=Math.round(w*dpi);veil.height=Math.round(h*dpi);
   water.setTransform(veil.width/w,0,0,veil.height/h,0,0)
 }
 water.clearRect(0,0,w,h);
 const angle=style.wind*Math.PI/180+.031*Math.sin(now/2400);
 const n=Math.min(mist.length,Math.round(w*h/3750*style.rain/100));
 if(level)for(let i=0;i<n;i++){
   const m=mist[i],phase=now*.00075*m.speed+m.phase,cycle=Math.floor(phase),p=phase-cycle;
   const endX=((m.x+cycle*.38197)%1)*(w+60)-54;
   const endY=m.land&&i%2===1?randomLake(i,cycle):((m.y+cycle*.61803)%1)*(h+150);
   const t=p/(m.land ? .68 : 1),distance=(1-t)*(105+145*m.depth);
   const a=angle+(m.depth-.7)*.07;
   if(t<=1){
     const fade=clamp01(t*6)*(m.land?1:clamp01((1-t)*5));
     trail(endX+distance*Math.tan(a),endY-distance,m.depth,level*fade*(m.far ? .37 : .75),a)
   }else if(m.land)ring(endX,endY,7+13*m.depth,(p-.68)/.32,.58*level)
 }
 for(const d of streaks){
   const t=(now-d.start)/d.life;
   if(t<0)continue;
   if(t<=1){
     const left=d.height*(1-t)*(.85+.15*t);
     trail(d.x+left*Math.tan(angle),d.y-left,d.main?1.12:.77,clamp01(6*t)*d.power,angle)
   }else if(d.radius){
     const age=(now-d.start-d.life)/(d.main?710:440);
     if(age<1)ring(d.x,d.y,d.radius,age,d.power)
   }
 }
 streaks=streaks.filter(d=>now<d.start+d.life+(d.radius?(d.main?710:440):0));
 wake()
}
function randomLake(i,k){return 64+((i*.4991+k*.613)%1)*33}
const rainTarget='#fg-edit,.tag:enabled,#fg-editor button,.jump';
surface.addEventListener('pointerover',e=>{
 if(e.pointerType==='touch')return;
 const b=e.target.closest(rainTarget);
 if(b&&!b.contains(e.relatedTarget))sprinkle(b,false)
});
surface.addEventListener('focusin',e=>{
 if(e.target.matches(rainTarget)&&e.target.matches(':focus-visible'))sprinkle(e.target,false)
});
surface.addEventListener('click',e=>{
 const b=e.target.closest('.tag:enabled,#fg-edit,#fg-all,#fg-none,.jump');
 if(b)sprinkle(b,true)
},true);
document.addEventListener('visibilitychange',()=>document.hidden?rest():wake());
reduce.addEventListener('change',()=>reduce.matches?rest():wake());
if(typeof IntersectionObserver==='function'){
 const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visible?wake():rest()});
 watch.observe(surface)
}
// A single surface of changing thickness. Luminance and reflections follow its normal.
function scheduleGlass(){
 if(!drawing)drawing=requestAnimationFrame(drawGlass)
}
function drawGlass(){
 drawing=0;
 if(timeline.hidden||surface.hidden||!ctx)return;
 const base=canvas.getBoundingClientRect(),H=base.height;
 if(!H||!cards.length)return;
 const nodes=cards.map((c,i)=>{
   const b=c.date.getBoundingClientRect();
   return {y:b.top+b.height*.5-base.top, r:style.size*([.89,1.01,.95,1.06,.9,1,.95,1.03][i%8])*(c.tags.includes(genre)&&!draft?1.12:1)}
 });
 const dpr=Math.max(1.5,Math.min(devicePixelRatio||1,2.5)),w=Math.round(40*dpr),h=Math.round(H*dpr);
 if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
 ctx.setTransform(1,0,0,1,0,0);
 const img=ctx.createImageData(w,h),pix=img.data;
 const bell=x=>Math.exp(-x*x);
 const first=nodes[0].y-22,last=nodes[nodes.length-1].y+19;
 let k=0;
 for(let iy=0;iy<h;iy++){
   const y=(iy+.5)*H/h;
   if(y<first||y>last)continue;
   while(k+1<nodes.length&&y>(nodes[k].y+nodes[k+1].y)*.5)k++;
   const bead=nodes[k],dy=y-bead.y;
   const throat=1.48+.19*Math.cos(y/26);
   const reach=bead.r*(dy<0?1.08:.9);
   const v=dy/reach,p=Math.abs(v),bump=Math.exp(-Math.pow(p,2.45));
   const r=throat+(bead.r-throat)*bump;
   const slope=-(bead.r-throat)*bump*2.45*Math.sign(v)*Math.pow(p,1.45)/reach;
   const fade=Math.min(1,(y-first)/13,(last-y)/12)*style.glass/100;
   const shift=.45*Math.sin(y/38)+.48*bump;
   const lo=Math.max(0,Math.floor((20+shift-r-1)*w/40)),hi=Math.min(w,Math.ceil((20+shift+r+10)*w/40));
   for(let ix=lo;ix<hi;ix++){
     const x=(ix+.5)*40/w-20-shift,u=x/r,a=Math.abs(u),j=(iy*w+ix)*4;
     if(a>1){
       const s=bell((x-r-1.3)/(2.2+1.2*bump))*(.09+.1*bump);
       pix[j]=86;pix[j+1]=154;pix[j+2]=187;pix[j+3]=255*fade*s;continue
     }
     const z=Math.sqrt(Math.max(0,1-u*u)),ny=-slope/Math.sqrt(1+slope*slope);
     const nx=u*Math.sqrt(1-ny*ny),nz=z*Math.sqrt(1-ny*ny);
     const l=Math.max(0,-.48*nx-.49*ny+.727*nz);
     const glint=Math.pow(l,23)*1.4+bell((nx+.61)*7)*(.62-.26*ny)+bell((u-.83)*12)*.57;
     const caustic=bell((ny-.57)*6)*bell((u-.02)*1.3)+bell((u+.04)*3.6)*.27;
     const ice=Math.min(1,.25+.2*nz-.23*ny-.24*nx+glint+caustic);
     pix[j]=94+161*ice;pix[j+1]=159+96*ice;pix[j+2]=196+59*ice;
     pix[j+3]=255*fade*Math.min(1,.38+.29*a+.38*glint+.49*caustic+.08*bump)*Math.min(1,(r-Math.abs(x))*dpr+.15)
   }
 }
 ctx.putImageData(img,0,0);
 ctx.setTransform(w/40,0,0,h/H,0,0);
 for(const {y,r} of nodes){
   const x=20+.45*Math.sin(y/38);
   const light=ctx.createRadialGradient(x-r*.34,y-r*.47,.1,x-r*.34,y-r*.47,r*.97);
   light.addColorStop(0,'#ffffffef');light.addColorStop(.31,'#ffffffa6');light.addColorStop(1,'#ffffff00');
   ctx.fillStyle=light;ctx.fillRect(x-r*1.5,y-r*1.5,3*r,3*r);
   ctx.fillStyle='rgba(255,255,255,.96)';ctx.beginPath();ctx.ellipse(x-.44*r,y-.48*r,r*.24,r*.12,-.83,0,2*Math.PI);ctx.fill();
   ctx.beginPath();ctx.arc(x+.32*r,y+.37*r,r*.112,0,Math.PI*2);ctx.fill()
 }
}
const layout=new ResizeObserver(scheduleGlass);layout.observe(tray);layout.observe(timeline);

function syncPicker(){
 for(const b of tray.querySelectorAll('button'))b.setAttribute('aria-pressed',String(draft.has(b.dataset.tag)));
 el('save').textContent='完成 · '+draft.size;
 el('live').textContent='已选择 '+draft.size+' 个标签';
}
function buildIndex(){
 el('tools').hidden=!!draft;
 el('editor').hidden=el('tip').hidden=!draft;
 cards=[];tray.replaceChildren();
 for(const [from,to,group] of eras){
   const tags=group.filter(t=>draft||picked.has(t));
   if(!tags.length)continue;
   const row=node('div','era'),date=year(from,to),list=node('div','tagrow');
   for(const t of tags){
     const locked=t!==genre;
     const b=button(t,'tag',()=>{
       if(draft){
         if(locked){
           if(draft.has(t))draft.delete(t);else draft.add(t);
           syncPicker();
         }
       }else if(!locked)location.hash='neo-noir';
     });
     b.dataset.tag=t;
     if(draft){
       const drop=node('span','dew');drop.setAttribute('aria-hidden','true');b.prepend(drop);
       if(!locked){b.disabled=true;b.setAttribute('aria-label',t+'，固定显示')}
     }else if(locked){
       b.disabled=true;
       const icon=node('i','lock');icon.setAttribute('aria-hidden','true');
       b.append(icon);b.setAttribute('aria-label',t+'，尚未开放');
     }else{
       b.classList.add('available');
       const arrow=node('span','',' ↗');arrow.setAttribute('aria-hidden','true');b.append(arrow);
     }
     list.append(b);
   }
   row.append(date,list);tray.append(row);cards.push({date,tags});
 }
 if(draft)syncPicker();
 findMovies();scheduleGlass();
}
function edit(){draft=new Set(picked);buildIndex();el('all').focus({preventScroll:true});weather(true)}
function finish(apply){
 if(apply){
   picked=draft;
   try{localStorage.setItem(key,JSON.stringify([...picked]))}catch{}
 }
 draft=null;weather(false);buildIndex();el('edit').focus({preventScroll:true});
}
el('edit').onclick=edit;
el('all').onclick=()=>{draft=new Set(labels);syncPicker()};
el('none').onclick=()=>{draft=new Set([genre]);syncPicker()};
el('save').onclick=()=>finish(true);el('cancel').onclick=()=>finish(false);

// Reference films are separate from personal writing. CMS records add the owner's own notes.
const classics=[
 {slug:'mulholland-drive',title:'穆赫兰道',english:'Mulholland Dr.',year:'2001',director:'大卫·林奇',
  keys:'梦境 身份 好莱坞 悬疑 心理惊悚 洛杉矶 失忆大道 穆荷兰大道 穆荷蘭大道 David Lynch Mulholland Drive 蓝盒子',
  lens:'在好莱坞的梦里，寻找一个人，渐渐变成了辨认自己。'},
 {slug:'blue-velvet',title:'蓝丝绒',english:'Blue Velvet',year:'1986',director:'大卫·林奇',
  keys:'小镇 犯罪 心理惊悚 悬疑 欲望 蓝色天鹅绒 David Lynch',
  lens:'镜头从白栅栏和红玫瑰移向草丛里的昆虫。这个小镇的秘密，早在第一场戏里就有了声音。'},
 {slug:'chinatown',title:'唐人街',english:'Chinatown',year:'1974',director:'罗曼·波兰斯基',
  keys:'悬疑 犯罪 侦探 洛杉矶 Roman Polanski',
  lens:'侦探受雇调查婚外情，却查到了洛杉矶的水权交易。'},
 {slug:'long-goodbye',title:'漫长的告别',english:'The Long Goodbye',year:'1973',director:'罗伯特·奥特曼',
  keys:'侦探 马洛 洛杉矶 罗伯特·阿尔特曼 Robert Altman 雷蒙德·钱德勒',
  lens:'马洛深夜送朋友去墨西哥，回家时，警探已在等他。'},
 {slug:'blade-runner',title:'银翼杀手',english:'Blade Runner',year:'1982',director:'雷德利·斯科特',
  keys:'科幻 复制人 德卡德 洛杉矶 Ridley Scott 银翼杀手1982',
  lens:'追捕复制人的侦探，凭什么确信自己是人？'}
];
const tidy=(value,limit=160)=>typeof value==='string'?Array.from(value.trim()).slice(0,limit).join(''):'';
function posterPath(path){
 const raw=tidy(path,1024),relative=raw.replace(/^\/?(?:FayD\/)?uploads\//,'');
 if(relative===raw||!/\.(?:jpg|jpeg|png|webp|avif|gif)$/i.test(relative))return '';
 try{
   const parts=relative.split('/').map(decodeURIComponent);
   if(parts.some(s=>!s||s==='.'||s==='..'||/[\\/\x00-\x1f]/.test(s)))return '';
   return 'uploads/'+parts.map(encodeURIComponent).join('/');
 }catch{return ''}
}
function catalogue(entries){
 const films=classics.map(x=>({...x,noir:true}));
 for(const entry of entries){
   const title=tidy(entry?.title);
   if(!title)continue;
   const year=tidy(String(entry.year??''),4);
   const original=films.find(f=>f.lens&&!f.personal&&(!year||year===f.year)&&
     [f.title,f.english,...(f===films[0]?['Mulholland Drive','穆荷兰大道','失忆大道']:[])].some(n=>normalize(n)===normalize(title)));
   const f=original||{title,noir:entry.genre==='neo-noir',slug:'journal-'+films.length};
   f.personal=true;
   f.director=tidy(entry.director)||f.director||'';
   f.english=tidy(entry.english)||f.english||'';
   f.year=year||f.year||'';
   f.keys=[f.keys,tidy(entry.keywords,360)].filter(Boolean).join(' ');
   f.note=tidy(entry.note,50000);f.poster=posterPath(entry.poster);
   f.face=['kai','hei'].includes(entry.face)?entry.face:'song';
   f.position=entry.position==='last'?'last':'first';
   if(!original)films.push(f);
 }
 for(const f of films){
   const decade=/^\d{4}$/.test(f.year)?f.year.slice(0,3)+'0s':'';
   f.index=normalize([f.title,f.english,f.director,f.year,decade,f.keys,f.noir?'新黑色电影|Neo-Noir':''].join('|'));
 }
 return films;
}
let records=catalogue([]),lastData='[]',request=0;
function personalContent(f){
 const personal=node('div','reading');personal.dataset.side=f.position;
 if(f.poster){
   const img=new Image();img.alt=f.title+' 海报';img.loading='lazy';img.onerror=()=>img.remove();img.src=f.poster;
   personal.append(img);
 }
 if(f.note){
   const copy=node('div','note',f.note);copy.dataset.face=f.face;personal.append(copy);
 }
 return personal;
}
function film(f){
 const d=node('details','entry'),head=node('summary'),txt=node('span');
 d.dataset.slug=f.slug;
 txt.append(node('strong','',f.title),node('small','',[f.director,f.note?'有手记':''].filter(Boolean).join(' · ')));
 head.append(node('time','',f.year||'—'),txt);
 const info=node('div','extra');
 if(f.english)info.append(node('em','',f.english));
 if(f.poster||f.note)info.append(personalContent(f));
 if(f.noir){
   const link=node('a','more','新黑色电影 ↗');link.href='#neo-noir/'+f.slug;info.append(link);
 }else if(!info.childNodes.length)info.append(node('span','',f.keys||'暂无手记'));
 d.append(head,info);return d;
}
function findMovies(){
 const query=search.value.trim(),show=!!query;
 el('edit').hidden=show;el('clear').hidden=!show;
 el('legend').hidden=show||!!draft;el('notes').hidden=!!draft||!records.some(f=>f.personal);
 timeline.hidden=show;hits.hidden=!show;hits.replaceChildren();
 if(!show){if(!draft)el('live').textContent='';scheduleGlass();return}
 const terms=query.split(/[\s，,、×]+/).map(normalize).filter(Boolean);
 const full=normalize(query),rank=f=>[f.title,f.english].map(normalize).includes(full)?0:1;
 const matches=terms.length?records.filter(f=>terms.every(s=>f.index.includes(s))).sort((a,b)=>rank(a)-rank(b)):[];
 for(const f of matches)hits.append(film(f));
 if(!matches.length)hits.append(node('div','nothing','没有匹配的电影'));
 el('live').textContent='匹配到 '+matches.length+' 部电影';
}
function clear(){search.value='';findMovies();search.focus({preventScroll:true})}
el('clear').onclick=clear;
search.oninput=e=>{if(!e.isComposing)findMovies()};search.oncompositionend=findMovies;

// The four reference films and the owner's CMS entries are separate collections.
const noir=el('noir'),sample=el('sample'),reviews=el('list');
const track=noir.querySelector('.track'),choices=[...track.querySelectorAll('button')];
const closeup=noir.querySelector('.closeup'),sources=noir.querySelector('.sources-toggle');
const bibliography=noir.querySelector('.references');
sources.onclick=()=>{
 bibliography.hidden=!bibliography.hidden;
 sources.setAttribute('aria-expanded',String(!bibliography.hidden));
};
function selectFilm(slug,animate=false){
 const f=records.find(item=>item.slug===slug&&item.lens);
 if(!f)return;
 const from=choices.findIndex(b=>b.getAttribute('aria-pressed')==='true');
 const to=choices.findIndex(b=>b.dataset.slug===slug);
 choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.slug===slug)));
 closeup.querySelector('.en').textContent=f.english;
 closeup.querySelector('p').textContent=f.lens;
 if(animate&&!reduce.matches&&from!==to){
   track.querySelector('.runlet')?.remove();
   if(from>=0&&to>=0){
     const drop=node('i','runlet');drop.setAttribute('aria-hidden','true');
     drop.style.setProperty('--start',(from+.5)*100/choices.length+'%');
     drop.style.setProperty('--finish',(to+.5)*100/choices.length+'%');
     drop.addEventListener('animationend',()=>drop.remove(),{once:true});
     track.append(drop);
   }
   closeup.classList.remove('turn');
   void closeup.offsetWidth;
   closeup.classList.add('turn');
 }
}
choices.forEach(b=>b.onclick=()=>selectFilm(b.dataset.slug,true));
function review(f){
 const wrapper=node('section','personal-film');
 wrapper.dataset.slug=f.slug;
 const title=node('h3','movie-title');
 if(f.english){
   const name=node('span','en',f.english);name.lang='en';title.append(name);
 }
 title.append(node('span','cn',f.title),node('span','director',[f.year,f.director].filter(Boolean).join('　')));
 wrapper.append(title,personalContent(f));
 return wrapper;
}
function setupNoir(){
 const shower=noir.querySelector('.shower');
 function fit(){shower.style.setProperty('--drop',shower.offsetHeight+27+'px')}
 for(let i=0;i<73;i++){
   const streak=node('i'),depth=Math.random();
   streak.style.setProperty('--x',random(0,137)+'%');
   streak.style.setProperty('--length',7+depth*21+'px');
   streak.style.setProperty('--opacity',.14+depth*.48);
   streak.style.setProperty('--duration',9-depth*5+'s');
   streak.style.setProperty('--delay',-Math.random()*12+'s');
   shower.append(streak);
 }
 fit();
 if('ResizeObserver' in window)new ResizeObserver(fit).observe(shower);
 if('IntersectionObserver' in window){
   const reveal=new IntersectionObserver(entries=>{
     for(const entry of entries){
       if(!entry.isIntersecting||entry.intersectionRatio<.09||noir.hidden)continue;
       if(!reduce.matches)entry.target.classList.add('unfold');
       reveal.unobserve(entry.target);
     }
   },{threshold:[.09]});
   noir.querySelectorAll('.still').forEach(part=>reveal.observe(part));
 }
}
let noirReady=false;
function showFilms(){
 const open=new Set([...root.querySelectorAll('details[open]')].map(d=>d.dataset.slug));
 const writing=records.filter(f=>f.noir&&f.personal);
 reviews.replaceChildren(...writing.map(review));
 sample.hidden=writing.length>0;
 el('journal').replaceChildren(...records.filter(f=>f.personal).map(f=>film(f)));
 findMovies();
 for(const d of root.querySelectorAll('details'))if(open.has(d.dataset.slug))d.open=true;
}
async function refresh(){
 const seq=++request;
 try{
   const res=await fetch('content/cinema.json?v='+Math.floor(Date.now()/15000),{cache:'no-store',credentials:'omit'});
   if(!res.ok)throw Error();
   const data=await res.json();
   if(seq!==request)return;
   const entries=data.films??[];
   if(!Array.isArray(entries))throw Error();
   const text=JSON.stringify(entries);
   if(text!==lastData){
     records=catalogue(entries);showFilms();lastData=text;
     if(location.hash.startsWith('#neo-noir/')&&noir.hidden)route();
   }
   el('error').hidden=true;
 }catch{if(seq===request)el('error').hidden=false}
}
el('retry').onclick=refresh;
let scrollAt=0,source;
function route(){
 const [,slug]=location.hash.split('/');
 const isNoir=location.hash==='#neo-noir'||(location.hash.startsWith('#neo-noir/')&&records.some(f=>f.noir&&f.slug===slug));
 if(draft)finish(false);
 if(isNoir&&!surface.hidden){scrollAt=scrollY;source=document.activeElement}
 surface.hidden=isNoir;noir.hidden=!isNoir;
 document.querySelector('meta[name=theme-color]').content=isNoir?'#142f3e':'#edf8fe';
 document.title=isNoir?'新黑色电影 · FayD':'FayD · 影史索引';
 if(isNoir){
   rest();
   if(!noirReady){setupNoir();noirReady=true}
   selectFilm(slug||'chinatown');
   const target=slug&&[sample,...reviews.children].find(d=>!d.hidden&&d.dataset.slug===slug);
   const heading=target?.querySelector('h3')||document.getElementById(slug?'fd-representatives':'fd-genre');
   heading.tabIndex=-1;
   heading.focus({preventScroll:true});
   if(slug)heading.scrollIntoView({block:'start'});
   else window.scrollTo(0,0);
 }else{
   scheduleGlass();
   if(source?.isConnected)source.focus({preventScroll:true});
   window.scrollTo(0,scrollAt);
 }
}
root.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Enter'&&e.target===search&&search.value.trim()){
   const first=hits.querySelector('summary');if(first){e.preventDefault();first.focus();first.parentElement.open=true}
 }
 if(e.key!=='Escape')return;
 if(surface.hidden)location.hash='index';
 else if(draft)finish(false);
 else if(search.value){e.preventDefault();clear()}
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',route);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
buildIndex();showFilms();route();refresh();
document.fonts.ready.then(scheduleGlass);
})();
