import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';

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
  renderer.toneMappingExposure = 1.45;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  scene.environment = pmrem.fromScene(environment, 0.04).texture;
  environment.dispose();
  pmrem.dispose();

  scene.add(new THREE.AmbientLight(0xffffff, 1.5));
  const key = new THREE.DirectionalLight(0xffe0ae, 3.2);
  key.position.set(4, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc28d48, 2.5);
  rim.position.set(-5, 1, -3); scene.add(rim);
  const softbox = new THREE.PointLight(0xfff0d5, 22, 18);
  softbox.position.set(-3, 2, 5); scene.add(softbox);
  const edgeLight = new THREE.PointLight(0xc18b45, 24, 18);
  edgeLight.position.set(4, -3, -2); scene.add(edgeLight);
  const frontFill = new THREE.DirectionalLight(0xffffff, 2.2);
  frontFill.position.set(-1, -2, 7); scene.add(frontFill);
  const topStrip = new THREE.DirectionalLight(0xffd99a, 3.5);
  topStrip.position.set(0, 8, 3); scene.add(topStrip);

  const watch = new THREE.Group();
  scene.add(watch);
  const gold = new THREE.MeshStandardMaterial({ color: 0xd2ad70, metalness: .82, roughness: .2, envMapIntensity: 1.8 });
  const darkGold = new THREE.MeshStandardMaterial({ color: 0x76572e, metalness: .78, roughness: .24, envMapIntensity: 1.5 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x343331, metalness: .78, roughness: .2, envMapIntensity: 1.7 });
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

  // Sculpted lugs and three-piece bracelet links
  for (const side of [-1,1]) {
    for (const y of [-1.78,1.78]) {
      const lug = new THREE.Mesh(new THREE.BoxGeometry(1.02,.62,.24), steel);
      lug.position.set(0,y,.015); watch.add(lug);
      const lugCap = new THREE.Mesh(new THREE.BoxGeometry(.82,.54,.07), gold);
      lugCap.position.set(0,y,.16); watch.add(lugCap);
    }
    for (let i=0;i<8;i++) {
      const y = side*(2.04+i*.34);
      const centerLink = new THREE.Mesh(new THREE.BoxGeometry(.46,.31,.17), gold);
      centerLink.position.set(0,y,-.015); watch.add(centerLink);
      for (const x of [-.39,.39]) {
        const sideLink = new THREE.Mesh(new THREE.BoxGeometry(.31,.31,.15), i%2?steel:darkGold);
        sideLink.position.set(x,y,-.025); watch.add(sideLink);
      }
    }
  }
  // Crown
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.36,32), gold);
  crown.rotation.z=Math.PI/2; crown.position.set(1.58,0,0); watch.add(crown);
  for(let i=0;i<7;i++){
    const groove=new THREE.Mesh(new THREE.TorusGeometry(.185,.012,8,32),darkGold);
    groove.rotation.y=Math.PI/2; groove.position.set(1.58+(i-3)*.045,0,0); watch.add(groove);
  }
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
  // Restrained signature dial typography
  const dialCanvas=document.createElement('canvas');
  dialCanvas.width=512; dialCanvas.height=256;
  const ctx=dialCanvas.getContext('2d');
  ctx.clearRect(0,0,512,256);
  ctx.textAlign='center'; ctx.fillStyle='#d4b77f';
  ctx.font='500 43px Georgia'; ctx.fillText('NOIRÉ',256,105);
  ctx.fillStyle='#a78b5d'; ctx.font='18px Arial'; ctx.letterSpacing='5px';
  ctx.fillText('SIGNATURE',256,139);
  const dialTexture=new THREE.CanvasTexture(dialCanvas);
  dialTexture.colorSpace=THREE.SRGBColorSpace;
  const lettering=new THREE.Mesh(new THREE.PlaneGeometry(.92,.46),new THREE.MeshBasicMaterial({map:dialTexture,transparent:true,depthWrite:false}));
  lettering.position.set(0,.67,.425); watch.add(lettering);
  // Framed date aperture at three o'clock
  const dateFrame=new THREE.Mesh(new THREE.BoxGeometry(.31,.25,.035),gold);
  dateFrame.position.set(.88,.02,.43); watch.add(dateFrame);
  const dateFace=new THREE.Mesh(new THREE.BoxGeometry(.25,.19,.025),new THREE.MeshStandardMaterial({color:0xe8dfcd,roughness:.6}));
  dateFace.position.set(.88,.02,.455); watch.add(dateFace);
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
