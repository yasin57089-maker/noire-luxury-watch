import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas = document.querySelector('#watch-canvas');
if (canvas) {
  const stage = canvas.parentElement;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 8.8);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  scene.add(new THREE.AmbientLight(0xffffff, 1.2));
  const key = new THREE.DirectionalLight(0xffe0ae, 3.2);
  key.position.set(4, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc28d48, 2.5);
  rim.position.set(-5, 1, -3); scene.add(rim);
  const softbox = new THREE.PointLight(0xfff0d5, 22, 18);
  softbox.position.set(-3, 2, 5); scene.add(softbox);
  const edgeLight = new THREE.PointLight(0xc18b45, 15, 16);
  edgeLight.position.set(4, -3, -2); scene.add(edgeLight);

  const watch = new THREE.Group();
  scene.add(watch);
  const gold = new THREE.MeshStandardMaterial({ color: 0xb99155, metalness: .88, roughness: .24 });
  const darkGold = new THREE.MeshStandardMaterial({ color: 0x594326, metalness: .8, roughness: .3 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x242321, metalness: .86, roughness: .22 });
  const dialMat = new THREE.MeshStandardMaterial({ color: 0x101112, metalness: .35, roughness: .32 });
  const handMat = new THREE.MeshStandardMaterial({ color: 0xe2c28d, metalness: .7, roughness: .2 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .08, transparent: true, opacity: .12, clearcoat: 1 });

  function cylinder(parent, radius, depth, material, x=0, y=0, z=0, segments=96) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, segments), material);
    mesh.rotation.x = Math.PI / 2; mesh.position.set(x,y,z); parent.add(mesh); return mesh;
  }
  // Case, bezel and dial
  cylinder(watch, 1.52, .32, steel);
  cylinder(watch, 1.43, .13, gold, 0, 0, .19);
  cylinder(watch, 1.34, .08, darkGold, 0, 0, .27);
  const outerBezel = new THREE.Mesh(new THREE.TorusGeometry(1.405,.045,16,120),gold);
  outerBezel.position.z=.31; watch.add(outerBezel);
  const innerBezel = new THREE.Mesh(new THREE.TorusGeometry(1.235,.012,8,120),darkGold);
  innerBezel.position.z=.405; watch.add(innerBezel);
  cylinder(watch, 1.29, .06, dialMat, 0, 0, .32);
  cylinder(watch, 1.27, .018, glass, 0, 0, .37);

  // Lugs and bracelet links
  for (const side of [-1,1]) {
    for (const y of [-1.8,1.8]) {
      const lug = new THREE.Mesh(new THREE.BoxGeometry(.52,.65,.23), steel);
      lug.position.set(0,y,.02); watch.add(lug);
      const lugCap = new THREE.Mesh(new THREE.BoxGeometry(.4,.58,.07), gold);
      lugCap.position.set(0,y,.15); watch.add(lugCap);
    }
    for (let i=0;i<7;i++) {
      const link = new THREE.Mesh(new THREE.BoxGeometry(.72,.34,.16), i%2?steel:darkGold);
      link.position.set(0,side*(2.12+i*.34),-.02); watch.add(link);
    }
  }
  // Crown
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.36,32), gold);
  crown.rotation.z=Math.PI/2; crown.position.set(1.58,0,0); watch.add(crown);
  // Hour indices and minute markers
  for(let i=0;i<60;i++){
    const a=i*Math.PI/30, major=i%5===0;
    const mark=new THREE.Mesh(new THREE.BoxGeometry(major?.075:.025,major?.18:.075,.025),major?gold:darkGold);
    mark.position.set(Math.sin(a)*(major?1.08:1.15),Math.cos(a)*(major?1.08:1.15),.405);
    mark.rotation.z=-a; watch.add(mark);
  }
  // Hands pivot at dial center
  function hand(length,width,angle,material,z){
    const h=new THREE.Mesh(new THREE.BoxGeometry(width,length,.035),material);
    h.position.set(0,length*.34,z); h.rotation.z=angle; watch.add(h);
  }
  hand(.77,.075,-.72,handMat,.46);
  hand(1.02,.038,1.35,gold,.49);
  const secondsHand = new THREE.Group();
  const secondsBlade = new THREE.Mesh(new THREE.BoxGeometry(.018,.98,.018),handMat);
  secondsBlade.position.y=.48; secondsBlade.position.z=.515; secondsHand.add(secondsBlade);
  const secondsCounter = new THREE.Mesh(new THREE.SphereGeometry(.035,16,12),gold);
  secondsCounter.position.set(0,-.16,.515); secondsHand.add(secondsCounter);
  watch.add(secondsHand);
  const pin=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.06,32),gold);
  pin.rotation.x=Math.PI/2; pin.position.z=.53; watch.add(pin);
  // Subtle dial lettering
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.91,.008,8,100),darkGold);
  ring.position.z=.41; watch.add(ring);

  watch.scale.setScalar(.62);
  watch.rotation.x=.28; watch.rotation.y=-.58;
  let targetX=.28,targetY=-.58, dragging=false, lastX=0,lastY=0;
  const down=e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture?.(e.pointerId)};
  const move=e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;targetY+=dx*.008;targetX=Math.max(-.8,Math.min(.8,targetX+dy*.006));lastX=e.clientX;lastY=e.clientY};
  const up=()=>{dragging=false};
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('pointercancel',up);

  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.position.z=w<520?9.2:8.8; camera.updateProjectionMatrix();
  }
  const observer=new ResizeObserver(resize); observer.observe(stage); resize();
  let raf=0;
  function animate(){
    raf=requestAnimationFrame(animate);
    if(!dragging){targetY+=.004;}
    secondsHand.rotation.z=-performance.now()*.00105;
    watch.rotation.y+=(targetY-watch.rotation.y)*.045;
    watch.rotation.x+=(targetX-watch.rotation.x)*.045;
    renderer.render(scene,camera);
  }
  animate();
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf)}else animate()});
}
