import * as THREE from 'three';
import { createWorld } from './world.js';

/* ============================================================================
 * film.js — "Gimana Kalau Salju Turun di Indonesia?" (What If Series — Bayu)
 * 1080x1920 (9:16), 24fps, 83.5s
 * ============================================================================ */
const DUR = 83.5;
window.DUR = DUR;
const FONT = '"Baloo 2", "DejaVu Sans", "Noto Color Emoji", sans-serif';

const cl = (x, a, b) => Math.max(a, Math.min(b, x));
const L = (a, b, u) => a + (b - a) * u;
const sm = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
const lin = (t, a, b) => cl((t - a) / (b - a), 0, 1);
const seg = (t, a, b) => sm(lin(t, a, b));
const eob = u => { u = cl(u, 0, 1); const c1 = 1.75, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const PI = Math.PI;

const outCanvas = document.getElementById('out');
const ox = outCanvas.getContext('2d');
const W = window.innerWidth || 1080;
const H = window.innerHeight || 1920;
const K = W / 1080;
outCanvas.width = W; outCanvas.height = H;

const glRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
glRenderer.setSize(W, H);
glRenderer.setPixelRatio(1);
glRenderer.shadowMap.enabled = true;
glRenderer.shadowMap.type = THREE.PCFShadowMap;
glRenderer.outputColorSpace = THREE.SRGBColorSpace;
glRenderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(42, W / H, 0.5, 3200);

const hemi = new THREE.HemisphereLight('#ffffff', '#99aacc', 1.0); scene.add(hemi);
const keyLight = new THREE.DirectionalLight('#fff6e8', 0.95);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.bias = -0.0015;
keyLight.shadow.camera.near = 10; keyLight.shadow.camera.far = 700;
Object.assign(keyLight.shadow.camera, { left: -260, right: 260, top: 260, bottom: -260 });
scene.add(keyLight); scene.add(keyLight.target);
const fillLight = new THREE.DirectionalLight('#bfe0ff', 0.4); scene.add(fillLight);

const world = createWorld(scene);
const { get, reset } = world;

const [SUBS, ENV] = await Promise.all([
  fetch('./out/subs.json').then(r => r.json()),
  fetch('./out/env.json').then(r => r.json()),
]);
await document.fonts.load('800 48px "Baloo 2"');
await document.fonts.ready;

let TN = 0;

/* ============================================================================
 * RIG HELPERS (Identical to resolusi-tahun-baru)
 * ============================================================================ */
const R = (id, n, x, y, z) => {
  const o = get(id + '_' + n);
  if (x != null) o.rotation.x = x;
  if (y != null) o.rotation.y = y;
  if (z != null) o.rotation.z = z;
  return o;
};

function face(id, o = {}) {
  const t = o.t || 0;
  const bl = o.blink != null ? o.blink : (((t * 24 | 0) + id.length * 17 + id.charCodeAt(0) * 5) % (o.bp || 68) < 3 ? 1 : 0);
  ['L', 'R'].forEach(s => {
    get(id + '_lid' + s).scale.y = Math.max(0.02, Math.max(bl, o.lid || 0, o['lid' + s] || 0));
    const bw = o.brow || 0;
    const bwS = o['brow' + s] != null ? o['brow' + s] : bw;
    R(id, 'brow' + s, null, null, (s === 'L' ? -1 : 1) * bwS * 0.42);
    get(id + '_brow' + s).position.y += (o.browUp || 0);
    const es = o.eye || 1;
    get(id + '_eye' + s).scale.set(es, es, 1);
    const p = get(id + '_pup' + s);
    p.position.x += (o.lx || 0) * 1.1;
    p.position.y += (o.ly || 0) * 1.1;
    const ps = o.pup || 1;
    p.scale.set(ps, ps, 1);
    get(id + '_tear' + s).visible = !!o.tear;
  });
  const m = get(id + '_mouth');
  m.scale.y = o.mouth != null ? o.mouth : 0.3;
  m.scale.x = o.wide || 1;
  m.rotation.z = o.tilt || 0;
  get(id + '_sweat').visible = !!o.sweat;
}

function idle(id, t, k = 1) {
  const ph = id.length * 1.3 + id.charCodeAt(0);
  get(id + '_body').position.y += 0.16 * k * Math.sin(t * 2.4 + ph);
  R(id, 'head', 0.03 * k * Math.sin(t * 0.9 + ph), 0.07 * k * Math.sin(t * 0.5 + ph), 0.03 * k * Math.sin(t * 0.7));
  R(id, 'armL', null, null, -0.06);
  R(id, 'armR', null, null, 0.06);
}

function walkPose(id, phase, speed = 1) {
  const sw = Math.sin(phase) * 0.72 * speed;
  R(id, 'legL', sw, 0, 0); R(id, 'legR', -sw, 0, 0);
  R(id, 'armL', -sw * 0.85, 0, -0.1); R(id, 'armR', sw * 0.85, 0, 0.1);
  R(id, 'foreL', -0.35 * speed, 0, 0); R(id, 'foreR', -0.35 * speed, 0, 0);
  get(id + '_hips').position.y += Math.abs(Math.sin(phase)) * 1.4 * speed;
  R(id, 'body', 0.08 * speed, Math.sin(phase) * 0.08, 0);
}

function shiver(id, t, amp = 0.65) {
  get(id).position.x += Math.sin(t * 52) * amp;
  R(id, 'armL', -0.75, 0, 0.45);
  R(id, 'armR', -0.75, 0, -0.45);
  R(id, 'foreL', -0.8, 0, 0.3);
  R(id, 'foreR', -0.8, 0, -0.3);
}

const place = (id, x, y, z, ry = 0) => {
  const o = get(id);
  o.rotation.order = 'ZYX';
  o.position.set(x, y, z);
  o.rotation.set(0, ry, 0);
  return o;
};

/* ============================================================================
 * LIGHTING & COLOR PALETTE BY MOOD
 *   - snow:   Crisp bluish-white winter kampung (Scenes 1–6)
 *   - golden: Majestic gold + clear blue for Puncak Jaya (Scene 7)
 *   - melt:   Cooler bittersweet dusk/blue for glacier shrink & melting snowman (Scene 8)
 *   - hot:    Blazing warm tropical yellow for real Indonesia (Scene 9)
 * ============================================================================ */
function setLighting(mood, cx) {
  keyLight.target.position.set(cx, 25, 0);
  keyLight.position.set(cx + 95, 185, 130);
  if (mood === 'snow') {
    hemi.color.set('#e8f4ff'); hemi.groundColor.set('#9ab4d4'); hemi.intensity = 1.12;
    keyLight.color.set('#ffffff'); keyLight.intensity = 0.92;
    fillLight.color.set('#9fd0ff'); fillLight.intensity = 0.45;
  } else if (mood === 'golden') {
    hemi.color.set('#b8dcff'); hemi.groundColor.set('#687890'); hemi.intensity = 0.95;
    keyLight.color.set('#ffd98a'); keyLight.intensity = 1.25;
    keyLight.position.set(cx + 160, 220, 140);
    fillLight.color.set('#7ec4ff'); fillLight.intensity = 0.45;
  } else if (mood === 'melt') {
    hemi.color.set('#b8cce6'); hemi.groundColor.set('#5a687d'); hemi.intensity = 0.85;
    keyLight.color.set('#e6efff'); keyLight.intensity = 0.72;
    fillLight.color.set('#7ca6d8'); fillLight.intensity = 0.42;
  } else if (mood === 'hot') {
    hemi.color.set('#fff6d6'); hemi.groundColor.set('#c49862'); hemi.intensity = 1.15;
    keyLight.color.set('#ffe082'); keyLight.intensity = 1.25;
    fillLight.color.set('#ffcf75'); fillLight.intensity = 0.45;
  } else {
    hemi.color.set('#ffffff'); hemi.groundColor.set('#998877'); hemi.intensity = 1.0;
    keyLight.color.set('#fff4df'); keyLight.intensity = 0.9;
    fillLight.color.set('#b8d8ff'); fillLight.intensity = 0.35;
  }
}

function drawBackdrop(x, s) {
  const g = x.createLinearGradient(0, 0, 0, H);
  if (s.mood === 'snow') {
    g.addColorStop(0, '#8cc4f0'); g.addColorStop(0.55, '#cfe7fa'); g.addColorStop(1, '#eef7ff');
  } else if (s.mood === 'golden') {
    g.addColorStop(0, '#1e6ec7'); g.addColorStop(0.45, '#5caae8'); g.addColorStop(0.82, '#ffd98e'); g.addColorStop(1, '#fff3cc');
  } else if (s.mood === 'melt') {
    g.addColorStop(0, '#4f6d94'); g.addColorStop(0.55, '#8faac9'); g.addColorStop(1, '#d3e1f0');
  } else if (s.mood === 'hot') {
    g.addColorStop(0, '#ffae34'); g.addColorStop(0.5, '#ffd86b'); g.addColorStop(1, '#fff2b8');
  } else {
    g.addColorStop(0, '#8cc4f0'); g.addColorStop(1, '#e6f3ff');
  }
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
}

/* ============================================================================
 * SHOTS TIMELINE (83.5s total)
 * ============================================================================ */
const SHOTS = [
  // Scene 1a: Bayu wakes up, yawns & opens bedroom window (0.00 - 1.90s)
  {
    id: 's1a', a: 0.0, b: 1.90, set: 'BEDROOM', mood: 'snow', fov: 44, snow: false,
    vis: ['bo'],
    cam: t => {
      cam.position.set(L(26, 8, seg(t, 0, 1.8)), L(46, 56, seg(t, 0, 1.8)), L(72, 22, seg(t, 0, 1.8)));
      cam.lookAt(L(-12, 0, seg(t, 0, 1.8)), L(38, 56, seg(t, 0, 1.8)), L(-35, -100, seg(t, 0, 1.8)));
    },
    pose: t => {
      get('bd_outSnow').visible = true;
      get('bd_outHot').visible = false;
      const open = seg(t, 0.95, 1.65);
      get('bd_winL').rotation.y = -open * 1.45;
      get('bd_winR').rotation.y = open * 1.45;

      // Bayu standing by window yawning then pushing shutters open
      const u = seg(t, 0.0, 0.9);
      place('bo', L(-20, 0, u), 0, L(-22, -62, u), PI);
      R('bo', 'armL', L(-2.1, -1.35, open), 0, L(-0.4, -0.5, open));
      R('bo', 'armR', L(-2.1, -1.35, open), 0, L(0.4, 0.5, open));
      if (t < 1.35) {
        face('bo', { t, lid: 0.55, mouth: 0.85, wide: 0.8 }); // Yawning!
      } else {
        face('bo', { t, blink: 0, eye: 1.32, pup: 0.55, mouth: 1.15, wide: 0.72, sweat: true });
      }
    },
  },

  // Scene 1b: Shocking reveal — Snowy Indonesian Kampung! ("HAH?! ❄️") (1.90 - 3.55s)
  {
    id: 's1b', a: 1.90, b: 3.55, set: 'KAMPUNG_SNOW', mood: 'snow', fov: 48, snow: true,
    vis: ['bo'],
    cam: t => {
      const u = seg(t, 1.90, 3.50);
      cam.position.set(1000 + L(12, 26, u), L(48, 66, u), L(172, 210, u));
      cam.lookAt(1000, L(30, 36, u), 0);
    },
    pose: t => {
      place('bo', 1006, 0, 86, 0.15);
      idle('bo', t, 0.25);
      R('bo', 'armL', -1.45, 0, -0.45);
      R('bo', 'armR', -1.45, 0, 0.45);
      face('bo', { t, blink: 0, eye: 1.35, pup: 0.52, mouth: 1.18, wide: 0.75, browUp: 1.2, sweat: true });
    },
  },

  // Scene 2a: Ayam Jago berkokok sambil menggigil! (3.55 - 6.25s)
  {
    id: 's2a', a: 3.55, b: 6.25, set: 'KAMPUNG_SNOW', mood: 'snow', fov: 38, snow: true,
    vis: [],
    cam: t => {
      const u = seg(t, 3.55, 6.20);
      cam.position.set(1224 + L(26, 18, u), 62, L(76, 62, u));
      cam.lookAt(1224, 54, -4);
    },
    pose: t => {
      const rt = get('rooster');
      // Rapid shivering!
      rt.position.x += Math.sin(t * 58) * 1.15;
      rt.rotation.z = Math.sin(t * 46) * 0.08;
      // Head tilts up while crowing (3.85 - 5.10s)
      const crow = t > 3.75 && t < 5.3 ? Math.sin(lin(t, 3.75, 5.3) * PI) : 0;
      get('rooster_head').rotation.x = -crow * 0.55;
    },
  },

  // Scene 2b: Ibu-ibu menjemur baju -> beku & kaku kayak papan! (6.25 - 12.75s)
  {
    id: 's2b', a: 6.25, b: 12.75, set: 'KAMPUNG_SNOW', mood: 'snow', fov: 44, snow: true,
    vis: ['ibu'],
    cam: t => {
      const u = seg(t, 6.25, 12.60);
      cam.position.set(1442 + L(48, -16, u), L(52, 46, u), L(168, 148, u));
      cam.lookAt(1442, 34, -4);
    },
    pose: t => {
      const tap = t > 9.4;
      place('ibu', 1424, 0, 22, 0.45);
      idle('ibu', t, 0.35);
      if (!tap) {
        R('ibu', 'armL', -1.85 + Math.sin(t * 5) * 0.15, 0, -0.2);
        R('ibu', 'armR', -1.95 + Math.cos(t * 5) * 0.15, 0, 0.2);
        face('ibu', { t, mouth: 0.35, wide: 1.1 });
      } else {
        const knock = Math.sin(t * 14) * 0.28;
        R('ibu', 'armR', -1.65 + knock, 0, -0.15);
        R('ibu', 'armL', -0.5, 0, -0.15);
        get('ks_fc1').rotation.x = 0.35 + Math.max(0, Math.sin(t * 14)) * 0.16;
        face('ibu', { t, eye: 1.2, pup: 0.7, mouth: 0.75, sweat: true });
      }
    },
  },

  // Scene 3a: Penjual Es Teh langsung bangkrut! (12.75 - 15.20s)
  {
    id: 's3a', a: 12.75, b: 15.20, set: 'KAMPUNG_SNOW', mood: 'snow', fov: 44, snow: true,
    vis: ['esteh'],
    cam: t => {
      const u = seg(t, 12.75, 15.10);
      cam.position.set(1660 + L(-18, 12, u), 52, L(170, 152, u));
      cam.lookAt(1660, 34, -14);
    },
    pose: t => {
      place('esteh', 1660, 0, 14, 0.12);
      shiver('esteh', t, 0.65);
      R('esteh', 'head', 0.25, 0, 0);
      face('esteh', { t, lid: 0.35, brow: -0.55, mouth: 0.25, tear: true });
    },
  },

  // Scene 3b: Penjual Bakso, Wedang Jahe & Mi Rebus mendadak jadi SULTAN! (15.20 - 19.65s)
  {
    id: 's3b', a: 15.20, b: 19.65, set: 'KAMPUNG_SNOW', mood: 'snow', fov: 46, snow: true,
    vis: ['sultan', 'bo', 'k1', 'k2', 'k3'],
    cam: t => {
      const u = seg(t, 15.20, 19.55);
      cam.position.set(1860 + L(46, -24, u), L(56, 52, u), L(188, 168, u));
      cam.lookAt(1860, 38, -12);
    },
    pose: t => {
      // Sultan standing proud & clearly visible above counter!
      place('sultan', 1860, 14, -36, 0);
      idle('sultan', t, 0.5);
      R('sultan', 'armL', -1.8 + Math.sin(t * 6) * 0.2, 0, -0.45);
      R('sultan', 'armR', -1.8 + Math.cos(t * 6) * 0.2, 0, 0.45);
      face('sultan', { t, mouth: 0.72, wide: 1.45 });

      // Eager villagers (including Bayu!) lining up for hot bakso
      const line = [
        { id: 'bo', x: 1834, z: 22, ry: PI - 0.25 },
        { id: 'k1', x: 1864, z: 28, ry: PI + 0.1 },
        { id: 'k2', x: 1894, z: 40, ry: PI + 0.3 },
        { id: 'k3', x: 1916, z: 54, ry: PI + 0.35 },
      ];
      line.forEach((p, i) => {
        place(p.id, p.x, 0, p.z, p.ry);
        get(p.id).position.y = Math.abs(Math.sin(t * 5 + i)) * 2.5;
        R(p.id, 'armR', -1.1, 0, 0.15);
        face(p.id, { t, mouth: 0.55, wide: 1.2 });
      });
    },
  },

  // Scene 4a: Motor matic pakai rantai salju, berjalan pelan sambil tergelincir (19.65 - 21.70s)
  {
    id: 's4a', a: 19.65, b: 21.70, set: 'STREET_TRANS', mood: 'snow', fov: 44, snow: true,
    vis: ['bo'],
    cam: t => {
      const u = lin(t, 19.65, 21.70);
      const mx = 1955 + u * 52;
      cam.position.set(mx + 18, 42, 152);
      cam.lookAt(mx + 2, 24, 12);
    },
    pose: t => {
      const u = lin(t, 19.65, 21.70);
      const mx = 1955 + u * 52;
      const slip = Math.sin(t * 7.5) * 0.24;
      const mot = get('tr_motor');
      mot.position.set(mx - 2000, 0, 12 + Math.sin(t * 4) * 5);
      mot.rotation.set(0, slip, Math.sin(t * 7.5) * 0.11);
      get('tr_motor_w0').rotation.z = -t * 4.5;
      get('tr_motor_w1').rotation.z = -t * 4.5;
      place('bo', mx - 6, 17, 12 + Math.sin(t * 4) * 5, PI / 2 + slip);
      R('bo', 'legL', -0.9, 0, 0); R('bo', 'legR', -0.9, 0, 0);
      R('bo', 'armL', -1.15, 0, -0.2); R('bo', 'armR', -1.15, 0, 0.2);
      face('bo', { t, eye: 1.25, pup: 0.65, mouth: 0.85, wide: 0.8, sweat: true });
    },
  },

  // Scene 4b: Abang Ojol ganti kendaraan jadi kereta luncur! (21.70 - 24.55s)
  {
    id: 's4b', a: 21.70, b: 24.55, set: 'STREET_TRANS', mood: 'snow', fov: 46, snow: true,
    vis: ['ojol', 'penumpang'],
    cam: t => {
      const u = lin(t, 21.70, 24.55);
      const sx = 2045 + u * 75;
      cam.position.set(sx + 34, 50, 205);
      cam.lookAt(sx + 26, 22, 16);
    },
    pose: t => {
      const u = lin(t, 21.70, 24.55);
      const sx = 2045 + u * 75;
      const sled = get('tr_sled');
      sled.position.set(sx - 2000, Math.abs(Math.sin(t * 10)) * 0.8, 16);
      place('penumpang', sx - 4, 8, 16, PI / 2);
      R('penumpang', 'legL', -1.4, 0, 0); R('penumpang', 'legR', -1.4, 0, 0);
      R('penumpang', 'armR', -2.3 + Math.sin(t * 9) * 0.35, 0, 0.25);
      face('penumpang', { t, mouth: 0.65, wide: 1.35 });
      place('ojol', sx + 56, 0, 16, PI / 2);
      walkPose('ojol', t * 11, 1.15);
      R('ojol', 'body', 0.28, 0, 0);
      R('ojol', 'armL', 0.75, 0, -0.15);
      R('ojol', 'armR', 0.75, 0, 0.15);
      face('ojol', { t, mouth: 0.6, wide: 1.2, sweat: true });
    },
  },

  // Scene 4c: Polisi tidur jadi arena seluncuran! (24.55 - 28.10s)
  {
    id: 's4c', a: 24.55, b: 28.10, set: 'STREET_TRANS', mood: 'snow', fov: 46, snow: true,
    vis: ['k1', 'k2', 'k3'],
    cam: t => {
      const u = seg(t, 24.55, 28.0);
      cam.position.set(2260 + L(-32, 32, u), 56, 188);
      cam.lookAt(2260, 20, 15);
    },
    pose: t => {
      // Kids repeatedly sliding joyfully over & down the snowy speed bump!
      const kids = [
        { id: 'k1', off: 0.0, z: -8 },
        { id: 'k2', off: 0.33, z: 16 },
        { id: 'k3', off: 0.66, z: 36 },
      ];
      kids.forEach(k => {
        const p = ((t - 24.55) * 0.65 + k.off) % 1.0;
        const x = L(2210, 2325, p);
        // Parabolic hill over the speed bump at x=2260!
        const d = (x - 2260) / 48;
        const y = Math.max(0, 18 * Math.exp(-d * d * 2.2));
        const pitch = -d * 0.45;
        place(k.id, x, y, k.z, PI / 2);
        get(k.id).rotation.z = pitch;
        R(k.id, 'legL', -1.25, 0, 0); R(k.id, 'legR', -1.25, 0, 0);
        R(k.id, 'armL', -2.55, 0, -0.45); R(k.id, 'armR', -2.55, 0, 0.45);
        face(k.id, { t, mouth: 1.0, wide: 1.35 });
      });
    },
  },

  // Scene 5a: Nggak punya jaket tebal -> Sarung 5 lapis, selimut bunga, karung beras 25 KG! (28.10 - 36.30s)
  {
    id: 's5a', a: 28.10, b: 36.30, set: 'JACKET_PARKIR', mood: 'snow', fov: 40, snow: true,
    vis: ['bo', 'bapak', 'selimutKid', 'karungMan'],
    cam: t => {
      if (t < 32.55) {
        // Bayu shivering in his summer t-shirt
        cam.position.set(3000 + L(10, -8, seg(t, 28.1, 32.5)), 38, L(96, 82, seg(t, 28.1, 32.5)));
        cam.lookAt(3000, 28, -20);
      } else if (t < 33.95) {
        // Montage 1: Bapak-bapak 5 sarung berlapis!
        cam.position.set(2954, 34, 62);
        cam.lookAt(2954, 24, -18);
      } else if (t < 35.05) {
        // Montage 2: Anak berselimut bunga seperti jubah!
        cam.position.set(3000, 34, 60);
        cam.lookAt(3000, 25, -18);
      } else {
        // Montage 3: Orang pakai karung beras "25 KG"!
        cam.position.set(3046, 34, 60);
        cam.lookAt(3046, 24, -18);
      }
    },
    pose: t => {
      get('jp_snowbank').visible = false;
      if (t < 32.55) {
        place('bo', 3000, 0, -20, 0);
        shiver('bo', t, 0.9);
        face('bo', { t, eye: 1.15, brow: -0.4, mouth: 0.55, wide: 1.25 });
        // Hide montage trio off-axis until 32.55
        place('bapak', 2800, -100, -20, 0);
        place('selimutKid', 2800, -100, -20, 0);
        place('karungMan', 2800, -100, -20, 0);
      } else {
        place('bo', 2800, -100, -20, 0);
        // Bapak-bapak waddling in 5 layers of sarung!
        place('bapak', 2954, 0, -18, Math.sin(t * 5) * 0.25);
        get('bapak').rotation.z = Math.sin(t * 7) * 0.09;
        R('bapak', 'armL', -0.4, 0, -0.75);
        R('bapak', 'armR', -0.4, 0, 0.75);
        face('bapak', { t, mouth: 0.45, wide: 1.15 });

        // Anak berselimut bunga hero pose!
        place('selimutKid', 3000, 0, -18, Math.sin(t * 3) * 0.35);
        R('selimutKid', 'armL', -0.5, 0, -0.55);
        R('selimutKid', 'armR', -2.1, 0, 0.35);
        face('selimutKid', { t, mouth: 0.75, wide: 1.35 });

        // Karung Beras 25 KG proud pose!
        place('karungMan', 3046, 0, -18, Math.sin(t * 4) * 0.18);
        idle('karungMan', t, 0.6);
        R('karungMan', 'armL', -0.3, 0, -0.45);
        R('karungMan', 'armR', -0.3, 0, 0.45);
        face('karungMan', { t, mouth: 0.55, wide: 1.2 });
      }
    },
  },

  // Scene 5b: Tukang Parkir pops out from behind snowbank! ("Priiit! Dua ribu, Bang.") (36.30 - 39.55s)
  {
    id: 's5b', a: 36.30, b: 39.55, set: 'JACKET_PARKIR', mood: 'snow', fov: 42, snow: true,
    vis: ['parkir'],
    cam: t => {
      const u = seg(t, 36.30, 39.40);
      cam.position.set(3000 + L(8, 0, u), L(40, 44, u), L(132, 114, u));
      cam.lookAt(3000, 34, 14);
    },
    pose: t => {
      get('jp_snowbank').visible = true;
      const pop = eob(lin(t, 36.55, 37.05));
      place('parkir', 3000, L(-24, 14, pop), 4, 0);
      R('parkir', 'armR', -1.85, 0, 0.35 + Math.sin(t * 14) * 0.35);
      R('parkir', 'armL', -0.4, 0, -0.25);
      face('parkir', { t, mouth: 0.45, wide: 1.25 });
    },
  },

  // Scene 6: Manusia Salju pertama di Indonesia (peci + sarung) + Pose ✌️ (39.55 - 44.40s)
  {
    id: 's6', a: 39.55, b: 44.40, set: 'SNOWMAN_YARD', mood: 'snow', fov: 44, snow: true,
    vis: ['bo', 'k1', 'k2'],
    cam: t => {
      const u = seg(t, 39.55, 44.20);
      cam.position.set(4004 + L(12, 0, u), L(44, 40, u), L(172, 152, u));
      cam.lookAt(4004, 28, 8);
    },
    pose: t => {
      get('sm_body').scale.set(1, 1, 1);
      get('sm_puddle').scale.set(0.01, 1, 0.01);

      place('bo', 3974, 0, 14, 0.25);
      place('k1', 4026, 0, 14, -0.25);
      place('k2', 4046, 0, 26, -0.35);

      const pose = seg(t, 41.6, 42.2);
      ['bo', 'k1', 'k2'].forEach((id, i) => {
        idle(id, t, 0.45);
        R(id, 'armR', L(-0.4, -2.25, pose), 0, L(0.1, 0.38, pose));
        R(id, 'armL', -0.3, 0, -0.15);
        get(id).position.y = pose * Math.abs(Math.sin(t * 6 + i)) * 2.0;
        face(id, { t, mouth: 0.72, wide: 1.4 });
      });
    },
  },

  // Scene 7: Twist! Flying up through clouds to majestic PUNCAK JAYA, PAPUA! (44.40 - 58.00s)
  {
    id: 's7', a: 44.40, b: 58.00, set: 'PUNCAK_JAYA', mood: 'golden', fov: 48, snow: false,
    vis: [],
    cam: t => {
      if (t < 48.4) {
        const u = seg(t, 44.4, 48.4);
        cam.position.set(5000 + L(-55, 24, u), L(24, 155, u), L(350, 330, u));
        cam.lookAt(5000, L(90, 132, u), -20);
      } else {
        const u = seg(t, 48.4, 58.0);
        const ang = L(0.18, -0.36, u);
        const rad = L(330, 270, u);
        cam.position.set(5000 + Math.sin(ang) * rad, L(155, 178, u), Math.cos(ang) * rad);
        cam.lookAt(5000, 126, -15);
      }
    },
    pose: t => {
      get('pj_clouds').position.x = Math.sin(t * 0.25) * 14;
      for (let i = 0; i < 9; i++) {
        get('pj_ice' + i).scale.set(1, 1, 1);
      }
    },
  },

  // Scene 8a: Time-lapse — Puncak Jaya glacier shrinking dramatically! (58.00 - 65.60s)
  {
    id: 's8a', a: 58.00, b: 65.60, set: 'PUNCAK_JAYA', mood: 'melt', fov: 46, snow: false,
    vis: [],
    cam: t => {
      const u = seg(t, 58.0, 65.6);
      cam.position.set(5000 + L(-75, -35, u), L(172, 186, u), L(275, 245, u));
      cam.lookAt(5000, 128, -15);
    },
    pose: t => {
      const m = seg(t, 58.2, 65.2);
      for (let i = 0; i < 9; i++) {
        const threshold = i >= 3 ? 0.68 : 1.0;
        const local = cl(m / threshold, 0, 1);
        const s = i === 0 ? L(1.0, 0.28, local) : (i < 3 ? L(1.0, 0.16, local) : L(1.0, 0.01, local));
        const ig = get('pj_ice' + i);
        ig.scale.set(s, Math.max(0.01, s * 0.85), s);
        if (i === 0) ig.position.y += (1 - s) * 38;
        if (i === 1 || i === 2) ig.position.y += (1 - s) * 26;
      }
    },
  },

  // Scene 8b: Emotional cut back to kampung — Manusia Salju melts, peci falls into puddle! (65.60 - 70.70s)
  {
    id: 's8b', a: 65.60, b: 70.70, set: 'SNOWMAN_YARD', mood: 'melt', fov: 42, snow: false,
    vis: ['bo', 'k1', 'k2'],
    cam: t => {
      const u = seg(t, 65.6, 70.6);
      cam.position.set(4002, L(42, 34, u), L(152, 134, u));
      cam.lookAt(4002, L(22, 14, u), 8);
    },
    pose: t => {
      const melt = seg(t, 65.8, 70.2);
      // Snowman squashes/melts down while puddle expands!
      const sy = L(0.95, 0.14, melt);
      const sxz = L(1.0, 0.58, melt);
      get('sm_body').scale.set(sxz, sy, sxz);
      const pud = L(0.25, 1.35, melt);
      get('sm_puddle').scale.set(pud, 1, pud);

      // Peci slides off and tumbles into the water puddle!
      const peci = get('sm_peci');
      const fall = seg(t, 67.1, 68.4);
      peci.position.y = L(47.5 * sy, 1.8, fall);
      peci.position.x = L(0, 11, fall);
      peci.position.z = L(8, 18, fall);
      peci.rotation.z = L(0.15 * melt, -1.42, fall);
      peci.rotation.x = L(0, 0.35, fall);

      // Kids watching sadly!
      place('bo', 3972, 0, 14, 0.45);
      place('k1', 4028, 0, 14, -0.45);
      place('k2', 4048, 0, 24, -0.55);
      ['bo', 'k1', 'k2'].forEach(id => {
        R(id, 'head', 0.32, 0, 0);
        R(id, 'body', 0.12, 0, 0);
        R(id, 'armL', 0.08, 0, -0.05);
        R(id, 'armR', 0.08, 0, 0.05);
        face(id, { t, lid: 0.35, brow: -0.55, mouth: 0.18, wide: 0.85, tear: t > 67.8 });
      });
    },
  },

  // Scene 9: Back to hot tropical reality! Sweating, spinning fan, opening window, gazing at Puncak Jaya on phone! (70.70 - 83.50s)
  {
    id: 's9', a: 70.70, b: 83.50, set: 'BEDROOM', mood: 'hot', fov: 42, snow: false,
    vis: ['bo'],
    cam: t => {
      if (t < 75.5) {
        // Waking up hot with spinning fan visible on the right!
        const u = seg(t, 70.7, 75.3);
        cam.position.set(L(22, 8, u), L(48, 44, u), L(86, 62, u));
        cam.lookAt(L(8, 4, u), L(36, 36, u), L(-36, -54, u));
      } else {
        // Warm close-up of Bayu smiling gently and looking at Puncak Jaya photo on his phone
        const u = seg(t, 75.5, 82.8);
        cam.position.set(L(18, 10, u), L(40, 38, u), L(46, 36, u));
        cam.lookAt(0, 31, -24);
      }
    },
    pose: t => {
      get('bd_outSnow').visible = false;
      get('bd_outHot').visible = true;
      // Spinning desk fan (callback!)
      get('bd_fanBlades').rotation.z = -t * 28;
      // Window opens to blazing tropical sunlight!
      const open = seg(t, 71.8, 73.2);
      get('bd_winL').rotation.y = -open * 1.45;
      get('bd_winR').rotation.y = open * 1.45;

      if (t < 75.5) {
        place('bo', -8, 0, -48, L(0.4, PI - 0.15, seg(t, 71.2, 72.2)));
        R('bo', 'armL', -1.2, 0, -0.35);
        R('bo', 'armR', -1.2, 0, 0.35);
        face('bo', { t, lid: 0.25, mouth: 0.45, sweat: true });
      } else {
        // Turns gently toward camera, holds phone showing Puncak Jaya, soft wistful smile!
        place('bo', 0, 0, -24, 0.12);
        idle('bo', t, 0.35);
        get('bo_phone').visible = true;
        R('bo', 'armR', -1.15, 0, -0.22);
        R('bo', 'foreR', -0.92, 0, -0.18);
        R('bo', 'head', 0.16, -0.06, 0);
        face('bo', { t, mouth: 0.42, wide: 1.25, lid: 0.18, sweat: t < 77.5 });
      }
    },
  },
];

/* ============================================================================
 * 2D OVERLAYS: FALLING SNOW, STEAM, TEXT CALLOUTS, PHOTO INSET & SUBTITLES
 * ============================================================================ */
function drawRoundRect(x, rx, ry, rw, rh, r) {
  x.beginPath();
  x.moveTo(rx + r, ry); x.arcTo(rx + rw, ry, rx + rw, ry + rh, r);
  x.arcTo(rx + rw, ry + rh, rx, ry + rh, r); x.arcTo(rx, ry + rh, rx, ry, r);
  x.arcTo(rx, ry, rx + rw, ry, r); x.closePath();
}

function drawSnowflakes(x, t, count = 65) {
  x.save();
  for (let i = 0; i < count; i++) {
    const seed = i * 97.31;
    const fx = ((seed * 17.3 + t * (28 + (i % 7) * 9) + Math.sin(t * 1.5 + i) * 36) % (W + 80)) - 40;
    const fy = ((seed * 23.7 + t * (120 + (i % 9) * 26)) % (H + 80)) - 40;
    const r = (3.5 + (i % 5) * 2.2) * K;
    x.fillStyle = `rgba(255,255,255,${0.55 + (i % 4) * 0.11})`;
    x.beginPath();
    x.arc(fx, fy, r, 0, PI * 2);
    x.fill();
  }
  x.restore();
}

function post(s, t) {
  const x = ox;

  // 1) Falling snow across snowy kampung scenes
  if (s.snow) {
    drawSnowflakes(x, t, 68);
  }

  // 2) Scene 1b: Giant comic shock badge "HAH?! ❄️"
  if (s.id === 's1b') {
    const pop = eob(lin(t, 1.95, 2.30));
    x.save();
    x.translate(W * 0.5, H * 0.17);
    x.scale(pop, pop);
    x.rotate(-0.04);
    x.font = `800 ${126 * K}px ${FONT}`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineJoin = 'round'; x.lineWidth = 22 * K; x.strokeStyle = '#1b1422';
    x.strokeText('HAH?! ❄️', 0, 0);
    x.fillStyle = '#ffd23f';
    x.fillText('HAH?! ❄️', 0, 0);
    x.restore();
  }

  // 3) Scene 3b: Warm steam puffs + "SULTAN 👑" badge
  if (s.id === 's3b') {
    x.save();
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.8 + i * 0.17) % 1;
      x.fillStyle = `rgba(255,255,255,${(1 - p) * 0.38})`;
      x.beginPath();
      x.arc(W * 0.56 + Math.sin(p * 6 + i) * 28 * K, H * 0.44 - p * 220 * K, (24 + p * 36) * K, 0, PI * 2);
      x.fill();
    }
    const pop = eob(lin(t, 17.5, 18.0));
    x.translate(W * 0.5, H * 0.11);
    x.scale(pop, pop);
    drawRoundRect(x, -210 * K, -54 * K, 420 * K, 108 * K, 28 * K);
    x.fillStyle = '#7f1d1d'; x.fill();
    x.lineWidth = 7 * K; x.strokeStyle = '#ffd23f'; x.stroke();
    x.fillStyle = '#ffd23f'; x.font = `800 ${58 * K}px ${FONT}`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('SULTAN 👑', 0, 2 * K);
    x.restore();
  }

  // 4) Scene 5b: Tukang Parkir speech bubble "Priiit! Dua ribu, Bang."
  if (s.id === 's5b' && t > 36.8) {
    const pop = eob(lin(t, 36.8, 37.2));
    x.save();
    x.translate(W * 0.5, H * 0.18);
    x.scale(pop, pop);
    drawRoundRect(x, -360 * K, -64 * K, 720 * K, 128 * K, 34 * K);
    x.fillStyle = '#ffffff'; x.fill();
    x.lineWidth = 8 * K; x.strokeStyle = '#ff6b1a'; x.stroke();
    x.fillStyle = '#1b1422'; x.font = `800 ${48 * K}px ${FONT}`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('"Priiit! Dua ribu, Bang." 🫡', 0, 2 * K);
    x.restore();
  }

  // 5) Scene 6: Pose ✌️ + Camera Flash!
  if (s.id === 's6') {
    if (t > 42.0 && t < 43.3) {
      const pop = eob(lin(t, 42.0, 42.4));
      x.save();
      x.translate(W * 0.5, H * 0.16);
      x.scale(pop, pop);
      x.font = `800 ${110 * K}px ${FONT}`;
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('✌️ 📸', 0, 0);
      x.restore();
    }
    if (t > 43.18 && t < 43.65) {
      const fl = 1 - lin(t, 43.18, 43.65);
      x.fillStyle = `rgba(255,255,255,${fl * 0.85})`;
      x.fillRect(0, 0, W, H);
    }
  }

  // 6) Scene 7: Majestic golden sun-ray glow + Title "PUNCAK JAYA, PAPUA 🏔️"
  if (s.id === 's7') {
    // Soft golden sun glare from top-right
    const sun = x.createRadialGradient(W * 0.86, H * 0.14, 10, W * 0.86, H * 0.14, W * 0.85);
    sun.addColorStop(0, 'rgba(255,244,200,0.48)');
    sun.addColorStop(0.4, 'rgba(255,214,120,0.16)');
    sun.addColorStop(1, 'rgba(255,214,120,0)');
    x.fillStyle = sun; x.fillRect(0, 0, W, H);

    if (t > 48.6) {
      const al = seg(t, 48.6, 49.5) * (1 - seg(t, 56.8, 57.9));
      x.save();
      x.globalAlpha = al;
      x.translate(W * 0.5, H * 0.16);
      drawRoundRect(x, -390 * K, -64 * K, 780 * K, 128 * K, 26 * K);
      x.fillStyle = 'rgba(15,28,52,0.72)'; x.fill();
      x.lineWidth = 4 * K; x.strokeStyle = '#ffd98a'; x.stroke();
      x.fillStyle = '#ffffff'; x.font = `800 ${50 * K}px ${FONT}`;
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('PUNCAK JAYA, PAPUA 🏔️', 0, -14 * K);
      x.fillStyle = '#ffd98a'; x.font = `700 ${30 * K}px ${FONT}`;
      x.fillText('4.884 MDPL  •  SALJU ABADI INDONESIA', 0, 32 * K);
      x.restore();
    }
  }

  // 7) Scene 8a: Subtle Time-lapse indicator (1988 -> 2026)
  if (s.id === 's8a') {
    const u = lin(t, 58.2, 65.2);
    const yr = Math.round(L(1988, 2026, u));
    x.save();
    x.translate(W * 0.5, H * 0.14);
    drawRoundRect(x, -220 * K, -46 * K, 440 * K, 92 * K, 22 * K);
    x.fillStyle = 'rgba(15,23,42,0.72)'; x.fill();
    x.lineWidth = 3 * K; x.strokeStyle = '#93c5fd'; x.stroke();
    x.fillStyle = '#bae6fd'; x.font = `700 ${26 * K}px ${FONT}`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('TIME-LAPSE GLETSER', 0, -20 * K);
    x.fillStyle = '#ffffff'; x.font = `800 ${46 * K}px ${FONT}`;
    x.fillText(`${yr}`, 0, 18 * K);
    x.restore();
  }

  // 8) Scene 9: Warm sunlight glare + Phone photo inset of Puncak Jaya + Fade to WHITE!
  if (s.id === 's9') {
    const glare = x.createRadialGradient(W * 0.5, H * 0.28, 20, W * 0.5, H * 0.28, W * 0.85);
    glare.addColorStop(0, 'rgba(255,248,200,0.34)');
    glare.addColorStop(1, 'rgba(255,210,100,0)');
    x.fillStyle = glare; x.fillRect(0, 0, W, H);

    // Floating phone-screen preview card when Bayu looks at Puncak Jaya photo (76.5 - 82.6s)
    if (t > 76.5) {
      const pop = eob(lin(t, 76.5, 77.1));
      x.save();
      x.translate(W * 0.72, H * 0.23);
      x.scale(pop, pop);
      drawRoundRect(x, -170 * K, -195 * K, 340 * K, 390 * K, 32 * K);
      x.fillStyle = '#0f172a'; x.fill();
      x.lineWidth = 8 * K; x.strokeStyle = '#ffffff'; x.stroke();
      // Mini Puncak Jaya illustration inside phone frame
      x.save();
      drawRoundRect(x, -152 * K, -175 * K, 304 * K, 300 * K, 20 * K);
      x.clip();
      const mg = x.createLinearGradient(0, -175 * K, 0, 125 * K);
      mg.addColorStop(0, '#1e6ec7'); mg.addColorStop(0.55, '#fde68a'); mg.addColorStop(1, '#334155');
      x.fillStyle = mg; x.fillRect(-152 * K, -175 * K, 304 * K, 300 * K);
      // Mountain rock
      x.fillStyle = '#334155';
      x.beginPath(); x.moveTo(-160 * K, 130 * K); x.lineTo(-10 * K, -60 * K); x.lineTo(155 * K, 130 * K); x.fill();
      // White glacier cap
      x.fillStyle = '#ffffff';
      x.beginPath(); x.moveTo(-64 * K, 10 * K); x.lineTo(-10 * K, -60 * K); x.lineTo(52 * K, 12 * K); x.lineTo(0, -8 * K); x.fill();
      x.restore();
      x.fillStyle = '#ffffff'; x.font = `800 ${26 * K}px ${FONT}`;
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('Puncak Jaya, Papua 🏔️', 0, 158 * K);
      x.restore();
    }
  }

  // Subtle vignette
  const v = x.createRadialGradient(W / 2, H / 2, W * 0.38, W / 2, H / 2, H * 0.74);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(15,20,38,0.22)');
  x.fillStyle = v; x.fillRect(0, 0, W, H);

  // Karaoke Subtitles
  const c = SUBS.find(q => t >= q.a && t < q.e);
  if (c) {
    const pop = 1 + 0.1 * (1 - eob(lin(t, c.a, c.a + 0.12)));
    const sz = 70 * K * pop;
    x.font = `800 ${sz}px ${FONT}`;
    x.lineJoin = 'round'; x.lineWidth = sz * 0.22; x.strokeStyle = '#181424'; x.textBaseline = 'middle';
    const ws = c.w.map(q => q[2].toUpperCase());
    const sp = x.measureText(' ').width;
    const wd = ws.map(q => x.measureText(q).width);
    const lines = [[]]; let lw = 0;
    ws.forEach((q, i) => {
      if (lw + wd[i] > W * 0.86 && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
      lines[lines.length - 1].push(i); lw += wd[i] + sp;
    });
    const yb = 0.785;
    lines.forEach((ln, li) => {
      const tw = ln.reduce((acc, i) => acc + wd[i] + sp, -sp);
      let px = W / 2 - tw / 2;
      const py = H * yb + (li - (lines.length - 1) / 2) * sz * 1.1;
      x.textAlign = 'left';
      ln.forEach(i => {
        const on = t >= c.w[i][0] && (i === ws.length - 1 || t < c.w[i + 1][0]);
        const hi = /SALJU|INDONESIA|SULTAN|OJOL|PARKIR|PECI|SARUNG|PUNCAK|JAYA|PAPUA|ABADI|NASA|GLETSER|KOMEN/.test(ws[i]);
        x.strokeText(ws[i], px, py);
        x.fillStyle = on ? '#ffd23f' : (hi ? '#a8f9e4' : '#ffffff');
        x.fillText(ws[i], px, py);
        px += wd[i] + sp;
      });
    });
    x.textAlign = 'center';
  }

  // Final fade to WHITE as requested ("Layar perlahan memudar ke putih")
  if (t > DUR - 0.9) {
    x.fillStyle = `rgba(255,255,255,${sm(lin(t, DUR - 0.9, DUR))})`;
    x.fillRect(0, 0, W, H);
  }
}

