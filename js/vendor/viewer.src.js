import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Каменная кладка: повторяет процедурную текстуру материала из Blender
   (блок 1,05 × 0,42 м, шов 7 мм), поэтому картинка-текстура не нужна */
function masonry(m, w, h) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying vec3 vN2;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;vN2=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vP;varying vec3 vN2;
float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
if(abs(vN2.y)<.6){
 float u=abs(vN2.x)>abs(vN2.z)?vP.z:vP.x; vec2 b=vec2(${w.toFixed(2)},${h.toFixed(2)});
 float r=floor(vP.y/b.y); u+=mod(r,2.)*b.x*.5; vec2 c=vec2(floor(u/b.x),r);
 vec2 f=vec2(fract(u/b.x)*b.x,fract(vP.y/b.y)*b.y); vec2 d=min(f,b-f); float e=max(fwidth(vP.y)*.8,.004);
 float j=1.-smoothstep(.009,.009+e,min(d.x,d.y)); j*=clamp(.02/e,0.,1.);
 diffuseColor.rgb*=mix(1.,.9,hs(c)); diffuseColor.rgb*=mix(1.,.62,j);
}`);
  };
}

window.DiasViewer = function (box, url, done, fail, progress) {
  const r = new T.WebGLRenderer({ antialias: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.02;
  const scene = new T.Scene(); scene.background = new T.Color('#d9cfbe'); scene.fog = new T.Fog('#d9cfbe', 60, 130);
  const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .38;
  const cam = new T.PerspectiveCamera(32, 1, .3, 260);
  const sun = new T.DirectionalLight('#fff0d8', 2.5); sun.position.set(-17, 30, 27); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -19; sc.right = sc.top = 19; sc.far = 90; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  scene.add(sun, sun.target, new T.HemisphereLight('#dfe8f2', '#a08c6e', .6)); sun.target.position.set(0, 8, 0);
  const floor = new T.Mesh(new T.CircleGeometry(140, 64), new T.MeshStandardMaterial({ color: '#b3a58d', roughness: .95 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(url, g => {
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      const m = o.material; m.vertexColors = !!o.geometry.attributes.color;
      if (m.name === 'M_Limestone') masonry(m, 1.05, .42);
      if (m.name === 'M_Limestone_Base') masonry(m, .9, .36);
      if (m.metalness > .5) { m.envMapIntensity = 3.4; }
      if (m.name === 'M_Limestone_Vault') m.side = T.DoubleSide; /* у ячеек свода в модели развёрнуты грани */
    });
    scene.add(g.scene);
    const bb = new T.Box3().setFromObject(g.scene), H = bb.max.y; floor.position.y = bb.min.y + .01;
    const el = r.domElement; el.tabIndex = 0; el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'Трёхмерная модель арки. Вращайте мышью, пальцем или стрелками.');
    box.appendChild(el);
    const c = new OrbitControls(cam, el);
    c.enableZoom = false; c.enablePan = false; c.enableDamping = !calm; c.maxPolarAngle = Math.PI * .53; c.minPolarAngle = .5; c.rotateSpeed = .7;
    el.style.touchAction = 'pan-y';
    let goal = null, live = true, dirty = true;
    const size = () => { const w = box.clientWidth, h = box.clientHeight; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; };
    const far = () => Math.max(52, 48 / Math.min(cam.aspect, 1.25));
    const V = {
      front: () => [[0, 3.4, Math.max(43, 47 / cam.aspect)], [0, H * .47, 0]], angle: () => [[-far() * .62, 5, far() * .76], [0, H * .46, 0]],
      back: () => [[far() * .5, 4, -far() * .84], [0, H * .46, 0]], side: () => [[-far() * .98, 4, 2], [0, H * .46, 0]],
      vault: () => [[.7, 2.2, 5.2], [0, 8.4, -2.5]]
    };
    const set = (n, jump) => { const [p, t] = V[n](); const P = new T.Vector3(...p), Q = new T.Vector3(...t); if (jump || calm) { cam.position.copy(P); c.target.copy(Q); c.update(); goal = null; dirty = true; } else goal = [P, Q]; };
    c.addEventListener('start', () => goal = null); c.addEventListener('change', () => dirty = true);
    el.addEventListener('keydown', e => {
      const a = { ArrowLeft: -.12, ArrowRight: .12 }[e.key]; if (!a) return; e.preventDefault(); goal = null;
      cam.position.sub(c.target).applyAxisAngle(new T.Vector3(0, 1, 0), a).add(c.target); dirty = true;
    });
    new ResizeObserver(size).observe(box); size(); set('angle', true);
    new IntersectionObserver(x => live = x[0].isIntersecting).observe(box);
    const tick = () => {
      requestAnimationFrame(tick); if (!live) return;
      if (goal) { cam.position.lerp(goal[0], .07); c.target.lerp(goal[1], .07); dirty = true; if (cam.position.distanceTo(goal[0]) < .05) goal = null; }
      c.update(); if (dirty) { dirty = false; r.render(scene, cam); }
    };
    tick();
    done({ view: set, zoom: k => { const d = cam.position.clone().sub(c.target); const L = Math.min(90, Math.max(9, d.length() * k)); goal = [c.target.clone().add(d.setLength(L)), c.target.clone()]; } });
  }, e => progress && e.total && progress(e.loaded / e.total), fail);
};
