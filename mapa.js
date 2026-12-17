// Mapa ilustrado. Ejes X y Z en grados relativos a 76° O, 9.2° S.
window.flight = (() => {
  const world = document.querySelector('#world');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lima = document.querySelector('#lima'), piura = document.querySelector('#piura');
  let paint, frame, active=false, begin, last=0;
  const toggle=document.querySelector('#cam');
  let full=false,weight=1;
  toggle.onclick=()=>{
    full=!full;
    toggle.setAttribute('aria-pressed',String(full));
    toggle.querySelector('span').textContent=full?'Seguir al avión':'Ver mapa completo';
  };
  function smooth(a,b,x){
    const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
    return t*t*(3-2*t);
  }
  function tracking(phase){
    if(reduced.matches)return 0;
    return weight*smooth(.045,.255,phase)*(1-smooth(.804,.99,phase));
  }
  const place = (label,x,y) => {
    label.style.left = x+'%';
    label.style.top = y+'%';
  };
  function loop(now){
    if (!active) return;
    if (now-last >= 1000/36 || reduced.matches) {
      const phase = reduced.matches ? 0.39 : ((now-begin)%14000)/14000;
      weight+=((full?0:1)-weight)*(1-Math.exp(-Math.max(0,now-last)/300));
      const t = Math.max(0,Math.min(1,(phase-.14)/.63));
      const u = t*t*(3-2*t);
      paint(u,phase,now/1000);
      piura.classList.toggle('arrived',t===1);
      last=now;
    }
    if (!reduced.matches) frame=requestAnimationFrame(loop);
  }
  function start(){
    stop();
    if (!paint) {
      try {paint=buildModel();}
      catch(e) {console.info('Usando el mapa ilustrado.',e.message);paint=backup();}
    }
    if(full)toggle.click();
    weight=1;
    active=true;
    begin=performance.now();
    last=-100;
    loop(begin);
  }
  function stop(){active=false;cancelAnimationFrame(frame);}
  reduced.addEventListener('change',()=>{if(active)start()});

  // Versión ligera para equipos sin WebGL.
  function backup(){
    world.classList.remove('film');
    world.querySelector('canvas')?.remove();
    document.querySelector('#flat').hidden=false;
    const path=document.querySelector('#arc'), plane=document.querySelector('#small-plane');
    place(lima,44.8,62.74); place(piura,26.85,31.08);
    return (t,phase)=>{
      const d=t*path.getTotalLength();
      const p=path.getPointAtLength(d),q=path.getPointAtLength(d+1);
      const focus=tracking(phase),scale=1+focus*.88;
      const shiftX=focus*(50-p.x/6)*scale,shiftY=focus*(50-p.y/5.4)*scale;
      document.querySelector('#flat').style.transform='translate('+shiftX+'%,'+shiftY+'%) scale('+scale+')';
      place(lima,50+(44.8-50)*scale+shiftX,50+(62.74-50)*scale+shiftY);
      place(piura,50+(26.85-50)*scale+shiftX,50+(31.08-50)*scale+shiftY);
      const angle=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI+90;
      const size=Math.min(1,(1-phase)*9,phase*12);
      plane.setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+angle+') scale('+size+')');
    };
  }

  function buildModel(){
    const T=window.THREE;
    const V=(x,y,z)=>new T.Vector3(x,y,z);
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
    if(!context) throw Error('WebGL2 no disponible');
    const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true});
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    world.classList.add('film');
    world.prepend(canvas);
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(44,1,.12,135);
    let distance=28;
    function resize(){
      const w=world.clientWidth,h=world.clientHeight;
      if(!w||!h)return;
      const pixels=Math.min(devicePixelRatio,1.8,1280/Math.max(w,h));
      renderer.setSize(w*pixels,h*pixels,false);
      camera.aspect=w/h;
      distance=Math.max(28.9,22/camera.aspect);
      camera.updateProjectionMatrix();
    }
    resize();
    new ResizeObserver(resize).observe(world);
    const sunlight=new T.DirectionalLight(0xfff1d6,2.45);
    sunlight.position.set(-8,18,6);
    sunlight.castShadow=true;
    sunlight.shadow.mapSize.set(1024,1024);
    Object.assign(sunlight.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:50});
    sunlight.shadow.bias=-.0003;
    sunlight.shadow.normalBias=.018;
    scene.add(new T.HemisphereLight(0xfffaff,0x95bcec,1.67),sunlight);
    const ground=new T.Group();
    const m=(parent,geometry,color,x,y,z,flat=false)=>{
      const material=typeof color==='object'?color:new T.MeshStandardMaterial({color,flatShading:flat,roughness:.74});
      const item=new T.Mesh(geometry,material);
      item.position.set(x,y,z);
      item.castShadow=true;
      item.receiveShadow=true;
      parent.add(item);
      return item;
    };
    function ball(parent,c,x,y,z,w,h,d){
      const item=m(parent,new T.SphereGeometry(1,16,10),c,x,y,z);
      item.scale.set(w,h,d);
      return item;
    }
    function box(parent,c,x,y,z,w,h,d){
      return m(parent,new T.BoxGeometry(w,h,d),c,x,y,z);
    }
    function cone(parent,c,x,y,z,r,h,top=0,n=8){
      return m(parent,new T.CylinderGeometry(top,r,h,n),c,x,y,z,true);
    }
    function pipe(parent,coords,c,r){
      return m(parent,new T.TubeGeometry(new T.CatmullRomCurve3(coords.map(p=>V(...p))),40,r,7,false),c,0,0,0);
    }
    // Una sola malla para la vegetación, las ciudades y los Andes.
    function batch(group){
      const pieces=[];
      group.updateMatrixWorld();
      group.traverse(o=>{
        if(!o.isMesh)return;
        const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
        geo.applyMatrix4(o.matrixWorld);
        if(o.material.flatShading)geo.computeVertexNormals();
        const count=geo.attributes.position.count,colors=new Float32Array(count*3);
        for(let i=0;i<count;i++) o.material.color.toArray(colors,i*3);
        geo.setAttribute('color',new T.BufferAttribute(colors,3));
        pieces.push(geo);
      });
      const merged=m(scene,T.mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true}),0,0,0);
      pieces.forEach(p=>p.dispose());
      return merged;
    }
    const water=m(scene,new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.19,color:0x075588}),0,-.75,0);
    water.rotation.x=-Math.PI/2;water.castShadow=false;

    const outline=new T.Shape();
    const pts=window.coast;
    pts.forEach(([x,z],i)=>i?outline.lineTo(x,-z):outline.moveTo(x,-z));
    outline.closePath();
    function layer(y,h,top,side,scale){
      const geo=new T.ExtrudeGeometry(outline,{depth:h,bevelEnabled:false});
      geo.rotateX(-Math.PI/2);
      const mesh=m(scene,geo,[top,side].map(color=>new T.MeshStandardMaterial({color})),0,y,0);
      mesh.scale.set(scale,1,scale);
    }
    layer(-.68,.15,0x92fff3,0x48bbce,1.055);
    layer(-.54,.45,0xffd080,0xc47a48,1.028);
    layer(-.1,.21,0xa1d860,0x659c40,1);
    function inside(x,z){
      let inLand=false;
      for(let i=0,j=pts.length-1;i<pts.length;j=i++){
        const [a,b]=pts[i], [c,d]=pts[j];
        if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inLand=!inLand;
      }
      return inLand;
    }
    let seed=21;
    function random(){seed=seed*16807%2147483647;return seed/2147483647}
    const trees=[0x008875,0x45ac57,0x068953,0x86bd36,0x228f69];
    for(let i=0;i<425;i++){
      const x=random()*13.2-5.4,z=random()*18-9;
      if(!inside(x,z)||!inside(x+.23,z+.12)||!inside(x-.23,z-.12)||x<Math.min(z*.47-.6,2.7))continue;
      const s=random()*.17+.13;
      cone(ground,0xa0643d,x,.26,z,.04,.32,.034);
      ball(ground,trees[i%5],x,.23+s,z,s,s*1.36,s);
    }
    // Ríos, picos nevados y pequeños núcleos urbanos.
    pipe(ground,[[.3,.12,-2.8],[.98,.13,-3.7],[.62,.14,-4.5],[1.2,.14,-5.1],[2.25,.13,-5.5],[3.3,.13,-5.7],[4.7,.13,-5.25],[5.7,.13,-5.23]],0x36cdee,.086);
    const peaks=[[-2.95,-3.6,.62],[-2.3,-2.5,.86],[-1.7,-1.52,.85],[-1.28,-.45,1.12],[-.5,.27,1.34],[.07,1.48,1.02],[.77,2.2,1.13],[1.32,3.05,.93],[2.03,3.83,1.18],[3.14,4.61,1.33],[4,5.6,1.16],[5,6.2,1.2],[5.8,7.07,.83]];
    for(const [x,z,s] of peaks){
      const h=s*1.47;
      cone(ground,0x907a65,x,.1+h*.34,z,s*.81,h*.68,s*.259,7);
      cone(ground,0xfffafa,x,.1+h*.84,z,s*.259,h*.32,0,7);
      cone(ground,0x829a49,x+.54,.11+h*.24,z-.65,s*.62,h*.48);
      cone(ground,0x94ad44,x-.48,.11+h*.21,z+.47,s*.52,h*.42);
    }
    const origin=V(-1.04,.14,2.85),dest=V(-4.63,.14,-4);
    for(const city of [origin,dest]){
      const {x,z}=city;
      for(let i=0;i<6;i++){
        const a=x+.25+i%3*.33,b=z+.22+Math.floor(i/3)*.33,h=i===1?.7:.21+random()*.21;
        if(!inside(a,b))continue;
        box(ground,i===1?0xffdc70:0xfff8e5,a,.11+h/2,b,.27,h,.26);
        cone(ground,0xe95733,a,.18+h,b,.23,.18,.052,4).rotation.y=.785;
      }
      cone(ground,0xffffff,x,.15,z,.37,.12,.37,32);
      cone(ground,0xf14625,x,.23,z,.245,.1,.245,32);
    }
    // Brillos en el Pacífico y dos veleros.
    for(let i=0;i<106;i++){
      const x=random()*18-9,z=random()*19-9.5;
      if(inside(x,z)||inside(x-.45,z)||inside(x+.45,z))continue;
      ball(ground,0x91f4fa,x,-.71,z,.07+random()*.27,.015,.036);
    }
    for(const [x,z] of [[-5.4,4.8],[6.4,-3.3]]){
      ball(ground,0xc86b35,x,-.57,z,.54,.18,.24);
      box(ground,0x8c622c,x,-.04,z,.04,1.22,.04);
      cone(ground,0xfffcf0,x-.16,-.03,z,.36,1.1,0,3).scale.z=.33;
      cone(ground,0xff9930,x+.17,-.17,z,.26,.79,0,3).scale.z=.35;
    }
    batch(ground);
    const clouds=[];
    for(const [x,y,z,s] of [[-5,1.5,-7.8,.88],[5.2,2,-2,1.12],[7,1.1,-7,.6],[-6.8,1,7.8,.75],[.2,1.85,8.8,.88],[8.15,1.5,1.1,.6]]){
      const g=new T.Group();scene.add(g);
      g.position.set(x,y,z);g.scale.setScalar(s);
      ball(g,0xffffff,0,0,0,1.47,.4,.58);
      ball(g,0xffffff,-.25,.32,-.15,.71,.72,.66);
      ball(g,0xffffff,.55,.23,.03,.56,.56,.54);
      ball(g,0xffffff,-.91,.18,.12,.55,.45,.47);
      clouds.push({g,x});
    }
    // El modelo mira hacia -Z en sus coordenadas locales.
    const plane=new T.Group();scene.add(plane);
    const red=0xff3b22,navy=0x0c284d;
    ball(plane,0xfff6eb,0,0,0,.34,.35,1.44);
    ball(plane,navy,0,.145,-1.01,.27,.2,.25);
    for(const side of [-1,1]){
      const wing=ball(plane,0xffffff,side*.84,0,.16,.97,.09,.31);
      wing.rotation.y=-side*.37;
      ball(plane,red,side*1.64,.06,.48,.15,.11,.15);
      ball(plane,0xffffff,side*.38,.045,1.1,.42,.055,.17).rotation.y=-side*.4;
      ball(plane,red,side*.76,-.15,-.19,.2,.21,.4);
      ball(plane,navy,side*.76,-.15,-.52,.14,.13,.07);
      for(let i=0;i<6;i++)ball(plane,navy,side*.299,.137,-.67+i*.225,.036,.061,.062);
    }
    ball(plane,red,0,.33,1.12,.086,.47,.235).rotation.x=.51;
    const curve=new T.CubicBezierCurve3(V(origin.x,.6,origin.z),V(-6.9,2.8,2.26),V(-8.45,3,-2.88),V(dest.x,.6,dest.z));
    const dots=[];
    for(let i=1;i<27;i++){
      const p=curve.getPointAt(i/27);
      const dot=ball(scene,0xffffff,p.x,p.y,p.z,.082,.082,.082);
      dot.castShadow=false;
      dots.push(dot);
    }
    const ring=m(scene,new T.TorusGeometry(.6,.046,8,42),new T.MeshBasicMaterial({color:0xfff7ac}),dest.x,.35,dest.z);
    ring.rotation.x=Math.PI/2;
    const sparkles=[];
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      sparkles.push(ball(scene,i%2?0xffc312:0xffffff,0,0,0,.11,.11,.11));
    }
    function locate(label,p){
      const point=p.clone().project(camera);
      place(label,(point.x+1)*50,(1-point.y)*50);
    }
    function follow(p,t,phase){
      const blend=tracking(phase);
      const ahead=curve.getPointAt(Math.min(1,t+.085));
      const focus=p.clone().lerp(ahead,.52);
      focus.y-=.38;
      focus.x+=.34;
      const target=V(.15,0,1.0).lerp(focus,blend);
      // Cámara en tres cuartos sobre el mar, desde el despegue hasta el giro final.
      const yaw=(.36-1.42*smooth(.07,.94,t))*blend;
      const pitch=1.035+blend*(-.43+.11*Math.cos(t*Math.PI*2));
      const near=Math.max(7.95,6.9/camera.aspect)+.85*Math.cos(t*Math.PI*2);
      const dist=distance+(near-distance)*blend;
      const radial=Math.cos(pitch)*dist;
      camera.position.copy(target).add(V(Math.sin(yaw)*radial,Math.sin(pitch)*dist,Math.cos(yaw)*radial));
      camera.lookAt(target);
      camera.updateMatrixWorld();
      for(const [label,city] of [[lima,origin],[piura,dest]]){
        const pt=city.clone().project(camera);
        const away=(1-smooth(.6,.86,Math.abs(pt.y)))*(1-smooth(.63,.88,Math.abs(pt.x)));
        const inFlight=smooth(.23,.32,phase)*(1-smooth(.65,.77,phase));
        const hidden=label===lima ? smooth(.22,.32,phase) : inFlight;
        label.style.opacity=pt.z>1||pt.z<0?0:away*(1-blend*hidden);
        const lift=label===piura?smooth(.5,.69,phase):1-smooth(.16,.25,phase);
        label.style.translate='0 '+(-blend*lift*Math.min(world.clientWidth*.24,world.clientHeight*.225))+'px';
        locate(label,city);
      }
    }

    return function render(t,phase,seconds){
      clouds.forEach(({g,x},i)=>g.position.x=x+Math.sin(seconds*.51+i)*.49);
      const p=curve.getPointAt(t);
      follow(p,t,phase);
      plane.position.copy(p);
      const heading=curve.getTangentAt(t);
      plane.rotation.set(Math.asin(heading.y)*Math.sin(t*Math.PI),Math.atan2(-heading.x,-heading.z),-.31*Math.sin(t*Math.PI),'YXZ');
      const size=(.58+.43*Math.sin(t*Math.PI))*Math.min(1,phase*20,(1-phase)*12);
      plane.scale.setScalar(size);
      const closeUp=tracking(phase);
      dots.forEach((dot,i)=>{
        const along=(i+1)/27;
        const gap=smooth(0.8,2.2,p.distanceTo(dot.position));
        dot.scale.setScalar(.082*(1-closeUp+closeUp*.58*gap));
        dot.material.color.set(t>along?0xff572b:0xffffff);
      });
      const pulse=Math.max(0,Math.min(1,(phase-.765)/.145));
      ring.visible=pulse>0&&pulse<1;
      ring.scale.setScalar(.5+pulse*2.9);
      sparkles.forEach((spark,i)=>{
        const angle=i*Math.PI/6;
        spark.position.set(dest.x+Math.sin(angle)*pulse*2,1+pulse*1.5,dest.z+Math.cos(angle)*pulse*2);
        spark.scale.setScalar(Math.sin(Math.PI*pulse)*.14);
      });
      if(reduced.matches)plane.scale.setScalar(1);
      renderer.render(scene,camera);
    };
  }
  return {start,stop};
})();