/* ============================================================================
 * RENDER LOOP
 * ============================================================================ */
const SETS = ['BEDROOM', 'KAMPUNG_SNOW', 'STREET_TRANS', 'JACKET_PARKIR', 'SNOWMAN_YARD', 'PUNCAK_JAYA'];
const ACTORS = ['bo', 'ibu', 'esteh', 'sultan', 'ojol', 'penumpang', 'bapak', 'selimutKid', 'karungMan', 'parkir', 'k1', 'k2', 'k3'];

window.render = function render(tn) {
  TN = cl(tn, 0, DUR);
  const t = TN;
  const s = SHOTS.find(q => t >= q.a && t < q.b) || SHOTS[SHOTS.length - 1];
  reset();
  SETS.forEach(n => get(n).visible = n === s.set);
  ACTORS.forEach(n => get(n).visible = (s.vis || []).includes(n));

  s.pose(t);
  cam.fov = s.fov; cam.aspect = W / H; cam.updateProjectionMatrix();
  s.cam(t);
  setLighting(s.mood, cam.position.x);
  scene.updateMatrixWorld(true);
  glRenderer.render(scene, cam);

  ox.globalCompositeOperation = 'source-over'; ox.globalAlpha = 1;
  drawBackdrop(ox, s);
  ox.drawImage(glRenderer.domElement, 0, 0);
  post(s, t);
};

window.render(0);
window.READY = true;
