'use strict';
window.memories=(()=>{
  const album=$('#album'), viewer=$('#visor'), wheel=$('.rueda'), play=$('#auto');
  const photos=[
    ['Una selfie en el salón','Entre clases y risas'],
    ['En una mesa del restaurante','¿Qué pedimos hoy?'],
    ['Foto de grupo en una fiesta','Una noche con amigos'],
    ['Dos amigos con togas de graduación','¡Lo logramos!'],
    ['Tres amigos de gala','Nos pusimos elegantes'],
    ['Sonriendo frente a una torta con velas','Pide un deseo'],
    ['Los amigos reunidos alrededor de la mesa','Que se repitan estas cenas']
  ];
  const n=photos.length, mod=i=>((i%n)+n)%n;
  const cards=[];
  let selected=0, position=0, playing=true, timer, raf, touch=null, created=false;
  function init(){
    if(created)return;
    created=true;
    photos.forEach(([alt,caption],i)=>{
      const img=new Image();
      img.src='assets/fotos/'+(i+1)+'.jpg';
      img.draggable=false;
      img.alt=alt;
      const card=document.createElement('figure');
      const label=document.createElement('figcaption');
      label.textContent=caption;
      card.append(img,label);
      card.dataset.i=i;
      $('#fotos').append(card);
      cards.push(card);
    });
    for(let i=0;i<76;i++){
      const s=document.createElement('i');
      s.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+(Math.random()*5)+'s';
      $('.constelacion').append(s);
    }
  }
  function draw(){
    const radius=Math.min(wheel.clientWidth*.475, innerHeight*.8,740);
    const depth=Math.min(600,radius*.87);
    const lift=Math.min(wheel.clientHeight*.14,80);
    cards.forEach((card,i)=>{
      const angle=(i-position)*Math.PI*2/n;
      const c=Math.cos(angle),s=Math.sin(angle);
      const x=radius*s, y=-lift*(1-c),z=depth*(c-1);
      const scale=.69+.31*c;
      card.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+(-s*48)+'deg) rotateZ('+(s*7-1.5)+'deg) scale('+scale+')';
      card.style.opacity=Math.max(0,Math.min(1,.32+.82*c));
      card.style.zIndex=Math.round(100+100*c);
      card.style.pointerEvents=c>.1?'auto':'none';
    });
  }
  function schedule(){
    clearTimeout(timer);
    if(playing && album.open && !viewer.open && !document.hidden && !touch)
      timer=setTimeout(()=>go(selected+1),3200);
  }
  function setPlay(value){
    playing=value;
    const title=value?'Pausar presentación':'Reproducir presentación';
    play.setAttribute('aria-label',title);
    play.title=title;
    play.querySelector('path').setAttribute('d',value?'M8 5v14M16 5v14':'M7 4l12 8-12 8Z');
    schedule();
  }
  function go(to,immediate=false){
    cancelAnimationFrame(raf);
    selected=to;
    const active=mod(to);
    cards.forEach((card,i)=>{
      card.setAttribute('aria-hidden',i!==active);
    });
    const start=performance.now(),from=position;
    const duration=Math.min(950,640+80*Math.abs(from-to));
    function move(now){
      const t=(reduced.matches||immediate)?1:Math.min(1,(now-start)/duration);
      position=from+(to-from)*(1-Math.pow(1-t,4));
      draw();
      if(t<1)raf=requestAnimationFrame(move);
    }
    move(start);
    if(viewer.open)showLarge();
    schedule();
  }
  function showLarge(){
    clearTimeout(timer);
    const image=$('#visor img');
    image.src=cards[mod(selected)].querySelector('img').src;
    image.alt=photos[mod(selected)][0];
    if(!viewer.open)viewer.showModal();
  }
  viewer.addEventListener('close',schedule);

  play.onclick=()=>setPlay(!playing);
  for(const dialog of [album,viewer]){
    dialog.addEventListener('keydown',e=>{
      if(e.key==='Enter' && e.target===wheel){e.preventDefault();showLarge();return;}
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();
        go(selected+(e.key==='ArrowLeft'?-1:1));
      }
    });
  }
  wheel.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    touch={x:e.clientX,y:e.clientY,pos:position,figure:e.target.closest('figure')};
    wheel.setPointerCapture(e.pointerId);
  };
  wheel.onpointermove=e=>{
    if(!touch||!e.isPrimary||reduced.matches)return;
    position=touch.pos+Math.max(-1,Math.min(1,(touch.x-e.clientX)/Math.min(innerWidth*.55,440)));
    draw();
  };
  wheel.onpointerup=e=>{
    if(!touch||!e.isPrimary)return;
    const delta=touch.x-e.clientX,figure=touch.figure;
    touch=null;
    if(Math.abs(delta)>28)go(selected+Math.sign(delta));
    else if(figure && Number(figure.dataset.i)===mod(selected)){go(selected,true);showLarge();}
    else if(figure)go(selected+mod(Number(figure.dataset.i)-selected+3)-3);
    else go(selected);
  };
  wheel.onpointercancel=()=>{touch=null;go(selected);};
  album.addEventListener('close',()=>{clearTimeout(timer);cancelAnimationFrame(raf);touch=null;});
  window.addEventListener('resize',()=>{if(album.open)draw()});
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',()=>{if(reduced.matches)setPlay(false)});
  return {open(){
    init();
    setPlay(!reduced.matches);
    go(0,true);
  }};
})();


