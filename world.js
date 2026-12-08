import * as THREE from 'three';

/* ============================================================================
 * world.js — "Gimana Kalau Salju Turun di Indonesia?" (What If Series — Bayu)
 * Canonical Bayu rig (1:1 identical to resolusi-tahun-baru / hewan-bisa-ngomong)
 * Sets along X:
 *   BEDROOM       x=0     Bayu's bedroom + openable window + spinning fan
 *   KAMPUNG_SNOW  x=1000  Snowy kampung, zinc roofs, bakso cart, rooster, clothesline, es teh
 *   STREET_TRANS  x=2000  Snowy road, motor with snow chains, ojol sled, polisi tidur ramp
 *   JACKET_PARKIR x=3000  Snowy kampung corner + snowbank for Tukang Parkir
 *   SNOWMAN_YARD  x=4000  Snowy kampung yard + Manusia Salju (peci & sarung) + puddle
 *   PUNCAK_JAYA   x=5000  Majestic Puncak Jaya (Papua) + clouds + shrinkable glacier sheets
 * ============================================================================ */

export const PAL = {
  // Canonical Bayu palette
  skin: '#f2b48c', skinS: '#d98f68', skinL: '#ffcfae',
  hair: '#3a2418', hairL: '#5a3a26',
  shirt: '#2fb8a6', shirtD: '#21907f', shirtL: '#6fe0cf',
  shorts: '#2b3a67', shortsD: '#1f2b4f',
  shoe: '#f6f2ea', sole: '#e2574c',
  white: '#ffffff', pupil: '#15121a',
  mouthIn: '#6e1f2e', tongue: '#ff7f8f', teeth: '#fbf8f0', blush: '#ff9c9c',
  water: '#7fd8ff', tear: '#8fdcff', black: '#1b1922',
  metal: '#98a3b0', metalD: '#5f6875', chrome: '#dbe3ec', glass: '#bdeaff',
  // People variants
  skin2: '#c98a5e', skin2S: '#a86c44', skin3: '#ffd9bd', skin3S: '#e8b394',
  hair2: '#1d1414', hair3: '#8a4a2a',
  sh2: '#ff8a3d', sh2D: '#d96a22', sh3: '#9b7bff', sh3D: '#7a5ad8',
  sh4: '#ffd23f', sh4D: '#d8ad1c', sh5: '#ff6b9a', sh5D: '#d84b7a',
  ojolG: '#16a34a', ojolGD: '#15803d',
  parkirO: '#ff6b1a', parkirY: '#ffd23f',
  // Snow & Ice
  snow: '#f4f9ff', snowS: '#dce9f7', snowD: '#b9d4ee',
  ice: '#b5e8ff', iceD: '#7cc6f0', puddle: '#5eb8e8',
  // Kampung & Props
  wood: '#a8723f', woodD: '#7a4b26', woodL: '#d49a62',
  seng: '#8d99a6', sengD: '#66717d',
  wallCream: '#f6ead4', wallMint: '#d5ebd8', wallPeach: '#f8d8c2', wallBlue: '#cfe2f5',
  asphalt: '#4a5260', curb: '#cfd7e0',
  grass: '#52b868', grassD: '#3c924f', leaf: '#3da854',
  red: '#e8384c', orange: '#f97316', gold: '#ffd23f',
  bedWall: '#f4e8d2', bedFloor: '#a67b56', mattress: '#f7f1e3',
  blanket: '#5aa9e6', blanketD: '#3f87c4', pillow: '#fffdf4',
  // Puncak Jaya rock
  rock: '#434b59', rockD: '#2d3440', rockL: '#626d80',
  carrot: '#ff7a1a',
  // Sarung plaid colors
  sar1: '#c83e4d', sar2: '#2563eb', sar3: '#15803d', sar4: '#d97706', sar5: '#7c3aed',
  sack: '#e8d9b8', sackD: '#cbb892',
};

