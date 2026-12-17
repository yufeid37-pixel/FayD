(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const byId=id=>document.getElementById(id);
  const brand=$('.brand'), gate=byId('manage'), cinema=byId('cinema');
  const root=new URL('./',location.href);
  // A long press only opens navigation. The CMS checks GitHub access before every write.
  let hold,origin,swallowUntil=0;
  function stopHold(){
    clearTimeout(hold);origin=null;brand.classList.remove('holding');
  }
  function enter(){
    stopHold();
    if(!gate.open&&!cinema.open)gate.showModal();
  }
  brand.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    stopHold();swallowUntil=0;origin={x:e.clientX,y:e.clientY};
    brand.classList.add('holding');
    hold=setTimeout(()=>{swallowUntil=performance.now()+1200;enter()},750);
  });
  brand.addEventListener('pointermove',e=>{
    if(origin&&Math.hypot(origin.x-e.clientX,origin.y-e.clientY)>13)stopHold();
  });
  for(const type of ['pointerup','pointercancel','pointerleave','lostpointercapture']){
    brand.addEventListener(type,stopHold);
  }
  window.addEventListener('blur',stopHold);
  brand.addEventListener('dragstart',e=>e.preventDefault());
  brand.addEventListener('contextmenu',e=>e.preventDefault());
  brand.addEventListener('click',e=>{
    if(e.shiftKey||performance.now()<swallowUntil){
      e.preventDefault();e.stopImmediatePropagation();
      if(e.shiftKey)enter();
    }
  },true);
  brand.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&e.shiftKey){e.preventDefault();enter()}
  });
  byId('leave-manage').onclick=()=>gate.close();
  byId('close-film').onclick=()=>cinema.close();
  for(const d of [gate,cinema])d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  });
  const hash=()=>{if(location.hash==='#edit')enter()};
  gate.addEventListener('close',()=>{
    if(location.hash==='#edit')history.replaceState(null,'',location.pathname+location.search);
  });
  window.addEventListener('hashchange',hash);hash();

  const clean=(v,n)=>typeof v==='string'?Array.from(v.trim()).slice(0,n).join(''):'';
  const imagePath=path=>{
    if(typeof path!=='string')return '';
    const relative=path.replace(/^\/?(?:FayD\/)?uploads\//,'');
    if(relative===path||!/\.(jpe?g|png|webp|avif|gif)$/i.test(relative))return '';
    try{
      const parts=relative.split('/').map(decodeURIComponent);
      if(parts.some(p=>!p||p==='.'||p==='..'||/[\/\\\x00-\x1f]/.test(p)))return '';
      return new URL('uploads/'+parts.map(encodeURIComponent).join('/'),root).href;
    }catch{return ''}
  };
  async function load(name){
    const url=new URL('content/'+name+'.json',root);
    // Keep a shared cache key for visitors, but don't reuse pre-publish data for minutes.
    if(name==='profile')url.searchParams.set('v',Math.floor(Date.now()/10000));
    const response=await fetch(url,{cache:'no-store',credentials:'omit'});
    if(!response.ok)throw Error('Content unavailable');
    return response.json();
  }
  const frame=$('.portraits'),next=$('.portrait-next'),choices=$('.photo-choices');
  let photos=[],buttons=[],current=0,down=null,swipe=false;
  function showPhoto(index){
    if(!photos.length)return;
    current=(index+photos.length)%photos.length;
    photos.forEach((img,i)=>{
      img.setAttribute('aria-hidden',String(i!==current));
      buttons[i].setAttribute('aria-pressed',String(i===current));
    });
    byId('photo-caption').textContent='第'+(current+1)+'张，共'+photos.length+'张。'+photos[current].alt;
  }
  function gallery(paths){
    photos=[];buttons=[];next.replaceChildren();choices.replaceChildren();
    choices.classList.toggle('dense',paths.length>4);
    paths.forEach((src,i)=>{
      const img=new Image();
      img.draggable=false;img.alt=src.endsWith('/river-lights.webp')?'江边的城市灯光':src.endsWith('/river-night.webp')?'江边的全身照':'个人照片 '+(i+1);
      img.onerror=()=>{img.alt='照片暂时无法显示'};
      img.src=src;
      const pick=document.createElement('button');
      pick.type='button';pick.setAttribute('aria-label','第'+(i+1)+'张，'+img.alt);
      pick.onclick=()=>showPhoto(i);
      next.append(img);choices.append(pick);photos.push(img);buttons.push(pick);
    });
    next.disabled=paths.length<2;choices.hidden=paths.length<2;
    next.setAttribute('aria-label',paths.length>1?'下一张照片':'个人照片');
    next.title=paths.length>1?'点击或左右滑动切换照片':'';
    showPhoto(0);
  }
  next.addEventListener('click',e=>{
    if(swipe&&e.detail){swipe=false;return}
    showPhoto(current+1);
  });
  frame.addEventListener('keydown',e=>{
    if(!photos.length||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();showPhoto(current+(e.key==='ArrowLeft'?-1:1));
    if(buttons.includes(e.target))buttons[current].focus({preventScroll:true});
  });
  next.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    down={id:e.pointerId,x:e.clientX,y:e.clientY};swipe=false;next.setPointerCapture(e.pointerId);
  });
  next.addEventListener('pointercancel',()=>{down=null;swipe=true});
  next.addEventListener('pointerup',e=>{
    if(!down||e.pointerId!==down.id)return;
    const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;
    swipe=Math.hypot(dx,dy)>14;
    if(Math.abs(dx)>28&&Math.abs(dx)>1.25*Math.abs(dy))showPhoto(current+(dx<0?1:-1));
  });
  const signature=$('h1').firstElementChild;
  function profile(data){
    const name=clean(data.nickname,14)||'FayD';
    const h=$('h1');
    h.setAttribute('aria-label','姓名 '+name);
    h.classList.toggle('name-text',name!=='FayD');h.dataset.long=String(name.length>6);
    if(name==='FayD')h.replaceChildren(signature);else h.textContent=name;
    frame.setAttribute('aria-label',name+' 的照片');
    const fields=['birthday','zodiac','personality'];
    document.querySelectorAll('.identity dd').forEach((dd,i)=>{
      const value=clean(data[fields[i]],10);
      dd.textContent=value||'—';
      if(value)dd.removeAttribute('aria-label');else dd.setAttribute('aria-label','未填写');
      const length=Array.from(value).reduce((sum,s)=>sum+(/[ -~]/.test(s)?.57:1),0);
      dd.classList.toggle('filled',!!value&&!(i===2&&value==='INFJ'));
      dd.classList.toggle('compact',length>4);dd.classList.toggle('small',length>5.7);
    });
    const images=(Array.isArray(data.photos)?data.photos:[data.photos]).map(imagePath).filter(Boolean).slice(0,6);
    if(images.length&&(images.length!==photos.length||images.some((src,i)=>photos[i].src!==src)))gallery(images);
  }
  // Returning from the editor can precede publication. Only recheck the small
  // profile file. Leave the current photo and any open movie review in place.
  let profileRequest=0,lastProfile,checks=[];
  async function checkProfile(){
    const request=++profileRequest;
    try{
      const data=await load('profile');
      if(request!==profileRequest)return;
      const key=JSON.stringify(data);
      if(key===lastProfile)return;
      profile(data);
      lastProfile=key;
    }catch{
      if(request===profileRequest&&!photos.length)byId('photo-caption').textContent='资料暂时无法加载，请刷新页面。';
    }
  }
  function watchProfile(){
    checks.forEach(clearTimeout);
    checks=[];
    if(document.hidden)return;
    checkProfile();
    checks=[35000,75000].map(delay=>setTimeout(checkProfile,delay));
  }
  const area=byId('interests'),movie=byId('movies');
  const sync=()=>{movie.disabled=area.getAttribute('aria-hidden')!=='false'};
  new MutationObserver(sync).observe(area,{attributes:true,attributeFilter:['aria-hidden']});sync();
  let films=[],position=0,ticket=0;
  function showFilm(index){
    if(!films.length)return;
    position=(index+films.length)%films.length;
    const f=films[position],cover=byId('cover'),note=byId('comment');
    byId('film-name').textContent=f.title;
    note.textContent=f.note;note.dataset.face=f.face;note.scrollTop=0;
    $('.reading').dataset.side=f.position;
    cover.hidden=!f.poster;
    if(f.poster){
      cover.alt=f.title+' 海报';cover.onerror=()=>{cover.hidden=true};cover.src=f.poster;
    }else cover.removeAttribute('src');
    byId('film-pages').hidden=films.length<=1;
    byId('page-index').textContent=String(position+1).padStart(2,'0')+' / '+String(films.length).padStart(2,'0');
    cinema.scrollTop=0;
  }
  function setFilms(data){
    films=(Array.isArray(data?.films)?data.films:[]).map(entry=>({
      title:clean(entry?.title,160),note:clean(entry?.note,50000),
      poster:imagePath(entry?.poster),
      face:['kai','hei'].includes(entry?.face)?entry.face:'song',
      position:entry?.position==='last'?'last':'first'
    })).filter(entry=>entry.title);
    cinema.classList.toggle('catalog',films.length>0);
    byId('published').hidden=!films.length;$('.coming').hidden=!!films.length;
    $('.coming p').textContent='影评待续';showFilm(0);
  }
  const refreshFilms=()=>{
    const now=++ticket;
    load('cinema').then(data=>{if(now===ticket)setFilms(data)}).catch(()=>{
      if(!films.length)$('.coming p').textContent='影评暂时无法加载，请刷新重试。';
    });
  };
  byId('older').onclick=()=>showFilm(position-1);
  byId('newer').onclick=()=>showFilm(position+1);
  cinema.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft')showFilm(position-1);
    if(e.key==='ArrowRight')showFilm(position+1);
  });
  movie.onclick=()=>{cinema.showModal();cinema.scrollTop=0};
  document.addEventListener('visibilitychange',watchProfile);
  window.addEventListener('pageshow',e=>{if(e.persisted){watchProfile();refreshFilms()}});
  watchProfile();
  refreshFilms();
})();
