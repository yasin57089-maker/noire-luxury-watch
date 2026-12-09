import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas=document.querySelector('#ambient-canvas');
if(canvas){
  try{
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(55,1,.1,120);
    camera.position.set(0,0,24);
    const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
    renderer.setSize(innerWidth,innerHeight,false);
    renderer.setClearColor(0x000000,0);
    const gold=new THREE.MeshBasicMaterial({color:0xb88d50,transparent:true,opacity:.22,wireframe:true});
    const ringA=new THREE.Mesh(new THREE.TorusGeometry(8.4,.012,5,180),gold);
    ringA.rotation.set(1.08,.18,-.35);scene.add(ringA);
    const ringB=new THREE.Mesh(new THREE.TorusGeometry(6.1,.009,5,160),new THREE.MeshBasicMaterial({color:0xd2b078,transparent:true,opacity:.14,wireframe:true}));
    ringB.rotation.set(.82,-.42,.6);scene.add(ringB);
    const ringC=new THREE.Mesh(new THREE.TorusGeometry(10.8,.008,4,200),new THREE.MeshBasicMaterial({color:0x80613a,transparent:true,opacity:.12,wireframe:true}));
    ringC.rotation.set(1.3,.4,.2);scene.add(ringC);
    const count=420,positions=new Float32Array(count*3),sizes=new Float32Array(count);
    for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*38;positions[i*3+1]=(Math.random()-.5)*25;positions[i*3+2]=(Math.random()-.5)*24;sizes[i]=Math.random();}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const points=new THREE.Points(geo,new THREE.PointsMaterial({color:0xd8b77c,size:.045,transparent:true,opacity:.56,sizeAttenuation:true}));
    scene.add(points);
    const glow=new THREE.PointLight(0x9d713b,18,30);glow.position.set(7,3,5);scene.add(glow);
    let mx=0,my=0,tx=0,ty=0,raf=0,paused=false;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onMove=e=>{tx=(e.clientX/innerWidth-.5)*.8;ty=(e.clientY/innerHeight-.5)*.5};
    if(!reduced)window.addEventListener('pointermove',onMove,{passive:true});
    function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight,false)}
    window.addEventListener('resize',resize,{passive:true});
    function frame(){
      raf=requestAnimationFrame(frame);
      if(!reduced){ringA.rotation.z+=.00045;ringB.rotation.y-=.00035;ringC.rotation.z+=.0002;points.rotation.y+=.00012;mx+=(tx-mx)*.025;my+=(ty-my)*.025;scene.rotation.y=mx*.12;scene.rotation.x=my*.08;}
      renderer.render(scene,camera);
    }
    document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);paused=true}else if(paused){paused=false;frame()}});
    frame();
  }catch(error){canvas.style.display='none';}
}