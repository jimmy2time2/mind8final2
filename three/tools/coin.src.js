// The live coin in 3D, made with three.js (MIT). Built into ../coin.js, which the page only loads when a coin is live:
//   npm i three@0.184 esbuild && npx esbuild coin.src.js --bundle --minify --format=iife --global-name=Coin3D --legal-comments=eof --outfile=../coin.js
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, ExtrudeGeometry, PlaneGeometry, MeshToonMaterial, MeshBasicMaterial, DataTexture, CanvasTexture, NearestFilter, RedFormat, DirectionalLight, AmbientLight, SRGBColorSpace } from 'three';

let R, el, coin, front, back, scene, cam, spin = 0, goal = 0, speed = 0, hold = null, since = 0, last = 0, on = false;
const plate = (s, r) => { const p = new Shape, a = s / 2; p.moveTo(-a + r, -a); p.lineTo(a - r, -a); p.absarc(a - r, -a + r, r, -Math.PI / 2, 0); p.lineTo(a, a - r); p.absarc(a - r, a - r, r, 0, Math.PI / 2); p.lineTo(-a + r, a); p.absarc(-a + r, a - r, r, Math.PI / 2, Math.PI); p.lineTo(-a, -a + r); p.absarc(-a + r, -a + r, r, Math.PI, Math.PI * 1.5); return p; };
function build() {
  el = document.createElement('canvas'); el.className = 'coin'; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true');
  R = new WebGLRenderer({ canvas: el, antialias: true, alpha: true }); scene = new Scene; cam = new PerspectiveCamera(26, 1, .1, 50); cam.position.z = 6.3; coin = new Group; scene.add(coin);
  // light in three flat steps, like the drawing
  const steps = new DataTexture(new Uint8Array([120, 190, 255]), 3, 1, RedFormat); steps.minFilter = steps.magFilter = NearestFilter; steps.needsUpdate = true;
  const gold = new MeshToonMaterial({ color: '#ffc226', gradientMap: steps }), edge = new MeshToonMaterial({ color: '#e08a10', gradientMap: steps });
  coin.add(new Mesh(new ExtrudeGeometry(plate(2.34, .4), { depth: .26, bevelThickness: .06, bevelSize: .06, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -.13), [gold, edge]));
  const face = z => { const m = new Mesh(new PlaneGeometry(2.06, 2.06), new MeshBasicMaterial({ transparent: true })); m.position.z = z; if (z < 0) m.rotation.y = Math.PI; coin.add(m); return m; }; front = face(.2); back = face(-.2);
  const sun = new DirectionalLight('#fff', 2.6); sun.position.set(-2, 3, 5); scene.add(sun, new AmbientLight('#fff', 1.1));
  el.onpointerdown = e => { hold = { x: e.clientX, moved: 0 }; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => { if (!hold) return; const d = (e.clientX - hold.x) * .012; hold.x = e.clientX; hold.moved += Math.abs(d); spin += d; speed = d; };
  el.onpointerup = el.onpointercancel = el.onlostpointercapture = () => { if (!hold) return; goal = hold.moved < .06 ? (Math.round(spin / Math.PI) + 1) * Math.PI : Math.round((spin + speed * 14) / Math.PI) * Math.PI; hold = null; since = performance.now(); };
}
const skin = (m, c) => { const t = new CanvasTexture(c); t.magFilter = t.minFilter = NearestFilter; t.generateMipmaps = false; t.colorSpace = SRGBColorSpace; m.material.map?.dispose(); m.material.map = t; m.material.needsUpdate = true; };
// rounded corners for a square picture
export const round = (from, size = 608) => { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); x.beginPath(); x.roundRect(0, 0, size, size, size * .13); x.clip(); x.imageSmoothingEnabled = false; if (from) x.drawImage(from, 0, 0, size, size); return [c, x]; };
function turn(now) {
  if (!el.isConnected) { on = false; return; } requestAnimationFrame(turn); if (document.hidden) return; const f = Math.min(3, (now - last) / 16.7 || 1); last = now;
  const b = el.parentNode, w = b.clientWidth, h = b.clientHeight; if (w && h && (el.w != w || el.h != h)) { el.w = w; el.h = h; R.setPixelRatio(Math.min(2, devicePixelRatio)); R.setSize(w, h, false); cam.aspect = w / h; cam.position.z = 6.3 * Math.max(1, h / w); cam.updateProjectionMatrix(); }
  if (!hold) spin += (goal + Math.sin((now - since) / 1500) * .3 - spin) * (1 - .945 ** f);
  coin.rotation.set(.1, spin, 0); R.render(scene, cam);
}
// put it on the stage. fresh: it lands spinning
export function show(stage, picture, behind, fresh) { if (!R) build(); skin(front, picture); if (behind) skin(back, behind); if (fresh) { spin = -Math.PI * 4; goal = 0; since = performance.now(); } if (el.parentNode != stage) stage.append(el); if (!on) { on = true; last = performance.now(); requestAnimationFrame(turn); } return el; }
export const angle = () => spin;