export function createWorld(scene) {
  const GRP = new Map();
  const CUB = new Map();
  const MATS = new Map();

  function mat(col, extra = {}) {
    const key = col + JSON.stringify(extra);
    if (MATS.has(key)) return MATS.get(key);
    const hex = PAL[col] || col;
    const m = new THREE.MeshLambertMaterial({ color: new THREE.Color(hex), ...extra });
    MATS.set(key, m);
    return m;
  }

  function G(name, origin = [0, 0, 0], parent = null) {
    const g = new THREE.Group();
    g.name = name;
    g.rotation.order = 'ZYX';
    g.userData.bbOrigin = [...origin];
    const po = parent ? (parent.userData.bbOrigin || [0, 0, 0]) : [0, 0, 0];
    g.position.set(origin[0] - po[0], origin[1] - po[1], origin[2] - po[2]);
    if (parent) parent.add(g);
    else scene.add(g);
    GRP.set(name, g);
    return g;
  }

  function C(name, f, t, col, parent = null, rot = null, org = null, matExtra = null) {
    const sx = Math.max(0.02, Math.abs(t[0] - f[0]));
    const sy = Math.max(0.02, Math.abs(t[1] - f[1]));
    const sz = Math.max(0.02, Math.abs(t[2] - f[2]));
    const cx = (f[0] + t[0]) / 2;
    const cy = (f[1] + t[1]) / 2;
    const cz = (f[2] + t[2]) / 2;
    const po = parent ? (parent.userData.bbOrigin || [0, 0, 0]) : [0, 0, 0];
    const geo = new THREE.BoxGeometry(sx, sy, sz);
    const m = matExtra ? mat(col, matExtra) : mat(col);
    const mesh = new THREE.Mesh(geo, m);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (rot) {
      const ro = org || [cx, cy, cz];
      const piv = new THREE.Group();
      piv.rotation.order = 'ZYX';
      piv.position.set(ro[0] - po[0], ro[1] - po[1], ro[2] - po[2]);
      piv.rotation.set(rot[0] * Math.PI / 180, rot[1] * Math.PI / 180, rot[2] * Math.PI / 180);
      mesh.position.set(cx - ro[0], cy - ro[1], cz - ro[2]);
      piv.add(mesh);
      if (parent) parent.add(piv);
      else scene.add(piv);
    } else {
      mesh.position.set(cx - po[0], cy - po[1], cz - po[2]);
      if (parent) parent.add(mesh);
      else scene.add(mesh);
    }
    CUB.set(name, mesh);
    return mesh;
  }

  const A = (v, o) => [v[0] + o[0], v[1] + o[1], v[2] + o[2]];
  const glow = (col, k = 0.6) => ({ emissive: new THREE.Color(PAL[col] || col), emissiveIntensity: k });

  function blob(name, c, s, col, p, r = 0.22, matExtra = null) {
    const [cx, cy, cz] = c, [sx, sy, sz] = s;
    C(name + '_a', [cx - sx / 2, cy - sy / 2 + sy * r, cz - sz / 2 + sz * r], [cx + sx / 2, cy + sy / 2 - sy * r, cz + sz / 2 - sz * r], col, p, null, null, matExtra);
    C(name + '_b', [cx - sx / 2 + sx * r, cy - sy / 2, cz - sz / 2 + sz * r], [cx + sx / 2 - sx * r, cy + sy / 2, cz + sz / 2 - sz * r], col, p, null, null, matExtra);
    C(name + '_c', [cx - sx / 2 + sx * r, cy - sy / 2 + sy * r, cz - sz / 2], [cx + sx / 2 - sx * r, cy + sy / 2 - sy * r, cz + sz / 2], col, p, null, null, matExtra);
  }

  function makeCanvasPlane(w, h, cw, ch, drawFn, parent, localPos, localRot = [0, 0, 0], name = null) {
    const cv = document.createElement('canvas');
    cv.width = cw; cv.height = ch;
    const ctx = cv.getContext('2d');
    if (drawFn) drawFn(ctx, cw, ch);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
    );
    plane.position.set(...localPos);
    plane.rotation.set(...localRot);
    if (name) { plane.name = name; CUB.set(name, plane); }
    parent.add(plane);
    return { mesh: plane, canvas: cv, ctx, tex };
  }

  /* ========================================================================
   * CANONICAL CHARACTER: BAYU (1:1 identical to resolusi-tahun-baru/world.js)
   * Faces +Z, height ~44 units
   * ======================================================================== */
  function kid(id, O, K = {}, opt = {}, parent = null) {
    const P = v => A(v, O);
    const R = G(id, O, parent);
    const KC = (n, f, t, col, p, r, o) => C(n, f, t, K[col] || col, p, r, o);

    const hips = G(id + '_hips', P([0, 10, 0]), R);
    [['L', -1], ['R', 1]].forEach(([s, sg]) => {
      const X = sg * 3;
      const lg = G(id + '_leg' + s, P([X, 10, 0]), hips);
      KC(id + '_short' + s, P([X - 3, 6.5, -3.2]), P([X + 3, 11, 3.2]), 'shorts', lg);
      KC(id + '_shin' + s, P([X - 2, 2.5, -2]), P([X + 2, 7, 2]), opt.longPants ? 'shorts' : 'skin', lg);
      KC(id + '_shoe' + s, P([X - 2.6, 0.8, -2.8]), P([X + 2.6, 3.4, 4.2]), 'shoe', lg);
      KC(id + '_sole' + s, P([X - 2.7, 0, -2.9]), P([X + 2.7, 0.9, 4.4]), 'sole', lg);
    });

    const body = G(id + '_body', P([0, 11, 0]), hips);
    KC(id + '_torso', P([-6, 10, -3.8]), P([6, 22, 3.8]), 'shirt', body);
    KC(id + '_hem', P([-6.1, 10, -3.9]), P([6.1, 11.2, 3.9]), 'shirtD', body);
    KC(id + '_stripe', P([-6.1, 15.5, -3.9]), P([6.1, 17, 3.9]), 'shirtL', body);
    KC(id + '_waist', P([-6.2, 9, -4]), P([6.2, 10.6, 4]), 'shorts', body);

    [['L', -1], ['R', 1]].forEach(([s, sg]) => {
      const ar = G(id + '_arm' + s, P([sg * 7, 21, 0]), body);
      KC(id + '_sleeve' + s, P([sg * 7 - 2.2, 16, -2.2]), P([sg * 7 + 2.2, 22.2, 2.2]), 'shirt', ar);
      const fa = G(id + '_fore' + s, P([sg * 7, 16, 0]), ar);
      KC(id + '_foreC' + s, P([sg * 7 - 1.7, 11.5, -1.7]), P([sg * 7 + 1.7, 16.4, 1.7]), opt.longSleeve ? 'shirt' : 'skin', fa);
      KC(id + '_hand' + s, P([sg * 7 - 2, 8.6, -2]), P([sg * 7 + 2, 12, 2]), 'skin', fa);
      KC(id + '_thumb' + s, P([sg * 7 - sg * 1.2 - 0.8, 10, 1.6]), P([sg * 7 - sg * 1.2 + 0.8, 11.8, 3]), 'skin', fa);
    });

    const nk = G(id + '_neck', P([0, 22, 0]), body);
    KC(id + '_neckC', P([-2.4, 21, -2.4]), P([2.4, 24.5, 2.4]), 'skin', nk);

    const hd = G(id + '_head', P([0, 23.5, 0]), nk);
    KC(id + '_skull', P([-9, 24, -8]), P([9, 41, 8]), 'skin', hd);
    KC(id + '_chin', P([-7.5, 23.2, -6]), P([7.5, 24.2, 6.5]), 'skin', hd);
    KC(id + '_earL', P([-10, 29, -1.5]), P([-9, 33, 1.5]), 'skinS', hd);
    KC(id + '_earR', P([9, 29, -1.5]), P([10, 33, 1.5]), 'skinS', hd);

    KC(id + '_hairTop', P([-9.6, 39.5, -8.6]), P([9.6, 43.5, 8.6]), 'hair', hd);
    KC(id + '_hairBack', P([-9.6, 28, -8.7]), P([9.6, 43, -6]), 'hair', hd);
    KC(id + '_hairSL', P([-9.7, 32, -8.6]), P([-8.7, 42, 5]), 'hair', hd);
    KC(id + '_hairSR', P([8.7, 32, -8.6]), P([9.7, 42, 5]), 'hair', hd);
    [[-8.6, -4, 37.5], [-4.2, 0.2, 36.5], [0, 4.6, 37.8], [4.4, 8.6, 37]].forEach(([a, b, y], i) =>
      C(id + '_fringe' + i, P([a, y, 7.4]), P([b, 41, 8.9]), i % 2 ? (K.hairL || 'hairL') : (K.hair || 'hair'), hd)
    );
    KC(id + '_tuft', P([-1, 43, -1]), P([1.5, 47, 1.2]), 'hair', hd, [0, 0, -25], P([0, 43, 0]));
    KC(id + '_nose', P([-1, 29.6, 8]), P([1, 31.6, 9.2]), 'skinS', hd);
    KC(id + '_blushL', P([-8, 27.2, 8]), P([-5, 28.6, 8.3]), 'blush', hd);
    KC(id + '_blushR', P([5, 27.2, 8]), P([8, 28.6, 8.3]), 'blush', hd);

    [['L', -1], ['R', 1]].forEach(([s, sg]) => {
      const ex = sg * 4.2;
      const eg = G(id + '_eye' + s, P([ex, 32, 8.2]), hd);
      KC(id + '_white' + s, P([ex - 2.6, 29, 8]), P([ex + 2.6, 35, 8.6]), 'white', eg);
      const pg = G(id + '_pup' + s, P([ex, 32, 8.7]), eg);
      KC(id + '_pupC' + s, P([ex - 0.9, 30.7, 8.6]), P([ex + 0.9, 33.1, 8.95]), 'pupil', pg);
      KC(id + '_spec' + s, P([ex - 0.1, 32.2, 8.95]), P([ex + 0.5, 32.9, 9.05]), 'white', pg);
      const lg = G(id + '_lid' + s, P([ex, 35.3, 8.7]), hd);
      KC(id + '_lidC' + s, P([ex - 2.8, 28.8, 8.62]), P([ex + 2.8, 35.3, 9.1]), 'skin', lg);
      const bg = G(id + '_brow' + s, P([ex, 37, 9]), hd);
      KC(id + '_browC' + s, P([ex - 2.6, 36.4, 8.7]), P([ex + 2.6, 37.6, 9.3]), 'hair', bg);
    });

    if (opt.long) {
      C(id + '_hairLong', P([-10, 20, -9]), P([10, 40, -5]), K.hair || 'hair', hd);
      C(id + '_hairLL', P([-10.2, 22, -8]), P([-9, 38, 3]), K.hair || 'hair', hd);
      C(id + '_hairLR', P([9, 22, -8]), P([10.2, 38, 3]), K.hair || 'hair', hd);
    }

    if (opt.kerudung) {
      C(id + '_kTop', P([-10.2, 38.5, -9.2]), P([10.2, 44.0, 8.8]), opt.kerudung, hd);
      C(id + '_kBack', P([-10.4, 18, -9.4]), P([10.4, 43, -5.5]), opt.kerudung, hd);
      C(id + '_kL', P([-10.4, 21, -8.5]), P([-8.6, 42, 6.8]), opt.kerudung, hd);
      C(id + '_kR', P([8.6, 21, -8.5]), P([10.4, 42, 6.8]), opt.kerudung, hd);
      C(id + '_kChest', P([-8.2, 14, 3.6]), P([8.2, 23, 5.2]), opt.kerudung, body);
    }

    if (opt.ojol) {
      // Green helmet (no real brand logo)
      C(id + '_helmT', P([-10.4, 37.5, -9.4]), P([10.4, 45.0, 9.4]), 'ojolG', hd);
      C(id + '_helmS', P([-10.6, 39.5, -9.5]), P([10.6, 41.5, 9.5]), 'black', hd);
      C(id + '_visor', P([-9.2, 33.8, 8.4]), P([9.2, 38.0, 10.6]), 'black', hd);
      // Black side stripes on green jacket
      C(id + '_ojL', P([-6.3, 10, -4.0]), P([-3.6, 22.1, 4.0]), 'black', body);
      C(id + '_ojR', P([3.6, 10, -4.0]), P([6.3, 22.1, 4.0]), 'black', body);
    }

    if (opt.sultan) {
      // Golden crown + shades!
      C(id + '_crB', P([-7.5, 42.5, -7.5]), P([7.5, 46.0, 7.5]), 'gold', hd, null, null, glow('gold', 0.35));
      for (let i = -2; i <= 2; i++) {
        C(id + '_crP' + i, P([i * 3 - 1.1, 46.0, 6.2]), P([i * 3 + 1.1, 49.0, 7.6]), 'gold', hd, null, null, glow('gold', 0.4));
      }
      C(id + '_shL', P([-7.6, 29.5, 9.0]), P([-0.9, 34.5, 9.8]), 'black', hd);
      C(id + '_shR', P([0.9, 29.5, 9.0]), P([7.6, 34.5, 9.8]), 'black', hd);
      C(id + '_shB', P([-1.1, 32.5, 9.1]), P([1.1, 33.5, 9.8]), 'black', hd);
    }

    if (opt.sarung5) {
      // 5 layers of colorful plaid sarung puffed out like a round ball!
      const cols = ['sar1', 'sar2', 'sar3', 'sar4', 'sar5'];
      cols.forEach((sc, i) => {
        const w = 13.5 - i * 0.7;
        const y0 = 5.5 + i * 3.1;
        blob(id + '_s5_' + i, P([0, y0 + 2.2, 0]), [w * 2, 5.5, w * 1.85], sc, body, 0.25);
        // Plaid accent stripe
        C(id + '_s5p_' + i, P([-w * 0.96, y0 + 1.8, -w * 0.88]), P([w * 0.96, y0 + 2.6, w * 0.88]), 'white', body);
      });
      // Peci on bapak-bapak
      C(id + '_peci', P([-9.2, 41.0, -8.2]), P([9.2, 46.2, 8.2]), 'black', hd);
    }

    if (opt.blanketCape) {
      // Floral blanket wrapped over shoulders like a superhero cape!
      C(id + '_capeB', P([-10.5, 4.0, -5.8]), P([10.5, 22.8, -3.6]), '#f9a8d4', body, [10, 0, 0], P([0, 22, -4]));
      C(id + '_capeSh', P([-8.8, 19.5, -5.0]), P([8.8, 23.0, 4.5]), '#f9a8d4', body);
      // Cute flower dots on cape
      [[-5, 16], [4, 14], [-3, 9], [5, 8], [0, 12]].forEach(([fx, fy], i) => {
        C(id + '_fl' + i, P([fx - 1.5, fy - 1.5, -6.2]), P([fx + 1.5, fy + 1.5, -5.4]), i % 2 ? '#ffe066' : '#ef4444', body);
      });
    }

    if (opt.riceSack) {
      // Karung beras "25 KG" worn as a tunic!
      C(id + '_sackB', P([-9.4, 5.5, -6.4]), P([9.4, 22.4, 6.4]), 'sack', body);
      C(id + '_sackT', P([-9.6, 20.5, -6.6]), P([9.6, 22.6, 6.6]), 'red', body);
      makeCanvasPlane(16, 12, 256, 192, (ctx, cw, ch) => {
        ctx.fillStyle = '#e8d9b8'; ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, cw - 16, ch - 16);
        ctx.fillStyle = '#15803d'; ctx.font = '800 32px "Baloo 2", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('BERAS PULEN', cw / 2, 62);
        ctx.fillStyle = '#dc2626'; ctx.font = '800 62px "Baloo 2", sans-serif';
        ctx.fillText('25 KG', cw / 2, 144);
      }, body, [0, 3.0, 6.6], [0, 0, 0], id + '_sackLbl');
    }

    if (opt.parkir) {
      // Thick puffy winter jacket + orange parking vest + reflective stripes + cap + whistle!
      blob(id + '_puf', P([0, 15.5, 0]), [17.5, 14.5, 12.0], '#1e3a5f', body, 0.25);
      C(id + '_vest', P([-8.8, 10.5, -6.1]), P([8.8, 21.5, 6.1]), 'parkirO', body);
      C(id + '_ref1', P([-9.0, 13.0, -6.25]), P([9.0, 14.4, 6.25]), 'parkirY', body, null, null, glow('parkirY', 0.45));
      C(id + '_ref2', P([-9.0, 17.5, -6.25]), P([9.0, 18.8, 6.25]), 'parkirY', body, null, null, glow('parkirY', 0.45));
      // Warm beanie + cap
      C(id + '_pCap', P([-9.8, 39.5, -8.8]), P([9.8, 45.0, 8.8]), 'parkirO', hd);
      C(id + '_pBrim', P([-9.6, 39.2, 8.6]), P([9.6, 40.5, 14.2]), 'black', hd);
      // Whistle at mouth!
      C(id + '_whist', P([-1.0, 26.2, 8.4]), P([1.0, 27.6, 12.2]), 'chrome', hd);
    }

    const mg = G(id + '_mouth', P([0, 27.6, 8.2]), hd);
    KC(id + '_mIn', P([-3, 25.4, 8]), P([3, 27.6, 8.4]), 'mouthIn', mg);
    KC(id + '_teeth', P([-2.6, 27, 8.4]), P([2.6, 27.6, 8.5]), 'teeth', mg);
    KC(id + '_tongue', P([-2, 25.4, 8.4]), P([2, 26.2, 8.5]), 'tongue', mg);

    const sw = G(id + '_sweat', P([9, 36, 6]), hd);
    blob(id + '_swC', P([9.4, 36, 6]), [1.8, 2.8, 1.8], 'water', sw, 0.3);

    [['L', -1], ['R', 1]].forEach(([s, sg]) => {
      const tg = G(id + '_tear' + s, P([sg * 6.6, 29.5, 8.7]), hd);
      C(id + '_tearC' + s, P([sg * 6.6 - 0.7, 28.2, 8.6]), P([sg * 6.6 + 0.7, 30.2, 9.2]), 'tear', tg);
    });

    // Phone prop on right forearm (with Puncak Jaya photo screen for Scene 9!)
    const fa = GRP.get(id + '_foreR');
    const ph = G(id + '_phone', P([7, 9.5, 2.6]), fa);
    C(id + '_phB', P([5.0, 6.8, 1.8]), P([9.0, 13.8, 3.0]), 'black', ph);
    makeCanvasPlane(3.4, 6.0, 128, 224, (ctx, cw, ch) => {
      const g = ctx.createLinearGradient(0, 0, 0, ch);
      g.addColorStop(0, '#38bdf8'); g.addColorStop(0.55, '#fde68a'); g.addColorStop(1, '#334155');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
      // Mountain peak silhouette + white glacier cap
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.moveTo(0, ch); ctx.lineTo(cw * 0.45, ch * 0.34); ctx.lineTo(cw * 0.75, ch * 0.48); ctx.lineTo(cw, ch); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(cw * 0.31, ch * 0.54); ctx.lineTo(cw * 0.45, ch * 0.34); ctx.lineTo(cw * 0.62, ch * 0.52); ctx.fill();
    }, ph, [0, 0.8, 0.55], [0, 0, 0], id + '_phS');
    ph.visible = false;

    return R;
  }

  /* ========================================================================
   * HELPER: SNOWY INDONESIAN HOUSE (ATAP SENG BERSALJU)
   * ======================================================================== */
  function makeKampungHouse(name, O, w, h, d, wallCol, parent, snowy = true) {
    const H = G(name, O, parent);
    const P = v => A(v, O);
    C(name + '_w', P([-w / 2, 0, -d / 2]), P([w / 2, h, d / 2]), wallCol, H);
    // Door + windows
    C(name + '_dr', P([-9, 0, d / 2 - 0.5]), P([9, 32, d / 2 + 1.2]), 'woodD', H);
    C(name + '_wnL', P([-w / 2 + 10, 18, d / 2 - 0.5]), P([-16, 36, d / 2 + 1.2]), 'glass', H);
    C(name + '_wnR', P([16, 18, d / 2 - 0.5]), P([w / 2 - 10, 36, d / 2 + 1.2]), 'glass', H);
    // Corrugated zinc roof (atap seng) pitched left/right
    const rw = w * 0.58;
    C(name + '_rfL', P([-rw, h - 2, -d / 2 - 8]), P([4, h + 4, d / 2 + 8]), 'seng', H, [0, 0, 22], P([0, h + 14, 0]));
    C(name + '_rfR', P([-4, h - 2, -d / 2 - 8]), P([rw, h + 4, d / 2 + 8]), 'sengD', H, [0, 0, -22], P([0, h + 14, 0]));
    if (snowy) {
      // Thick snow blanket on zinc roof!
      C(name + '_snL', P([-rw - 1, h + 3.5, -d / 2 - 9]), P([4, h + 9.5, d / 2 + 9]), 'snow', H, [0, 0, 22], P([0, h + 14, 0]));
      C(name + '_snR', P([-4, h + 3.5, -d / 2 - 9]), P([rw + 1, h + 9.5, d / 2 + 9]), 'snow', H, [0, 0, -22], P([0, h + 14, 0]));
      // Cute icicles along front eave
      for (let i = -3; i <= 3; i++) {
        const ix = i * (w * 0.13);
        C(name + '_ic' + i, P([ix - 1.0, h - 6 - (Math.abs(i) % 2) * 3, d / 2 + 6]), P([ix + 1.0, h + 1, d / 2 + 8]), 'ice', H);
      }
    }
    return H;
  }

  /* ========================================================================
   * HELPER: MOTOR MATIC 3D (optional snow cover or snow chains!)
   * ======================================================================== */
  function makeMotor(name, O, parent, opt = {}) {
    const M = G(name, O, parent);
    const P = v => A(v, O);
    // Wheels (aligned along X so motor faces +X or -X; here faces +X)
    const wxs = [-16, 16];
    wxs.forEach((wx, wi) => {
      const wg = G(name + '_w' + wi, P([wx, 9, 0]), M);
      blob(name + '_tire' + wi, P([wx, 9, 0]), [17, 17, 6.5], 'black', wg, 0.25);
      blob(name + '_rim' + wi, P([wx, 9, 0]), [9, 9, 7.2], 'chrome', wg, 0.25);
      if (opt.chains) {
        // Metallic snow chains wrapped visibly around tire!
        for (let k = 0; k < 6; k++) {
          const ang = k * 30;
          C(name + '_ch' + wi + '_' + k, P([wx - 9.2, 8.0, -3.8]), P([wx + 9.2, 10.0, 3.8]), 'chrome', wg, [0, 0, ang], P([wx, 9, 0]), glow('chrome', 0.2));
        }
      }
    });
    // Body & footboard
    C(name + '_deck', P([-12, 8, -6]), P([10, 12, 6]), 'black', M);
    C(name + '_rear', P([-22, 12, -7.5]), P([2, 23, 7.5]), opt.col || 'red', M);
    C(name + '_seat', P([-20, 23, -6.5]), P([1, 27, 6.5]), 'black', M);
    C(name + '_front', P([8, 12, -7]), P([18, 30, 7]), opt.col || 'red', M, [0, 0, -14], P([12, 16, 0]));
    C(name + '_head', P([10, 30, -9]), P([18, 36, 9]), opt.col || 'red', M);
    C(name + '_lamp', P([17.5, 31, -4]), P([19.2, 35, 4]), 'gold', M, null, null, glow('gold', 0.7));
    C(name + '_barL', P([12, 33, -15]), P([14, 35, -8]), 'black', M);
    C(name + '_barR', P([12, 33, 8]), P([14, 35, 15]), 'black', M);
    if (opt.snowy) {
      blob(name + '_sn1', P([-10, 28, 0]), [22, 6, 14], 'snow', M, 0.3);
      blob(name + '_sn2', P([14, 37, 0]), [11, 5, 16], 'snow', M, 0.3);
    }
    return M;
  }

  /* ========================================================================
   * HELPER: GEROBAK BAKSO
   * ======================================================================== */
  function makeGerobak(name, O, parent, opt = {}) {
    const B = G(name, O, parent);
    const P = v => A(v, O);
    // Wheels
    blob(name + '_wL', P([-24, 9, 14]), [18, 18, 4], 'black', B, 0.25);
    blob(name + '_wR', P([24, 9, 14]), [18, 18, 4], 'black', B, 0.25);
    blob(name + '_wBL', P([-24, 9, -14]), [18, 18, 4], 'black', B, 0.25);
    blob(name + '_wBR', P([24, 9, -14]), [18, 18, 4], 'black', B, 0.25);
    // Lower wooden body
    C(name + '_base', P([-32, 12, -16]), P([32, 38, 16]), opt.col || 'wood', B);
    C(name + '_trim', P([-33, 35, -17]), P([33, 39, 17]), 'woodD', B);
    // Glass showcase on left, soup pot on right
    C(name + '_case', P([-28, 39, -13]), P([-2, 62, 13]), 'glass', B, null, null, { transparent: true, opacity: 0.65 });
    C(name + '_pot', P([6, 36, -10]), P([24, 52, 10]), 'chrome', B);
    // Roof posts & roof
    [[-30, -14], [30, -14], [-30, 14], [30, 14]].forEach(([px, pz], i) =>
      C(name + '_p' + i, P([px - 1.6, 38, pz - 1.6]), P([px + 1.6, 76, pz + 1.6]), 'woodD', B)
    );
    C(name + '_roof', P([-36, 74, -20]), P([36, 79, 20]), opt.roof || 'red', B);
    if (opt.snowy) {
      blob(name + '_sn', P([0, 81, 0]), [74, 7, 42], 'snow', B, 0.3);
    }
    // Signboard
    makeCanvasPlane(64, 15, 512, 120, (ctx, cw, ch) => {
      ctx.fillStyle = opt.signBg || '#b91c1c'; ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, cw - 8, ch - 8);
      ctx.fillStyle = opt.signFg || '#ffffff'; ctx.font = '800 44px "Baloo 2", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(opt.label || 'BAKSO & MI REBUS', cw / 2, ch / 2 + 2);
    }, B, [0, 68, 17.5], [0, 0, 0], name + '_sign');
    return B;
  }

  /* ========================================================================
   * CAST
   * ======================================================================== */
  kid('bo', [0, 0, 0]); // Canonical Bayu!
  kid('ibu', [0, 0, 0], { shirt: 'sh5', shirtD: 'sh5D', shirtL: 'sh4', shorts: 'sh5D', hair: 'hair2', skin: 'skin2', skinS: 'skin2S' }, { kerudung: '#e11d48', longPants: true });
  kid('esteh', [0, 0, 0], { shirt: '#38bdf8', shirtD: '#0284c7', shirtL: 'white', shorts: 'shortsD', hair: 'hair2', skin: 'skin2', skinS: 'skin2S' });
  kid('sultan', [0, 0, 0], { shirt: '#b91c1c', shirtD: '#7f1d1d', shirtL: 'gold', shorts: 'black', hair: 'hair2' }, { sultan: true, longPants: true });
  kid('ojol', [0, 0, 0], { shirt: 'ojolG', shirtD: 'ojolGD', shirtL: 'ojolG', shorts: 'black', hair: 'hair2', skin: 'skin2', skinS: 'skin2S' }, { ojol: true, longPants: true, longSleeve: true });
  kid('penumpang', [0, 0, 0], { shirt: 'sh3', shirtD: 'sh3D', shirtL: 'white', shorts: 'shortsD', hair: 'hair2', skin: 'skin3', skinS: 'skin3S' }, { long: true });
  kid('bapak', [0, 0, 0], { shirt: 'sar1', shirtD: 'sar1', shirtL: 'white', shorts: 'sar2', hair: 'hair2', skin: 'skin2', skinS: 'skin2S' }, { sarung5: true, longPants: true });
  kid('selimutKid', [0, 0, 0], { shirt: 'sh4', shirtD: 'sh4D', shirtL: 'white', shorts: 'shorts', hair: 'hair3' }, { blanketCape: true });
  kid('karungMan', [0, 0, 0], { shirt: 'sack', shirtD: 'sackD', shirtL: 'sack', shorts: 'shortsD', hair: 'hair2', skin: 'skin2', skinS: 'skin2S' }, { riceSack: true, longPants: true });
  kid('parkir', [0, 0, 0], { shirt: 'parkirO', shirtD: '#c2410c', shirtL: 'parkirY', shorts: 'black', hair: 'hair2', skin: 'skin2', skinS: 'skin2S' }, { parkir: true, longPants: true, longSleeve: true });
  kid('k1', [0, 0, 0], { shirt: 'sh2', shirtD: 'sh2D', shirtL: 'white', shorts: 'shortsD', hair: 'hair2' });
  kid('k2', [0, 0, 0], { shirt: 'sh5', shirtD: 'sh5D', shirtL: 'white', shorts: 'sh3', hair: 'hair2', skin: 'skin3', skinS: 'skin3S' }, { long: true });
  kid('k3', [0, 0, 0], { shirt: 'sh4', shirtD: 'sh4D', shirtL: 'white', shorts: 'shorts', hair: 'hair3', skin: 'skin2', skinS: 'skin2S' });

  /* ========================================================================
   * SET 1: BEDROOM (x = 0) — Bayu's room + window + spinning fan!
   * ======================================================================== */
  const BED = G('BEDROOM', [0, 0, 0]);
  C('bd_floor', [-130, -4, -120], [130, 0, 120], 'bedFloor', BED);
  C('bd_wallL', [-130, 0, -120], [-122, 135, 120], 'bedWall', BED);
  C('bd_wallR', [122, 0, -120], [130, 135, 120], 'bedWall', BED);
  // Back wall split around window opening (x in [-44, 44], y in [34, 96])
  C('bd_wallBL', [-130, 0, -96], [-44, 135, -88], 'bedWall', BED);
  C('bd_wallBR', [44, 0, -96], [130, 135, -88], 'bedWall', BED);
  C('bd_wallBT', [-44, 96, -96], [44, 135, -88], 'bedWall', BED);
  C('bd_wallBB', [-44, 0, -96], [44, 34, -88], 'bedWall', BED);
  // Window frame + openable shutters
  C('bd_wFrameT', [-46, 94, -97], [46, 98, -86], 'woodD', BED);
  C('bd_wFrameB', [-46, 32, -97], [46, 36, -86], 'woodD', BED);
  const winL = G('bd_winL', [-44, 65, -92], BED);
  C('bd_winLC', [-44, 36, -93], [0, 94, -90], 'wood', winL);
  C('bd_winLG', [-39, 42, -92], [-5, 88, -91], 'glass', winL, null, null, { transparent: true, opacity: 0.4 });
  const winR = G('bd_winR', [44, 65, -92], BED);
  C('bd_winRC', [0, 36, -93], [44, 94, -90], 'wood', winR);
  C('bd_winRG', [5, 42, -92], [39, 88, -91], 'glass', winR, null, null, { transparent: true, opacity: 0.4 });

  // Bed on the left-center
  C('bd_bedF', [-84, 0, -56], [-18, 14, 32], 'woodD', BED);
  C('bd_headb', [-84, 14, -60], [-18, 46, -54], 'woodD', BED);
  C('bd_matt', [-82, 14, -54], [-20, 24, 30], 'mattress', BED);
  C('bd_pill', [-74, 24, -50], [-28, 31, -30], 'pillow', BED);
  C('bd_blnk', [-83, 24, -22], [-19, 29, 31], 'blanket', BED);

  // Nightstand + Spinning Desk Fan (Kipas Angin — Scene 9 callback!)
  C('bd_stand', [42, 0, -68], [86, 26, -34], 'wood', BED);
  const fan = G('bd_fan', [64, 26, -50], BED);
  C('bd_fBase', [54, 26, -58], [74, 29, -42], 'white', fan);
  C('bd_fNeck', [62, 29, -52], [66, 46, -48], 'chrome', fan);
  C('bd_fHead', [60, 44, -56], [68, 52, -44], '#38bdf8', fan);
  const fanBlades = G('bd_fanBlades', [64, 48, -43], fan);
  C('bd_fb1', [61.5, 36, -43.6], [66.5, 60, -42.4], '#38bdf8', fanBlades);
  C('bd_fb2', [52, 45.5, -43.6], [76, 50.5, -42.4], '#38bdf8', fanBlades);
  C('bd_fbHub', [61.5, 45.5, -44.2], [66.5, 50.5, -41.8], 'white', fanBlades);

  // Outdoor backdrop visible through the window: SNOWY vs HOT TROPICAL
  const outSnow = G('bd_outSnow', [0, 0, -180], BED);
  C('bd_osG', [-240, -10, -340], [240, 2, -100], 'snow', outSnow);
  makeKampungHouse('bd_osH1', [-55, 0, -210], 86, 52, 60, 'wallPeach', outSnow, true);
  makeKampungHouse('bd_osH2', [58, 0, -230], 90, 56, 60, 'wallMint', outSnow, true);

  const outHot = G('bd_outHot', [0, 0, -180], BED);
  C('bd_ohG', [-240, -10, -340], [240, 2, -100], 'grass', outHot);
  makeKampungHouse('bd_ohH1', [-55, 0, -210], 86, 52, 60, 'wallPeach', outHot, false);
  makeKampungHouse('bd_ohH2', [58, 0, -230], 90, 56, 60, 'wallMint', outHot, false);
  // Blazing tropical sun outside window
  blob('bd_sun', [28, 108, -280], [34, 34, 14], '#ffe066', outHot, 0.3, glow('#ffd23f', 1.2));
  outHot.visible = false;

  /* ========================================================================
   * SET 2: KAMPUNG_SNOW (x = 1000) — Snowy kampung, Rooster, Jemuran, Es Teh & Sultan Bakso!
   * ======================================================================== */
  const KS = G('KAMPUNG_SNOW', [1000, 0, 0]);
  const KP = v => A(v, [1000, 0, 0]);
  C('ks_ground', KP([-320, -4, -260]), KP([950, 0, 260]), 'snow', KS);
  C('ks_road', KP([-320, -2, 18]), KP([950, 0.5, 118]), 'snowS', KS);

  // Zone A (x=1000): Snowy Kampung reveal (atap seng, gerobak bakso, motor bersalju)
  makeKampungHouse('ks_h1', KP([-110, 0, -70]), 110, 62, 82, 'wallPeach', KS, true);
  makeKampungHouse('ks_h2', KP([20, 0, -82]), 118, 68, 86, 'wallCream', KS, true);
  makeKampungHouse('ks_h3', KP([150, 0, -72]), 108, 60, 80, 'wallMint', KS, true);
  makeGerobak('ks_bakso1', KP([-42, 0, 32]), KS, { snowy: true, label: 'BAKSO MALANG' });
  makeMotor('ks_mot1', KP([52, 0, 48]), KS, { snowy: true, col: 'red' });

  // Zone B (x=1220): Snowy wooden fence + 3D Rooster (Ayam Jago menggigil!)
  C('ks_fP1', KP([175, 0, -10]), KP([183, 36, -2]), 'woodD', KS);
  C('ks_fP2', KP([265, 0, -10]), KP([273, 36, -2]), 'woodD', KS);
  C('ks_fBar1', KP([172, 26, -9]), KP([276, 32, -3]), 'wood', KS);
  C('ks_fBar2', KP([172, 12, -9]), KP([276, 18, -3]), 'wood', KS);
  C('ks_fSnow', KP([172, 32, -10]), KP([276, 35.5, -2]), 'snow', KS);
  const rooster = G('rooster', KP([224, 35.5, -6]), KS);
  const RP = v => A(v, KP([224, 35.5, -6]));
  // Rooster legs
  C('rt_legL', RP([-3.5, 0, -1]), RP([-1.5, 9, 1]), 'gold', rooster);
  C('rt_legR', RP([1.5, 0, -1]), RP([3.5, 9, 1]), 'gold', rooster);
  // Plump rooster body
  blob('rt_body', RP([0, 14, 0]), [15, 13, 21], '#f8fafc', rooster, 0.25);
  C('rt_wingL', RP([-9, 11, -5]), RP([-6.5, 18, 6]), '#c2410c', rooster);
  C('rt_wingR', RP([6.5, 11, -5]), RP([9, 18, 6]), '#c2410c', rooster);
  // Colorful tail feathers
  C('rt_tail1', RP([-2, 17, -14]), RP([2, 29, -8]), '#15803d', rooster, [-28, 0, 0], RP([0, 18, -9]));
  C('rt_tail2', RP([-3, 15, -17]), RP([3, 25, -11]), '#b91c1c', rooster, [-45, 0, 0], RP([0, 16, -10]));
  // Neck + head + comb + beak
  const rHead = G('rooster_head', RP([0, 21, 9]), rooster);
  C('rt_neck', RP([-3.5, 18, 6]), RP([3.5, 26, 12]), '#f97316', rHead);
  blob('rt_hd', RP([0, 27, 10]), [9, 9, 10], '#f8fafc', rHead, 0.25);
  C('rt_comb', RP([-1.2, 31, 7]), RP([1.2, 36.5, 13]), 'red', rHead);
  C('rt_watt', RP([-1.4, 22.5, 13]), RP([1.4, 25.5, 15.5]), 'red', rHead);
  C('rt_beakT', RP([-1.6, 26.5, 14.5]), RP([1.6, 28.5, 20.0]), 'gold', rHead);
  C('rt_beakB', RP([-1.4, 24.8, 14.5]), RP([1.4, 26.5, 19.2]), 'gold', rHead);
  C('rt_eyeL', RP([-4.6, 27.5, 11]), RP([-4.0, 29.2, 13]), 'black', rHead);
  C('rt_eyeR', RP([4.0, 27.5, 11]), RP([4.6, 29.2, 13]), 'black', rHead);

  // Zone C (x=1440): Clothesline (Jemuran Baju Beku Kaku Kayak Papan!)
  C('ks_jP1', KP([380, 0, -10]), KP([386, 62, -4]), 'woodD', KS);
  C('ks_jP2', KP([500, 0, -10]), KP([506, 62, -4]), 'woodD', KS);
  C('ks_jLine', KP([384, 54, -8]), KP([502, 55.5, -6]), 'chrome', KS);
  // 4 Frozen board-stiff clothes (slightly tilted outward like rigid plywood boards + icy glaze!)
  const frozenClothes = [
    { x: 404, col: '#ef4444', w: 18, h: 24, name: 'fc0' },
    { x: 430, col: '#3b82f6', w: 16, h: 26, name: 'fc1' },
    { x: 456, col: '#f59e0b', w: 18, h: 23, name: 'fc2' },
    { x: 482, col: '#10b981', w: 16, h: 25, name: 'fc3' },
  ];
  frozenClothes.forEach((fc, idx) => {
    const fg = G('ks_' + fc.name, KP([fc.x, 54, -7]), KS);
    C('ks_' + fc.name + '_b', KP([fc.x - fc.w / 2, 54 - fc.h, -8.2]), KP([fc.x + fc.w / 2, 54, -5.8]), fc.col, fg);
    // Rigid sleeves sticking straight out!
    C('ks_' + fc.name + '_sL', KP([fc.x - fc.w / 2 - 6, 46, -8.2]), KP([fc.x - fc.w / 2, 53, -5.8]), fc.col, fg);
    C('ks_' + fc.name + '_sR', KP([fc.x + fc.w / 2, 46, -8.2]), KP([fc.x + fc.w / 2 + 6, 53, -5.8]), fc.col, fg);
    // Ice sheen & icicles hanging off bottom of shirt!
    C('ks_' + fc.name + '_ice', KP([fc.x - fc.w / 2 - 0.6, 54 - fc.h - 0.6, -8.6]), KP([fc.x + fc.w / 2 + 0.6, 54.4, -5.4]), 'ice', fg, null, null, { transparent: true, opacity: 0.45 });
    C('ks_' + fc.name + '_ic1', KP([fc.x - 4, 54 - fc.h - 5, -7.8]), KP([fc.x - 2, 54 - fc.h, -6.2]), 'ice', fg);
    C('ks_' + fc.name + '_ic2', KP([fc.x + 2, 54 - fc.h - 7, -7.8]), KP([fc.x + 4, 54 - fc.h, -6.2]), 'ice', fg);
    fg.rotation.x = 0.28 + (idx % 2) * 0.12; // Frozen sticking out stiffly!
  });

  // Zone D (x=1660): Frozen ES TEH JUMBO Booth (Bangkrut!)
  makeGerobak('ks_estehCart', KP([660, 0, -28]), KS, {
    snowy: true, col: '#0284c7', roof: '#0369a1',
    signBg: '#0c4a6e', signFg: '#bae6fd', label: 'ES TEH JUMBO ❄️',
  });
  // Giant frozen ice block on counter
  C('ks_iceBlk', KP([642, 38, -20]), KP([678, 60, -10]), 'ice', KS, null, null, { transparent: true, opacity: 0.72 });
  makeCanvasPlane(46, 16, 360, 128, (ctx, cw, ch) => {
    ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, cw - 8, ch - 8);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 54px "Baloo 2", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('BANGKRUT!', cw / 2, ch / 2 + 2);
  }, KS, [660, 26, -10.5], [0, 0, -0.08], 'ks_bangkSign');

  // Zone E (x=1860): SULTAN BAKSO / WEDANG JAHE / MI REBUS Cart!
  makeGerobak('ks_sultanCart', KP([860, 0, -28]), KS, {
    snowy: false, col: '#b45309', roof: '#d97706',
    signBg: '#7f1d1d', signFg: '#ffd23f', label: 'BAKSO • JAHE • MI REBUS',
  });
  // Glowing warm steam pot
  C('ks_hotGlow', KP([866, 51, -36]), KP([884, 55, -20]), '#ff9f43', KS, null, null, glow('#ff9f43', 0.9));

  /* ========================================================================
   * SET 3: STREET_TRANS (x = 2000) — Motor chains, Ojol sled, Polisi Tidur ramp!
   * ======================================================================== */
  const ST = G('STREET_TRANS', [2000, 0, 0]);
  const SP = v => A(v, [2000, 0, 0]);
  C('st_ground', SP([-260, -4, -260]), SP([520, 0, 260]), 'snow', ST);
  C('st_road', SP([-260, -2, -35]), SP([520, 0.5, 65]), 'snowS', ST);
  makeKampungHouse('st_h1', SP([-80, 0, -110]), 115, 62, 80, 'wallBlue', ST, true);
  makeKampungHouse('st_h2', SP([75, 0, -112]), 115, 64, 80, 'wallCream', ST, true);
  makeKampungHouse('st_h3', SP([240, 0, -110]), 115, 62, 80, 'wallPeach', ST, true);

  // Motor matic with snow chains (movable group!)
  makeMotor('tr_motor', SP([-40, 0, 12]), ST, { chains: true, col: '#2563eb' });

  // Ojol Wooden Sled (Kereta Luncur, movable group!)
  const sled = G('tr_sled', SP([60, 0, 16]), ST);
  const SLP = v => A(v, SP([60, 0, 16]));
  C('sl_runL', SLP([-28, 0, -13]), SLP([26, 3.2, -10]), 'chrome', sled);
  C('sl_runR', SLP([-28, 0, 10]), SLP([26, 3.2, 13]), 'chrome', sled);
  C('sl_curL', SLP([24, 3, -13]), SLP([32, 11, -10]), 'chrome', sled, [0, 0, 42], SLP([25, 3, -11.5]));
  C('sl_curR', SLP([24, 3, 10]), SLP([32, 11, 13]), 'chrome', sled, [0, 0, 42], SLP([25, 3, 11.5]));
  C('sl_deck', SLP([-26, 6, -14]), SLP([24, 9.5, 14]), 'ojolG', sled);
  C('sl_back', SLP([-28, 9.5, -14]), SLP([-22, 26, 14]), 'ojolGD', sled);
  C('sl_sideL', SLP([-24, 9.5, -14]), SLP([18, 17, -11.5]), 'ojolG', sled);
  C('sl_sideR', SLP([-24, 9.5, 11.5]), SLP([18, 17, 14]), 'ojolG', sled);
  // Tow rope extending toward +X
  C('sl_ropeL', SLP([24, 12, -8]), SLP([58, 13.5, -6]), 'woodL', sled);
  C('sl_ropeR', SLP([24, 12, 6]), SLP([58, 13.5, 8]), 'woodL', sled);

  // Big Snowy Polisi Tidur (Speed Bump Sledding Ramp at x=2260!)
  const bump = G('tr_bump', SP([260, 0, 15]), ST);
  const BP = v => A(v, SP([260, 0, 15]));
  // Classic yellow-black Indonesian speed bump peeking through thick snow ramp!
  for (let i = -3; i <= 3; i++) {
    C('bp_str' + i, BP([-16, 0, i * 12 - 5.5]), BP([16, 10, i * 12 + 5.5]), i % 2 === 0 ? 'gold' : 'black', bump);
  }
  blob('bp_snow', BP([0, 9.5, 0]), [58, 16, 94], 'snow', bump, 0.35);
  C('bp_ramp', BP([-56, 0, -44]), BP([-10, 11, 44]), 'snow', bump, [0, 0, 14], BP([-12, 11, 0]));
  C('bp_rampR', BP([10, 0, -44]), BP([62, 11, 44]), 'snow', bump, [0, 0, -14], BP([12, 11, 0]));

  /* ========================================================================
   * SET 4: JACKET_PARKIR (x = 3000) — Funny Outfits + Snowbank for Tukang Parkir!
   * ======================================================================== */
  const JP = G('JACKET_PARKIR', [3000, 0, 0]);
  const JPP = v => A(v, [3000, 0, 0]);
  C('jp_ground', JPP([-240, -4, -220]), JPP([240, 0, 220]), 'snow', JP);
  makeKampungHouse('jp_h1', JPP([-95, 0, -105]), 115, 62, 80, 'wallMint', JP, true);
  makeKampungHouse('jp_h2', JPP([65, 0, -105]), 115, 62, 80, 'wallPeach', JP, true);
  // Big Snowbank pile in front-right where Tukang Parkir pops up from!
  const snowbank = G('jp_snowbank', JPP([0, 0, 26]), JP);
  blob('jp_sb1', JPP([0, 14, 26]), [86, 30, 40], 'snow', snowbank, 0.32);
  blob('jp_sb2', JPP([-34, 10, 32]), [48, 22, 34], 'snowS', snowbank, 0.32);
  blob('jp_sb3', JPP([36, 11, 30]), [50, 24, 34], 'snow', snowbank, 0.32);

  /* ========================================================================
   * SET 5: SNOWMAN_YARD (x = 4000) — Manusia Salju (Peci + Sarung) + Puddle!
   * Used in Scene 6 (happy photo) AND Scene 8b (emotional melting!)
   * ======================================================================== */
  const SY = G('SNOWMAN_YARD', [4000, 0, 0]);
  const SYP = v => A(v, [4000, 0, 0]);
  C('sy_ground', SYP([-240, -4, -240]), SYP([240, 0, 240]), 'snow', SY);
  makeKampungHouse('sy_h1', SYP([-96, 0, -110]), 115, 62, 80, 'wallCream', SY, true);
  makeKampungHouse('sy_h2', SYP([74, 0, -110]), 115, 62, 80, 'wallBlue', SY, true);
  // Wooden yard fence
  C('sy_f1', SYP([-160, 14, -56]), SYP([160, 18, -53]), 'wood', SY);
  C('sy_f2', SYP([-160, 26, -56]), SYP([160, 30, -53]), 'wood', SY);

  // Expanding water puddle under snowman (hidden in Scene 6, grows in Scene 8b!)
  const puddle = G('sm_puddle', SYP([0, 0.6, 8]), SY);
  blob('sm_pudC', SYP([0, 0.8, 8]), [52, 1.4, 42], 'puddle', puddle, 0.35, { transparent: true, opacity: 0.82 });
  puddle.scale.set(0.01, 1, 0.01);

  // Adorable Manusia Salju!
  const snowman = G('snowman', SYP([0, 0, 8]), SY);
  const SMP = v => A(v, SYP([0, 0, 8]));
  // Lower body + Plaid Sarung wrapped neatly around lower half!
  const smBody = G('sm_body', SMP([0, 0, 0]), snowman);
  blob('sm_low', SMP([0, 12, 0]), [26, 23, 24], 'snow', smBody, 0.3);
  // Plaid Sarung (kotak-kotak!)
  blob('sm_sarBase', SMP([0, 10.5, 0]), [27.4, 15.5, 25.4], 'sar2', smBody, 0.25);
  C('sm_sarH1', SMP([-13.8, 7.5, -12.8]), SMP([13.8, 9.2, 12.8]), 'white', smBody);
  C('sm_sarH2', SMP([-13.8, 12.8, -12.8]), SMP([13.8, 14.5, 12.8]), 'gold', smBody);
  C('sm_sarV1', SMP([-6, 3.2, -12.9]), SMP([-4.2, 18.0, 12.9]), 'sar1', smBody);
  C('sm_sarV2', SMP([4.2, 3.2, -12.9]), SMP([6, 18.0, 12.9]), 'sar1', smBody);
  // Upper torso + stick arms + buttons
  blob('sm_mid', SMP([0, 27, 0]), [20, 18, 19], 'snow', smBody, 0.3);
  C('sm_btn1', SMP([-1.2, 26, 9.2]), SMP([1.2, 28.4, 10.2]), 'black', smBody);
  C('sm_btn2', SMP([-1.2, 21.5, 9.4]), SMP([1.2, 23.9, 10.4]), 'black', smBody);
  C('sm_armL', SMP([-22, 27, -1]), SMP([-9, 29, 1]), 'woodD', smBody, [0, 0, -24], SMP([-9, 28, 0]));
  C('sm_armR', SMP([9, 27, -1]), SMP([22, 29, 1]), 'woodD', smBody, [0, 0, 24], SMP([9, 28, 0]));
  // Cute Snowman Head + Coal Eyes + Smile + Carrot Nose!
  const smHead = G('sm_head', SMP([0, 35, 0]), smBody);
  blob('sm_hdC', SMP([0, 41, 0]), [15.5, 14.5, 15], 'snow', smHead, 0.3);
  C('sm_eyeL', SMP([-4.0, 42.2, 7.1]), SMP([-2.0, 44.2, 8.2]), 'black', smHead);
  C('sm_eyeR', SMP([2.0, 42.2, 7.1]), SMP([4.0, 44.2, 8.2]), 'black', smHead);
  C('sm_blL', SMP([-6.2, 39.8, 7.1]), SMP([-4.2, 41.0, 7.9]), 'blush', smHead);
  C('sm_blR', SMP([4.2, 39.8, 7.1]), SMP([6.2, 41.0, 7.9]), 'blush', smHead);
  // Carrot nose!
  C('sm_nose1', SMP([-1.3, 40.0, 7.4]), SMP([1.3, 42.2, 12.0]), 'carrot', smHead);
  C('sm_nose2', SMP([-0.8, 40.4, 12.0]), SMP([0.8, 41.8, 14.8]), 'carrot', smHead);
  // Coal smile dots
  [[-3.2, 37.8], [-1.5, 37.0], [0, 36.8], [1.5, 37.0], [3.2, 37.8]].forEach(([mx, my], i) =>
    C('sm_m' + i, SMP([mx - 0.65, my - 0.65, 7.2]), SMP([mx + 0.65, my + 0.65, 8.0]), 'black', smHead)
  );
  // Separate Black Peci group so it can tumble into the water puddle when snowman melts!
  const smPeci = G('sm_peci', SMP([0, 47.5, 0]), snowman);
  C('sm_peciC', SMP([-7.2, 47.0, -5.8]), SMP([7.2, 53.5, 5.8]), 'black', smPeci);
  C('sm_peciTrim', SMP([-7.3, 47.0, -5.9]), SMP([7.3, 47.9, 5.9]), 'gold', smPeci);

  /* ========================================================================
   * SET 6: PUNCAK_JAYA (x = 5000) — Majestic Faceted Papua Mountain + Clouds + Glacier!
   * ======================================================================== */
  const PJ = G('PUNCAK_JAYA', [5000, 0, 0]);
  const PJP = v => A(v, [5000, 0, 0]);

  function addPeak(name, x, y, z, r, h, segs, col, rotY = 0) {
    const geo = new THREE.ConeGeometry(r, h, segs);
    const mesh = new THREE.Mesh(geo, mat(col));
    mesh.name = name;
    mesh.position.set(x, y + h / 2, z);
    mesh.rotation.y = rotY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    PJ.add(mesh);
    CUB.set(name, mesh);
    return mesh;
  }

  // Dramatic jagged multi-peak Carstensz Pyramid / Puncak Jaya range!
  addPeak('pj_main', 0, -20, -20, 145, 225, 6, 'rock', 0.3);
  addPeak('pj_west', -98, -20, -40, 118, 175, 5, 'rockD', 0.9);
  addPeak('pj_east', 102, -20, -32, 122, 185, 6, 'rockD', 1.4);
  addPeak('pj_backL', -55, -20, -110, 130, 195, 5, 'rockL', 0.5);
  addPeak('pj_backR', 62, -20, -115, 135, 200, 6, 'rockL', 2.1);
  addPeak('pj_foreL', -120, -30, 65, 95, 110, 5, 'rockD', 0.2);
  addPeak('pj_foreR', 118, -30, 72, 95, 115, 5, 'rockD', 1.1);

  // Sparkling Glacier / Salju Abadi snowcaps sitting cleanly on the summits & upper slopes!
  // Grouped as pj_ice0..pj_ice8 so Scene 8a time-lapse shrinks them dramatically!
  const glacierCaps = [
    // Main central summit snowcap (shrinks last to tiny remnant)
    { x: 0, y: 122, z: -20, r: 58, h: 87, segs: 6, rotY: 0.3, col: 'snow' },
    // West peak glacier cap
    { x: -98, y: 95, z: -40, r: 44, h: 64, segs: 5, rotY: 0.9, col: 'snow' },
    // East peak glacier cap
    { x: 102, y: 100, z: -32, r: 46, h: 69, segs: 6, rotY: 1.4, col: 'snow' },
    // Broad mid-ridge glacier fields draping the front face of Puncak Jaya!
    { x: -24, y: 108, z: 24, r: 42, h: 36, segs: 6, rotY: 0.1, col: 'ice' },
    { x: 26, y: 104, z: 26, r: 44, h: 38, segs: 6, rotY: 0.7, col: 'snow' },
    { x: 0, y: 88, z: 46, r: 46, h: 30, segs: 6, rotY: 0.4, col: 'ice' },
    { x: -58, y: 82, z: 12, r: 40, h: 32, segs: 5, rotY: 1.2, col: 'snow' },
    { x: 58, y: 84, z: 14, r: 40, h: 32, segs: 5, rotY: 0.8, col: 'ice' },
    { x: 0, y: 138, z: 4, r: 34, h: 38, segs: 6, rotY: 0.2, col: 'snow' },
  ];
  glacierCaps.forEach((sp, i) => {
    const ig = G('pj_ice' + i, PJP([sp.x, sp.y + sp.h * 0.5, sp.z]), PJ);
    const geo = new THREE.ConeGeometry(sp.r, sp.h, sp.segs);
    const mesh = new THREE.Mesh(geo, mat(sp.col, glow('snow', 0.28)));
    mesh.rotation.y = sp.rotY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    ig.add(mesh);
  });

  // Fluffy 3D Cloud Sea below & around Puncak Jaya!
  const clouds = G('pj_clouds', PJP([0, 26, 130]), PJ);
  const cloudCoords = [
    [-120, 32, 115, 110, 24, 70], [-15, 38, 155, 125, 26, 75], [105, 30, 125, 110, 24, 70],
    [-160, 52, 45, 100, 22, 65], [160, 56, 40, 105, 24, 65],
    [-70, 18, 195, 125, 24, 70], [75, 22, 190, 120, 24, 70],
  ];
  cloudCoords.forEach(([cx, cy, cz, sx, sy, sz], i) => {
    blob('pj_cl' + i, PJP([cx, cy, cz]), [sx, sy, sz], 'white', clouds, 0.35, { transparent: true, opacity: 0.92 });
  });

  // Snapshot initial transforms for clean per-frame reset
  const INIT = new Map();
  GRP.forEach((g, k) => {
    INIT.set(k, {
      p: g.position.clone(),
      r: g.rotation.clone(),
      s: g.scale.clone(),
      v: g.visible,
    });
  });

  function reset() {
    GRP.forEach((g, k) => {
      const d = INIT.get(k);
      g.position.copy(d.p);
      g.rotation.copy(d.r);
      g.scale.copy(d.s);
      g.visible = d.v;
    });
  }

  return {
    get: k => GRP.get(k),
    cub: k => CUB.get(k),
    reset,
  };
}
