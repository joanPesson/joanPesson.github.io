'use strict';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function lisse(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function melange(c1, c2, t) {
  return [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t];
}

function rampe(stops, t) {
  if (t <= stops[0][0]) {
    return stops[0][1];
  }
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const a = stops[i - 1];
      const b = stops[i];
      return melange(a[1], b[1], (t - a[0]) / (b[0] - a[0]));
    }
  }
  return stops[stops.length - 1][1];
}

function hsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

function mulberry(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function choisir(r, liste) {
  return liste[Math.floor(r() * liste.length)];
}

const angDiff = (a, b) => ((a - b + 540) % 360) - 180;
const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let langue = 'fr';
try {
  const memo = localStorage.getItem('langue');
  if (memo === 'fr' || memo === 'en' || memo === 'ja') {
    langue = memo;
  }
} catch (e) {
  langue = 'fr';
}

function attrs(obj) {
  const esc = (s) => s.replace(/"/g, '&quot;');
  return 'data-fr="' + esc(obj.fr) + '" data-en="' + esc(obj.en) + '" data-ja="' + esc(obj.ja) + '"';
}

function appliquerLangue() {
  document.documentElement.lang = langue;
  document.querySelectorAll('[data-fr]').forEach(function (el) {
    el.textContent = el.dataset[langue] || el.dataset.fr;
  });
  document.querySelectorAll('.lang-planete').forEach(function (b) {
    b.classList.toggle('actif', b.dataset.lang === langue);
  });
}

function changerLangue(nouvelle) {
  langue = nouvelle;
  try {
    localStorage.setItem('langue', langue);
  } catch (e) {}
  appliquerLangue();
  if (typeof tracerChemin === 'function') {
    tracerChemin();
    tracerLiens();
  }
}

const hyper = document.getElementById('hyper');
const hctx = hyper.getContext('2d');
let hyperEnCours = false;

function hyperespace(milieu) {
  hyperEnCours = true;
  const W = (hyper.width = window.innerWidth);
  const H = (hyper.height = window.innerHeight);
  const cx = W / 2;
  const cy = H / 2;
  const rayonMax = Math.hypot(cx, cy);
  const couleurs = ['255,255,255', '190,215,255', '255,170,190', '210,180,255'];
  const astres = [];
  for (let i = 0; i < 480; i++) {
    astres.push({
      a: Math.random() * Math.PI * 2,
      d: Math.random() * rayonMax,
      v: 0.5 + Math.random() * 1.3,
      c: couleurs[Math.floor(Math.random() * couleurs.length)],
      e: 0.7 + Math.random() * 1.4
    });
  }
  const duree = 1000;
  const debut = performance.now();
  let change = false;
  hyper.classList.add('actif');

  function image(t) {
    const e = t - debut;
    const p = clamp(e / duree, 0, 1);
    const accel = p < 0.5 ? Math.pow(p / 0.5, 2) : Math.pow(1 - (p - 0.5) / 0.5, 1.6);
    hctx.clearRect(0, 0, W, H);
    hctx.fillStyle = 'rgba(2,1,10,' + clamp(e / 200, 0, 0.9).toFixed(2) + ')';
    hctx.fillRect(0, 0, W, H);

    for (let i = 0; i < astres.length; i++) {
      const s = astres[i];
      s.d += s.v * (1.5 + accel * 70);
      if (s.d > rayonMax * 1.05) {
        s.d = 6 + Math.random() * 40;
        s.a = Math.random() * Math.PI * 2;
      }
      const longueur = 2 + accel * s.v * 190 * (s.d / rayonMax + 0.15);
      const x2 = cx + Math.cos(s.a) * s.d;
      const y2 = cy + Math.sin(s.a) * s.d;
      const x1 = cx + Math.cos(s.a) * Math.max(0, s.d - longueur);
      const y1 = cy + Math.sin(s.a) * Math.max(0, s.d - longueur);
      const al = clamp(0.25 + accel * 0.9, 0, 1);
      hctx.strokeStyle = 'rgba(' + s.c + ',' + al.toFixed(2) + ')';
      hctx.lineWidth = s.e * (0.6 + accel * 1.4) * (0.4 + s.d / rayonMax);
      hctx.beginPath();
      hctx.moveTo(x1, y1);
      hctx.lineTo(x2, y2);
      hctx.stroke();
    }

    const lueurCentre = hctx.createRadialGradient(cx, cy, 0, cx, cy, rayonMax * 0.55);
    lueurCentre.addColorStop(0, 'rgba(190,210,255,' + (accel * 0.55).toFixed(2) + ')');
    lueurCentre.addColorStop(1, 'rgba(190,210,255,0)');
    hctx.fillStyle = lueurCentre;
    hctx.fillRect(0, 0, W, H);

    const flash = Math.max(0, 1 - Math.abs(p - 0.5) / 0.08);
    if (flash > 0) {
      hctx.fillStyle = 'rgba(235,240,255,' + (flash * 0.95).toFixed(2) + ')';
      hctx.fillRect(0, 0, W, H);
    }

    if (!change && p >= 0.5) {
      change = true;
      milieu();
    }
    if (p > 0.82) {
      hyper.classList.remove('actif');
    }
    if (p < 1) {
      requestAnimationFrame(image);
    } else {
      hctx.clearRect(0, 0, W, H);
      hyperEnCours = false;
    }
  }
  requestAnimationFrame(image);
}

document.getElementById('langues').addEventListener('click', function (e) {
  const bouton = e.target.closest('.lang-planete');
  if (!bouton || hyperEnCours || bouton.dataset.lang === langue) {
    return;
  }
  const cible = bouton.dataset.lang;
  hyperespace(function () {
    changerLangue(cible);
  });
});

const entete = document.getElementById('entete');
const menu = document.getElementById('menu');
const burger = document.getElementById('burger');

burger.addEventListener('click', function () {
  const ouvert = menu.classList.toggle('ouvert');
  burger.setAttribute('aria-expanded', ouvert);
});

menu.addEventListener('click', function () {
  menu.classList.remove('ouvert');
  burger.setAttribute('aria-expanded', false);
});

const sectionsMenu = ['accueil', 'parcours', 'competences', 'projets', 'loisirs', 'contact'].map(function (id) {
  return document.getElementById(id);
});

function majMenu() {
  const y = window.scrollY + window.innerHeight * 0.35;
  let courant = null;
  sectionsMenu.forEach(function (s) {
    if (s && s.offsetTop <= y) {
      courant = s.id;
    }
  });
  menu.querySelectorAll('a').forEach(function (a) {
    a.classList.toggle('actif', a.getAttribute('href') === '#' + courant);
  });
}

function creerAnneau(r, h) {
  const N = 64;
  const p1 = r() * 6;
  const p2 = r() * 6;
  const p3 = r() * 6;
  const alphas = [];
  for (let i = 0; i < N; i++) {
    let a = 0.28 + 0.28 * Math.sin(i * 0.55 + p1) + 0.18 * Math.sin(i * 1.7 + p2) + 0.1 * Math.sin(i * 4.1 + p3);
    if (i >= 38 && i <= 42) {
      a *= 0.08;
    }
    alphas.push(clamp(a, 0.03, 0.85));
  }
  return { h: h, s: 14 + r() * 26, l: 62 + r() * 18, ratio: 0.24 + r() * 0.12, rIn: 1.28, rOut: 1.85, alphas: alphas };
}

function creerLune(r, orbite) {
  return {
    orbite: orbite,
    taille: 0.055 + r() * 0.04,
    phase: r() * Math.PI * 2,
    vitesse: (0.00035 + r() * 0.0002) * (r() < 0.5 ? 1 : -1),
    teinte: hsl(r() * 360, 10, 72)
  };
}

function profilAleatoire(r) {
  const type = choisir(r, ['ocean', 'desert', 'gaz', 'lave', 'glace']);
  const base = { type: type, tilt: (r() - 0.5) * 0.6, lunes: [] };
  if (type === 'ocean') {
    const hMer = choisir(r, [172, 272, 88]) + r() * 14;
    base.hMer = hMer;
    base.sMer = 62 + r() * 18;
    base.hTerre = choisir(r, [28, 334, 52]) + r() * 10;
    base.niveau = -0.02 + r() * 0.16;
    base.couv = 0.3 + r() * 0.2;
    base.nuageCol = hsl(hMer, 18, 92);
    base.atmo = hsl(hMer, 70, 64);
  } else if (type === 'desert') {
    const t = choisir(r, [{ h: 52, s: 52 }, { h: 336, s: 34 }, { h: 202, s: 18 }, { h: 16, s: 42 }]);
    base.h = t.h + r() * 10;
    base.s = t.s;
    base.couv = r() < 0.5 ? 0.18 : 0;
    base.nuageCol = [245, 236, 228];
    base.atmo = hsl(base.h, 45, 64);
  } else if (type === 'gaz') {
    const p = choisir(r, [
      [185, 45, 16, 185, 40, 38, 45, 35, 70, 50, 40, 88],
      [245, 40, 14, 255, 35, 36, 275, 30, 62, 300, 30, 84],
      [70, 30, 15, 60, 35, 34, 42, 40, 60, 48, 45, 84],
      [220, 20, 14, 230, 18, 34, 345, 30, 62, 20, 40, 86]
    ]);
    base.stops = [[0, hsl(p[0], p[1], p[2])], [0.35, hsl(p[3], p[4], p[5])], [0.7, hsl(p[6], p[7], p[8])], [1, hsl(p[9], p[10], p[11])]];
    base.bandes = 5 + Math.floor(r() * 7);
    base.atmo = hsl(p[3], 55, 64);
    if (r() < 0.3) {
      base.anneau = creerAnneau(r, p[6]);
    }
  } else if (type === 'lave') {
    base.hg = choisir(r, [10, 26, 350]);
  } else {
    base.h = 186 + r() * 34;
    base.atmo = hsl(base.h, 70, 74);
    base.couv = 0.22;
  }
  const nl = Math.floor(r() * 3);
  for (let i = 0; i < nl; i++) {
    base.lunes.push(creerLune(r, 1.35 + i * 0.17 + r() * 0.08));
  }
  return base;
}

function creerBruit(graine) {
  const p = new Uint8Array(512);
  const base = [];
  for (let i = 0; i < 256; i++) {
    base.push(i);
  }
  const r = mulberry(graine);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const tmp = base[i];
    base[i] = base[j];
    base[j] = tmp;
  }
  for (let i = 0; i < 512; i++) {
    p[i] = base[i & 255];
  }
  const grad = [[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]];
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + (b - a) * t;
  const g = (h, x, y, z) => {
    const q = grad[h % 12];
    return q[0] * x + q[1] * y + q[2] * z;
  };
  return function (x, y, z) {
    const X = Math.floor(x);
    const Y = Math.floor(y);
    const Z = Math.floor(z);
    x -= X;
    y -= Y;
    z -= Z;
    const xi = X & 255;
    const yi = Y & 255;
    const zi = Z & 255;
    const u = fade(x);
    const v = fade(y);
    const w = fade(z);
    const A = p[xi] + yi;
    const AA = p[A] + zi;
    const AB = p[A + 1] + zi;
    const B = p[xi + 1] + yi;
    const BA = p[B] + zi;
    const BB = p[B + 1] + zi;
    return lerp(
      lerp(lerp(g(p[AA], x, y, z), g(p[BA], x - 1, y, z), u), lerp(g(p[AB], x, y - 1, z), g(p[BB], x - 1, y - 1, z), u), v),
      lerp(lerp(g(p[AA + 1], x, y, z - 1), g(p[BA + 1], x - 1, y, z - 1), u), lerp(g(p[AB + 1], x, y - 1, z - 1), g(p[BB + 1], x - 1, y - 1, z - 1), u), v),
      w
    );
  };
}

function fbm(bruit, x, y, z, octaves) {
  let somme = 0;
  let amp = 1;
  let total = 0;
  let f = 1;
  for (let i = 0; i < octaves; i++) {
    somme += amp * bruit(x * f, y * f, z * f);
    total += amp;
    amp *= 0.5;
    f *= 2.03;
  }
  return somme / total;
}

function poserCrateres(cra, TW, TH, r, n, rMin, rMax) {
  for (let i = 0; i < n; i++) {
    const ray = rMin + (rMax - rMin) * Math.pow(r(), 3);
    const lat0 = Math.asin(2 * r() - 1);
    const lon0 = r() * Math.PI * 2;
    const x0 = Math.cos(lat0) * Math.sin(lon0);
    const y0 = Math.sin(lat0);
    const z0 = Math.cos(lat0) * Math.cos(lon0);
    const prof = 0.5 + 0.5 * r();
    const dv = Math.ceil(((ray * 1.5) / Math.PI) * TH) + 1;
    const vc = Math.round((lat0 / Math.PI + 0.5) * (TH - 1));
    const cosl = Math.max(0.05, Math.cos(lat0));
    const du = Math.min(TW / 2, Math.ceil(((ray * 1.5) / (2 * Math.PI * cosl)) * TW) + 1);
    const uc = Math.round((lon0 / (2 * Math.PI)) * TW);
    for (let v = Math.max(0, vc - dv); v <= Math.min(TH - 1, vc + dv); v++) {
      const lat = (v / (TH - 1) - 0.5) * Math.PI;
      const cl = Math.cos(lat);
      const y = Math.sin(lat);
      for (let uu = uc - du; uu <= uc + du; uu++) {
        const u = ((uu % TW) + TW) % TW;
        const lon = (u / TW) * Math.PI * 2;
        const x = cl * Math.sin(lon);
        const z = cl * Math.cos(lon);
        const d = Math.acos(clamp(x * x0 + y * y0 + z * z0, -1, 1)) / ray;
        if (d > 1.5) {
          continue;
        }
        let h = 0.35 * prof * Math.exp(-Math.pow((d - 1) / 0.16, 2));
        if (d < 1) {
          h -= prof * (1 - d * d);
        }
        cra[v * TW + u] += h;
      }
    }
  }
}

function genererPlanete(graine, profil, TW, TH, fini) {
  const r = mulberry(graine);
  const b1 = creerBruit(graine * 7 + 13);
  const b2 = creerBruit(graine * 13 + 5);
  const b3 = creerBruit(graine * 29 + 3);
  const total = TW * TH;
  const tex = new Uint8ClampedArray(total * 3);
  const em = new Uint8Array(total);
  const nu = new Uint8Array(total);
  const sp = new Uint8Array(total);
  const ht = new Float32Array(total);
  const cra = new Float32Array(total);
  const P = {
    TW: TW,
    TH: TH,
    tex: tex,
    em: em,
    nu: nu,
    sp: sp,
    aNuages: false,
    atmo: profil.atmo || [120, 160, 255],
    crep: [255, 150, 90],
    emission: [255, 140, 60],
    nuageCol: profil.nuageCol || [255, 255, 255],
    tilt: profil.tilt || 0,
    anneau: profil.anneau || null,
    lunes: profil.lunes || [],
    relief: 0.5
  };
  let couverture = profil.couv || 0;
  let nuageMax = 0.85;
  let nCrateres = 0;
  let e = 0;
  let hh = 0;
  let sg = 0;
  let couleurPoint;
  const type = profil.type;

  if (type === 'ocean') {
    const profond = hsl(profil.hMer, profil.sMer || 70, 10);
    const peu = hsl(profil.hMer - 6, profil.sMer || 70, 34);
    const bas = hsl(profil.hTerre, 45, 24);
    const milieu = hsl(profil.hTerre + 12, 38, 38);
    const haut = hsl(profil.hTerre + 24, 12, 84);
    const mer = profil.niveau;
    P.relief = 0.8;
    couleurPoint = function (x, y, z) {
      const wx = fbm(b2, x * 1.2 + 5, y * 1.2, z * 1.2, 3) * 0.5;
      const n = fbm(b1, x * 1.6 + wx, y * 1.6 + wx, z * 1.6 + wx, 7);
      const v = n + 0.1 * fbm(b3, x * 7, y * 7, z * 7, 3);
      let c;
      if (v < mer) {
        sg = 1;
        hh = 0;
        c = melange(profond, peu, lisse(mer - 0.45, mer, v));
      } else {
        const el = clamp((v - mer) / 0.65, 0, 1);
        hh = 0.05 + el * 0.95;
        c = rampe([[0, bas], [0.45, milieu], [1, haut]], el);
        const d = 0.88 + 0.24 * fbm(b3, x * 9 + 3, y * 9, z * 9, 3);
        c = [c[0] * d, c[1] * d, c[2] * d];
        if (v < mer + 0.018) {
          c = melange(c, peu, 0.55);
        }
      }
      const p = lisse(0.8, 0.93, Math.abs(y) + n * 0.12);
      if (p > 0) {
        c = melange(c, [238, 244, 248], p);
        if (p > 0.4) {
          sg = 0;
          hh = Math.max(hh, 0.05);
        }
      }
      return c;
    };
  } else if (type === 'desert') {
    const h0 = profil.h;
    const s0 = profil.s;
    const pal = [[0, hsl(h0 - 6, s0, 12)], [0.4, hsl(h0, s0 + 6, 30)], [0.72, hsl(h0 + 8, s0 + 8, 50)], [1, hsl(h0 + 14, s0, 72)]];
    nCrateres = 900;
    P.relief = 0.9;
    couleurPoint = function (x, y, z) {
      const wx = fbm(b2, x * 1.5, y * 1.5, z * 1.5, 3) * 0.6;
      const n = fbm(b1, x * 1.8 + wx, y * 1.8 + wx, z * 1.8, 7) * 0.9 + 0.5;
      const rid = 1 - Math.abs(b3(x * 10 + wx * 2, y * 10, z * 10));
      hh = clamp(n, 0, 1) * 0.75 + rid * 0.08;
      let c = rampe(pal, clamp(n + (rid - 0.5) * 0.06, 0, 1));
      const bassin = lisse(0.42, 0.3, n);
      c = [c[0] * (1 - 0.35 * bassin), c[1] * (1 - 0.35 * bassin), c[2] * (1 - 0.35 * bassin)];
      return melange(c, [246, 238, 238], lisse(0.9, 0.97, Math.abs(y) + n * 0.03) * 0.7);
    };
  } else if (type === 'gaz') {
    const stops = profil.stops;
    const bandes = profil.bandes;
    P.relief = 0;
    couleurPoint = function (x, y, z) {
      const s = fbm(b1, x * 0.5, y * 6, z * 0.5, 3);
      const w1 = fbm(b1, x * 1.2, y * 0.6, z * 1.2, 5) * 2.2;
      const band = 0.5 + 0.5 * Math.sin(y * bandes * 3.14159 + w1 + s * 0.7);
      const ed = fbm(b2, x * 5, y * 14, z * 5, 4);
      const c = rampe(stops, clamp(band + 0.14 * ed, 0, 1));
      const f = 0.9 + 0.2 * fbm(b3, x * 3, y * 22, z * 3, 3);
      return [c[0] * f, c[1] * f, c[2] * f];
    };
  } else if (type === 'lave') {
    const hg = profil.hg;
    const croute = [[0, hsl(0, 25, 3)], [0.6, hsl(10, 22, 9)], [1, hsl(18, 20, 20)]];
    P.emission = hsl(hg, 100, 55);
    P.atmo = hsl(hg, 85, 48);
    couverture = 0.25;
    P.nuageCol = [62, 54, 56];
    nuageMax = 0.7;
    P.relief = 0.8;
    couleurPoint = function (x, y, z) {
      const n = fbm(b1, x * 3, y * 3, z * 3, 7) * 0.9 + 0.5;
      const cr = 1 - Math.abs(b2(x * 4 + n, y * 4, z * 4));
      e = lisse(0.8, 0.95, cr) * 0.95;
      hh = clamp(n, 0, 1) * 0.7 - e * 0.25;
      return rampe(croute, clamp(n, 0, 1));
    };
  } else {
    const h = profil.h;
    const pal = [[0, hsl(h, 45, 50)], [0.5, hsl(h, 35, 76)], [1, [244, 249, 255]]];
    const fissure = hsl(h + 8, 55, 30);
    const bs = profil.bassin;
    nCrateres = bs ? 250 : 500;
    P.relief = 0.7;
    couleurPoint = function (x, y, z, lat, lon) {
      const n = fbm(b1, x * 3, y * 3, z * 3, 7) * 0.9 + 0.5;
      const cr = 1 - Math.abs(b2(x * 4.5, y * 4.5, z * 4.5));
      hh = clamp(n, 0, 1) * 0.5;
      let c = melange(rampe(pal, clamp(n, 0, 1)), fissure, lisse(0.88, 0.985, cr) * 0.7);
      if (bs) {
        const dl = Math.atan2(Math.sin(lon - bs.lon), Math.cos(lon - bs.lon));
        const d = Math.hypot(dl * Math.cos(lat), lat - bs.lat) / bs.rayon + 0.08 * fbm(b3, x * 6, y * 6, z * 6, 3);
        if (d < 1) {
          const t = lisse(1, 0.82, d);
          c = melange(c, bs.couleur, t * 0.95);
          hh -= 0.25 * t;
        }
      }
      return c;
    };
  }

  if (nCrateres > 0) {
    poserCrateres(cra, TW, TH, r, Math.round(nCrateres * (TW / 1024)), 0.012, 0.2);
  }

  function ligne(v) {
    const lat = (v / (TH - 1) - 0.5) * Math.PI;
    const cl = Math.cos(lat);
    const y = Math.sin(lat);
    for (let u = 0; u < TW; u++) {
      const lon = (u / TW) * Math.PI * 2;
      const x = cl * Math.sin(lon);
      const z = cl * Math.cos(lon);
      e = 0;
      hh = 0;
      sg = 0;
      const c = couleurPoint(x, y, z, lat, lon);
      const k = v * TW + u;
      const cv = clamp(cra[k], -1.2, 0.5);
      const alb = 1 + 0.16 * cv;
      tex[k * 3] = c[0] * alb;
      tex[k * 3 + 1] = c[1] * alb;
      tex[k * 3 + 2] = c[2] * alb;
      em[k] = e * 255;
      sp[k] = sg * 255;
      ht[k] = hh + cv * 0.12;
      if (couverture > 0) {
        const n = fbm(b3, x * 2 + 9, y * 3.2 + 3, z * 2 - 4, 6);
        const seuil = 0.35 - couverture * 0.5;
        nu[k] = lisse(seuil, seuil + 0.32, n) * nuageMax * 255;
      }
    }
  }

  function terminer() {
    const bx = new Float32Array(total);
    const by = new Float32Array(total);
    const m = TW - 1;
    for (let v = 0; v < TH; v++) {
      const vm = Math.max(0, v - 1);
      const vp = Math.min(TH - 1, v + 1);
      for (let u = 0; u < TW; u++) {
        const k = v * TW + u;
        bx[k] = (ht[v * TW + ((u + 1) & m)] - ht[v * TW + ((u - 1 + TW) & m)]) * 0.5;
        by[k] = (ht[vp * TW + u] - ht[vm * TW + u]) / (vp - vm);
      }
    }
    P.bx = bx;
    P.by = by;
    P.aNuages = couverture > 0;
    fini(P);
  }

  let v = 0;
  function etape() {
    const t0 = performance.now();
    while (v < TH && performance.now() - t0 < 9) {
      ligne(v);
      v++;
    }
    if (v < TH) {
      setTimeout(etape, 0);
    } else {
      terminer();
    }
  }
  etape();
}

function creerRendu(canvas, R) {
  const c = canvas.getContext('2d');
  const CW = canvas.width;
  const CH = canvas.height;
  const cx = CW / 2;
  const cy = CH / 2;
  const Rr = Math.round(R);
  const D = Rr * 2;
  const decor = document.createElement('canvas');
  decor.width = decor.height = D;
  const dctx = decor.getContext('2d');
  const image = dctx.createImageData(D, D);
  const data = image.data;
  const halo = document.createElement('canvas');
  halo.width = CW;
  halo.height = CH;
  const total = D * D;
  const pu = new Float32Array(total);
  const pv = new Uint32Array(total);
  const lam0 = new Float32Array(total);
  const leS = new Float32Array(total);
  const lnS = new Float32Array(total);
  const rim = new Float32Array(total);
  const twl = new Float32Array(total);
  const spec0 = new Float32Array(total);
  const al = new Uint8Array(total);
  const pos = new Uint32Array(total);
  let nb = 0;
  let planete = null;

  const Ln = Math.hypot(-0.72, 0.42, 0.55);
  const L = [-0.72 / Ln, 0.42 / Ln, 0.55 / Ln];
  const Hn = Math.hypot(L[0], L[1], L[2] + 1);
  const Hv = [L[0] / Hn, L[1] / Hn, (L[2] + 1) / Hn];
  const dirEcran = [-0.72 / Math.hypot(0.72, 0.42), -0.42 / Math.hypot(0.72, 0.42)];

  function preparer(p) {
    planete = p;
    const TW = p.TW;
    const TH = p.TH;
    const ct = Math.cos(p.tilt);
    const st = Math.sin(p.tilt);
    nb = 0;
    for (let py = 0; py < D; py++) {
      for (let px = 0; px < D; px++) {
        const nx = (px + 0.5 - Rr) / Rr;
        const ny = (py + 0.5 - Rr) / Rr;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) {
          continue;
        }
        const nz = Math.sqrt(1 - d2);
        const X = nx;
        const Y = -ny;
        const Xp = X * ct - Y * st;
        const Yp = X * st + Y * ct;
        const lat = Math.asin(clamp(Yp, -1, 1));
        const lon = Math.atan2(Xp, nz);
        const sl = Math.sin(lon);
        const cl = Math.cos(lon);
        const sla = Math.sin(lat);
        const cla = Math.cos(lat);
        const Ev = [cl * ct, -cl * st, -sl];
        const Nv = [-sla * sl * ct + cla * st, sla * sl * st + cla * ct, -sla * cl];
        const lam = X * L[0] + Y * L[1] + nz * L[2];
        pu[nb] = lon / (Math.PI * 2);
        pv[nb] = Math.round((lat / Math.PI + 0.5) * (TH - 1)) * TW;
        lam0[nb] = lam;
        leS[nb] = ((Ev[0] * L[0] + Ev[1] * L[1] + Ev[2] * L[2]) * TW) / (2 * Math.PI * Math.max(cla, 0.15));
        lnS[nb] = ((Nv[0] * L[0] + Nv[1] * L[1] + Nv[2] * L[2]) * TH) / Math.PI;
        rim[nb] = Math.pow(1 - nz, 2.4) * clamp(lam + 0.4, 0, 1) * 0.85;
        twl[nb] = Math.exp(-Math.pow(lam / 0.14, 2)) * (0.3 + 0.7 * (1 - nz)) * 0.22;
        spec0[nb] = Math.pow(Math.max(0, X * Hv[0] + Y * Hv[1] + nz * Hv[2]), 70);
        al[nb] = clamp((1 - Math.sqrt(d2)) * Rr * 0.8, 0, 1) * 255;
        pos[nb] = (py * D + px) * 4;
        nb++;
      }
    }

    const hc = halo.getContext('2d');
    hc.globalCompositeOperation = 'source-over';
    hc.clearRect(0, 0, CW, CH);
    const a = p.atmo;
    const col = function (alpha) {
      return 'rgba(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ',' + alpha + ')';
    };
    const g = hc.createRadialGradient(cx, cy, Rr * 0.97, cx, cy, Rr * 1.09);
    g.addColorStop(0, col(0.75));
    g.addColorStop(0.25, col(0.38));
    g.addColorStop(0.6, col(0.1));
    g.addColorStop(1, col(0));
    hc.fillStyle = g;
    hc.fillRect(0, 0, CW, CH);
    hc.globalCompositeOperation = 'destination-in';
    const gm = hc.createLinearGradient(cx + dirEcran[0] * Rr, cy + dirEcran[1] * Rr, cx - dirEcran[0] * Rr * 0.9, cy - dirEcran[1] * Rr * 0.9);
    gm.addColorStop(0, 'rgba(0,0,0,1)');
    gm.addColorStop(1, 'rgba(0,0,0,0.1)');
    hc.fillStyle = gm;
    hc.fillRect(0, 0, CW, CH);
    hc.globalCompositeOperation = 'source-over';
  }

  function dessinerAnneau(moitie) {
    const a = planete.anneau;
    if (!a) {
      return;
    }
    const debut = moitie === 'arriere' ? Math.PI : 0;
    const fin = moitie === 'arriere' ? Math.PI * 2 : Math.PI;
    const N = a.alphas.length;
    for (let i = 0; i < N; i++) {
      const rr = Rr * (a.rIn + ((a.rOut - a.rIn) * (i + 0.5)) / N);
      const col = hsl(a.h + i * 0.6, a.s, a.l + Math.sin(i * 0.7) * 4);
      c.strokeStyle = 'rgba(' + Math.round(col[0]) + ',' + Math.round(col[1]) + ',' + Math.round(col[2]) + ',' + a.alphas[i].toFixed(2) + ')';
      c.lineWidth = ((Rr * (a.rOut - a.rIn)) / N) * 1.25;
      c.beginPath();
      c.ellipse(cx, cy, rr, rr * a.ratio, planete.tilt, debut, fin);
      c.stroke();
    }
  }

  function positionLune(l, t) {
    const th = l.phase + t * l.vitesse;
    const ro = Rr * l.orbite;
    const ratio = planete.anneau ? planete.anneau.ratio : 0.3;
    const ox = Math.cos(th) * ro;
    const oy = Math.sin(th) * ro * ratio;
    const ct = Math.cos(planete.tilt);
    const st = Math.sin(planete.tilt);
    return { x: cx + ox * ct - oy * st, y: cy + ox * st + oy * ct, avant: Math.sin(th) > 0 };
  }

  function dessinerLune(l, p) {
    const rl = l.taille * Rr;
    const g = c.createRadialGradient(p.x - rl * 0.4, p.y - rl * 0.4, 0, p.x, p.y, rl * 1.05);
    g.addColorStop(0, 'rgb(' + Math.round(l.teinte[0] + 45) + ',' + Math.round(l.teinte[1] + 45) + ',' + Math.round(l.teinte[2] + 45) + ')');
    g.addColorStop(1, 'rgb(' + Math.round(l.teinte[0] * 0.18) + ',' + Math.round(l.teinte[1] * 0.18) + ',' + Math.round(l.teinte[2] * 0.18) + ')');
    c.fillStyle = g;
    c.beginPath();
    c.arc(p.x, p.y, rl, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(0,0,0,0.18)';
    [[-0.3, -0.1, 0.25], [0.25, 0.3, 0.18], [0.1, -0.45, 0.14]].forEach(function (q) {
      c.beginPath();
      c.arc(p.x + q[0] * rl, p.y + q[1] * rl, q[2] * rl, 0, Math.PI * 2);
      c.fill();
    });
  }

  function dessiner(t) {
    if (!planete) {
      return;
    }
    const p = planete;
    const TW = p.TW;
    const TWm = TW - 1;
    const rot = t / 120000;
    const rotN = t / 96000;
    const tex = p.tex;
    const em = p.em;
    const nu = p.nu;
    const sp = p.sp;
    const bx = p.bx;
    const by = p.by;
    const aN = p.aNuages;
    const rel = p.relief * 0.6;
    const ar = p.atmo[0];
    const ag = p.atmo[1];
    const ab = p.atmo[2];
    const er = p.emission[0];
    const eg = p.emission[1];
    const eb = p.emission[2];
    const nr = p.nuageCol[0];
    const ng = p.nuageCol[1];
    const nbl = p.nuageCol[2];
    const cr = p.crep[0];
    const cg = p.crep[1];
    const cb = p.crep[2];

    for (let k = 0; k < nb; k++) {
      let tu = pu[k] - rot;
      tu -= Math.floor(tu);
      const uf = tu * TW;
      const u0 = uf | 0;
      const f = uf - u0;
      const u1 = (u0 + 1) & TWm;
      const b = pv[k];
      const i0 = b + u0;
      const i1 = b + u1;
      const c0 = i0 * 3;
      const c1 = i1 * 3;
      let r = tex[c0] + (tex[c1] - tex[c0]) * f;
      let g = tex[c0 + 1] + (tex[c1 + 1] - tex[c0 + 1]) * f;
      let bl = tex[c0 + 2] + (tex[c1 + 2] - tex[c0 + 2]) * f;

      let lam = lam0[k];
      if (rel > 0) {
        const gx = bx[i0] + (bx[i1] - bx[i0]) * f;
        const gy = by[i0] + (by[i1] - by[i0]) * f;
        lam -= rel * (gx * leS[k] + gy * lnS[k]);
      }
      let q = (lam + 0.1) / 0.72;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      let s = 0.03 + 0.97 * q * q * (3 - 2 * q);
      let q0 = (lam0[k] + 0.1) / 0.72;
      q0 = q0 < 0 ? 0 : q0 > 1 ? 1 : q0;
      const sc = 0.04 + 0.96 * q0 * q0 * (3 - 2 * q0);

      let ca = 0;
      if (aN) {
        let tc = pu[k] - rotN;
        tc -= Math.floor(tc);
        const cf = tc * TW;
        const n0 = cf | 0;
        const fc = cf - n0;
        const n1 = (n0 + 1) & TWm;
        ca = (nu[b + n0] + (nu[b + n1] - nu[b + n0]) * fc) / 255;
        const ombre = nu[b + ((n0 - 5) & TWm)] / 255;
        s *= 1 - 0.38 * ombre;
      }
      r *= s;
      g *= s;
      bl *= s;

      const ev = (em[i0] + (em[i1] - em[i0]) * f) / 255;
      if (ev > 0.01) {
        const ee = ev * (0.6 + 0.4 * (1 - s));
        r += er * ee;
        g += eg * ee;
        bl += eb * ee;
      }
      const sg = sp[i0] + (sp[i1] - sp[i0]) * f;
      if (sg > 6) {
        const sv = spec0[k] * (sg / 255) * 0.8 * (1 - ca * 0.8);
        r += 255 * sv;
        g += 250 * sv;
        bl += 240 * sv;
      }
      if (ca > 0.01) {
        r += (nr * sc - r) * ca;
        g += (ng * sc - g) * ca;
        bl += (nbl * sc - bl) * ca;
      }
      const rm = rim[k];
      r += ar * rm;
      g += ag * rm;
      bl += ab * rm;
      const tw = twl[k];
      r += cr * tw;
      g += cg * tw;
      bl += cb * tw;

      const o = pos[k];
      data[o] = r;
      data[o + 1] = g;
      data[o + 2] = bl;
      data[o + 3] = al[k];
    }
    dctx.putImageData(image, 0, 0);

    c.clearRect(0, 0, CW, CH);
    c.drawImage(halo, 0, 0);
    const lunes = p.lunes.map(function (l) {
      return { l: l, p: positionLune(l, t) };
    });
    lunes.forEach(function (m) {
      if (!m.p.avant) {
        dessinerLune(m.l, m.p);
      }
    });
    dessinerAnneau('arriere');
    c.drawImage(decor, cx - Rr, cy - Rr);
    dessinerAnneau('avant');
    lunes.forEach(function (m) {
      if (m.p.avant) {
        dessinerLune(m.l, m.p);
      }
    });
  }

  return { preparer: preparer, dessiner: dessiner };
}

const taches = [];
let heroPret = false;
let scriptPret = false;
let fileLancee = false;

function lancerFile() {
  const f = taches.shift();
  if (f) {
    f(lancerFile);
  }
}

function tenterFile() {
  if (heroPret && scriptPret && !fileLancee) {
    fileLancee = true;
    lancerFile();
  }
}

const boutonMonde = document.getElementById('monde');
const canvasPlanete = document.getElementById('canvas-planete');
const rendu = creerRendu(canvasPlanete, 150);
let planeteActuelle = null;
let planeteVisible = true;
let dernierRendu = 0;
let generationEnCours = false;

function nouvellePlanete() {
  if (generationEnCours) {
    return;
  }
  generationEnCours = true;
  const graine = Math.floor(Math.random() * 1e9);
  const profil = profilAleatoire(mulberry(graine + 1));
  genererPlanete(graine, profil, 1024, 512, function (p) {
    rendu.preparer(p);
    planeteActuelle = p;
    rendu.dessiner(performance.now());
    boutonMonde.classList.add('pret');
    boutonMonde.classList.remove('changement');
    generationEnCours = false;
    heroPret = true;
    tenterFile();
  });
}

boutonMonde.addEventListener('click', function () {
  if (generationEnCours) {
    return;
  }
  boutonMonde.classList.add('changement');
  setTimeout(nouvellePlanete, mouvementReduit ? 0 : 450);
});

new IntersectionObserver(function (entrees) {
  planeteVisible = entrees[0].isIntersecting;
}).observe(boutonMonde);

function boucleMonde(t) {
  if (planeteActuelle && planeteVisible && t - dernierRendu > 33) {
    dernierRendu = t;
    rendu.dessiner(t);
  }
  requestAnimationFrame(boucleMonde);
}

nouvellePlanete();
if (!mouvementReduit) {
  requestAnimationFrame(boucleMonde);
}

const profilsLangues = {
  fr: {
    type: 'gaz',
    stops: [[0, hsl(222, 70, 13)], [0.3, hsl(220, 65, 36)], [0.56, [238, 240, 248]], [0.8, [205, 45, 60]], [1, hsl(350, 60, 20)]],
    bandes: 3,
    tilt: -0.22,
    atmo: [120, 155, 255]
  },
  en: { type: 'ocean', hMer: 226, sMer: 70, hTerre: 352, niveau: 0.03, couv: 0.5, nuageCol: [246, 246, 250], tilt: 0.18, atmo: [120, 145, 235] },
  ja: { type: 'glace', h: 205, bassin: { lat: 0, lon: 0, rayon: 0.62, couleur: [200, 28, 58] }, tilt: 0, atmo: [210, 220, 255] }
};
const graineLangue = { fr: 11, en: 22, ja: 33 };

function dessinerDrapeau(cv, l) {
  const c = cv.getContext('2d');
  const W = cv.width;
  const R = W / 2 - 6;
  c.clearRect(0, 0, W, W);
  c.save();
  c.beginPath();
  c.arc(W / 2, W / 2, R, 0, Math.PI * 2);
  c.clip();
  c.translate(W / 2 - R, W / 2 - R);
  const T = R * 2;
  if (l === 'fr') {
    c.fillStyle = '#1f3fa8';
    c.fillRect(0, 0, T / 3, T);
    c.fillStyle = '#f4f4f6';
    c.fillRect(T / 3, 0, T / 3, T);
    c.fillStyle = '#d6263a';
    c.fillRect((2 * T) / 3, 0, T / 3 + 1, T);
  } else if (l === 'en') {
    c.fillStyle = '#1b2f7a';
    c.fillRect(0, 0, T, T);
    c.strokeStyle = '#f4f4f6';
    c.lineWidth = T * 0.2;
    c.beginPath();
    c.moveTo(0, 0); c.lineTo(T, T); c.moveTo(T, 0); c.lineTo(0, T);
    c.stroke();
    c.strokeStyle = '#d6263a';
    c.lineWidth = T * 0.07;
    c.stroke();
    c.strokeStyle = '#f4f4f6';
    c.lineWidth = T * 0.3;
    c.beginPath();
    c.moveTo(T / 2, 0); c.lineTo(T / 2, T); c.moveTo(0, T / 2); c.lineTo(T, T / 2);
    c.stroke();
    c.strokeStyle = '#d6263a';
    c.lineWidth = T * 0.17;
    c.stroke();
  } else {
    c.fillStyle = '#f4f4f6';
    c.fillRect(0, 0, T, T);
    c.fillStyle = '#c4143a';
    c.beginPath();
    c.arc(T / 2, T / 2, T * 0.26, 0, Math.PI * 2);
    c.fill();
  }
  const g = c.createLinearGradient(0, 0, T, T);
  g.addColorStop(0, 'rgba(255,255,255,0.28)');
  g.addColorStop(0.45, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.35)');
  c.fillStyle = g;
  c.fillRect(0, 0, T, T);
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.35)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(W / 2, W / 2, R, 0, Math.PI * 2);
  c.stroke();
}

document.querySelectorAll('.lang-planete').forEach(function (b) {
  dessinerDrapeau(b.querySelector('canvas'), b.dataset.lang);
});

const typesProjet = {
  projet: { fr: 'Projet', en: 'Project', ja: 'プロジェクト' },
  univ: { fr: 'Projet universitaire', en: 'University project', ja: '大学のプロジェクト' },
  perso: { fr: 'Projet personnel', en: 'Personal project', ja: '個人プロジェクト' }
};

const libellesFiche = {
  projet: { fr: 'Le projet', en: 'The project', ja: 'プロジェクト概要' },
  realisation: { fr: 'Conditions de réalisation', en: 'How it was made', ja: '制作体制' },
  techs: { fr: 'Technologies', en: 'Technologies', ja: '使用技術' },
  bilan: { fr: 'Bilan', en: 'Takeaways', ja: '振り返り' },
  code: { fr: 'Voir le code', en: 'View the code', ja: 'コードを見る' },
    bientot: { fr: 'Lien du code à venir', en: 'Code link coming soon', ja: 'コードのリンクは準備中' },
  image: { fr: 'Image à venir', en: 'Image coming soon', ja: '画像は準備中です' }
};

const projets = [
  {
    nom: 'Programmation d’une application de type jeu vidéo d’élevage de monstres',
    type: 'projet',
    techs: ['TypeScript', 'React', 'Vite', 'Zustand', 'Zod', 'i18next', 'Vitest', 'ESLint', 'Prettier'],
    rayon: 40,
    graine: 1010,
    profil: { type: 'desert', h: 200, s: 30, couv: 0, tilt: 0.3, atmo: hsl(200, 50, 66) },
    images: ['images/monstres-1.png'],
    statut: { fr: 'En cours', en: 'In progress', ja: '進行中' },
    sansLien: true,
    resume: {
      fr: "Jeu mobile Android en 2D axé sur l'élevage, l'évolution et la collection de monstres.",
      en: 'A 2D Android mobile game focused on breeding, evolving and collecting monsters.',
      ja: 'モンスターの育成・進化・コレクションを軸にした、2DのAndroidモバイルゲームです。'
    },
    description: {
      fr: "Jeu mobile Android en 2D, axé sur l'élevage, l'évolution et la collection de monstres aux caractéristiques et capacités variées.",
      en: 'A 2D Android mobile game focused on breeding, evolving and collecting monsters with varied characteristics and abilities.',
      ja: 'さまざまな特徴と能力を持つモンスターの育成、進化、コレクションを軸にした、2DのAndroidモバイルゲームです。'
    },
    equipe: {
      fr: 'Projet en cours.',
      en: 'Work in progress.',
      ja: '開発中のプロジェクトです。'
    },
    bilan: { fr: '', en: '', ja: '' },
    lien: ''
  },
  {
    nom: 'Space Invaders',
    type: 'univ',
    techs: ['Java 25', 'JavaFX', 'Gradle', 'Design patterns', 'SonarQube'],
    rayon: 42,
    graine: 808,
    profil: { type: 'glace', h: 140, couv: 0.3, tilt: 0.12, atmo: hsl(140, 60, 70) },
    images: ['images/space-invaders-1.png'],
    statut: { fr: 'En cours', en: 'In progress', ja: '進行中' },
    resume: {
      fr: 'Le jeu Space Invaders en JavaFX, construit avec des patrons de conception.',
      en: 'The Space Invaders game in JavaFX, built with design patterns.',
      ja: 'デザインパターンで作ったJavaFX版Space Invaders。'
    },
    description: {
      fr: "Implémentation du jeu Space Invaders en JavaFX, construite au fil des TP de 2026-2027. Vaisseau du joueur, aliens avec stratégies de déplacement et de tir, points de vie, bonus, murs de protection qui s'abîment, niveaux et score. Les patrons Strategy, Decorator, State, Singleton, Composite et Abstract Factory sont appliqués, et la qualité du code est suivie avec SonarQube.",
      en: 'An implementation of Space Invaders in JavaFX, built over the 2026-2027 lab sessions. Player ship, aliens with movement and shooting strategies, life points, bonuses, protective walls that wear down, levels and score. The Strategy, Decorator, State, Singleton, Composite and Abstract Factory patterns are applied, and code quality is tracked with SonarQube.',
      ja: '2026-2027年の実習を通して作った、JavaFX版Space Invadersです。自機、移動と射撃の戦略を持つエイリアン、ライフ、ボーナス、壊れていく防壁、レベル、スコアがあります。Strategy、Decorator、State、Singleton、Composite、Abstract Factoryの各パターンを適用し、コード品質はSonarQubeで確認しています。'
    },
    equipe: {
      fr: 'Projet universitaire en équipe.',
      en: 'University team project.',
      ja: '大学のチームプロジェクトです。'
    },
    bilan: { fr: '', en: '', ja: '' },
    lien: 'https://github.com/joanPesson/projet-space-invaders-2026-2027'
  },
  {
    nom: 'OtakuList',
    type: 'univ',
    techs: ['Laravel 13', 'PHP 8.3', 'SQLite', 'Fortify', 'Alpine.js', 'Vite'],
    rayon: 42,
    graine: 202,
    profil: { type: 'ocean', hMer: 190, sMer: 62, hTerre: 336, niveau: 0.05, couv: 0.35, nuageCol: [236, 240, 248], tilt: -0.3, atmo: hsl(190, 70, 64) },
    images: ['images/otakulist-1.png'],
    statut: { fr: 'En cours', en: 'In progress', ja: '進行中' },
    resume: {
      fr: "Un catalogue web d'animes et de mangas, avec comptes et rôles.",
      en: 'A web catalogue of anime and manga, with accounts and roles.',
      ja: 'アニメとマンガのウェブカタログ。アカウントと権限があります。'
    },
    description: {
      fr: "Application web de catalogue d'œuvres (animes et mangas), réalisée en BUT 2 avec Laravel. Les œuvres s'affichent en cartes avec un filtre par type et par statut. Les utilisateurs s'inscrivent, se connectent et gèrent leur profil ; trois rôles (utilisateur, contributeur, administrateur) contrôlent qui peut créer, modifier ou supprimer une œuvre.",
      en: 'A catalogue web application for works (anime and manga), built in the second year of the BUT with Laravel. Works are shown as cards, filterable by type and status. Users register, log in and manage their profile; three roles (user, contributor, administrator) control who can create, edit or delete a work.',
      ja: 'BUT2でLaravelを使って作った、作品(アニメとマンガ)のカタログWebアプリです。作品はカードで表示され、種類と状態で絞り込めます。ユーザーは登録、ログイン、プロフィール管理ができ、3つの権限(ユーザー、投稿者、管理者)で作品の作成・編集・削除を制御します。'
    },
    equipe: {
      fr: 'Travail en équipe de 4.',
      en: 'Team of 4.',
      ja: '4人のチームで開発しました。'
    },
    bilan: { fr: '', en: '', ja: '' },
    lien: 'https://github.com/joanPesson/OtakuList'
  },
  {
    nom: 'FractalLens',
    type: 'univ',
    techs: ['Java 25', 'Gradle', 'picocli', 'JaCoCo', 'Design patterns'],
    rayon: 46,
    graine: 303,
    profil: {
      type: 'gaz',
      stops: [[0, hsl(245, 40, 14)], [0.35, hsl(255, 35, 36)], [0.7, hsl(275, 30, 62)], [1, hsl(300, 30, 84)]],
      bandes: 7,
      tilt: -0.32,
      atmo: hsl(262, 55, 66),
      anneau: creerAnneau(mulberry(5), 275)
    },
    images: ['images/fractales-1.png'],
    resume: {
      fr: 'Une bibliothèque Java qui génère des fractales en images et en GIF animés.',
      en: 'A Java library that generates fractals as images and animated GIFs.',
      ja: 'フラクタルを画像やアニメGIFとして生成するJavaライブラリです。'
    },
    description: {
      fr: 'Bibliothèque Java et outil en ligne de commande qui génèrent des images de fractales (Julia, Mandelbrot, Burning Ship, Tricorn et variantes), en PNG ou en GIF animé avec zoom et rotation. Plusieurs palettes de couleurs sont proposées. La conception utilise les patrons Decorator, Strategy, Builder, Composite et Adapter.',
      en: 'A Java library and command-line tool that generate fractal images (Julia, Mandelbrot, Burning Ship, Tricorn and variants) as PNGs or animated GIFs with zoom and rotation. Several colour palettes are available. The design uses the Decorator, Strategy, Builder, Composite and Adapter patterns.',
      ja: 'フラクタル画像(ジュリア、マンデルブロ、バーニングシップ、トリコーンなど)をPNGまたはズームと回転付きのアニメGIFで生成する、Javaライブラリ兼コマンドラインツールです。複数のカラーパレットがあり、設計にはDecorator、Strategy、Builder、Composite、Adapterの各パターンを使っています。'
    },
    equipe: {
      fr: 'Équipe de 4.',
      en: 'Team of 4.',
      ja: '4人のチームです。'
    },
    bilan: { fr: '', en: '', ja: '' },
    lien: 'https://github.com/joanPesson/FractalLens'
  },
  {
    nom: 'Pacman',
    type: 'univ',
    techs: ['Java 21', 'JavaFX', 'FXML', 'Gradle', 'MVC'],
    rayon: 48,
    graine: 101,
    profil: { type: 'lave', hg: 8, tilt: 0.2 },
    images: ['images/pacman-1.png'],
    statut: { fr: 'En cours', en: 'In progress', ja: '進行中' },
    resume: {
      fr: 'Un Pac-Man en JavaFX : labyrinthe aléatoire, pac-gommes et quatre fantômes.',
      en: 'A Pac-Man in JavaFX: random maze, pellets and four ghosts.',
      ja: 'JavaFXで作ったPac-Man。ランダムな迷路、ドット、4体のゴーストがいます。'
    },
    description: {
      fr: "Pac-Man se déplace dans un labyrinthe 19 × 15 généré aléatoirement, mange des pac-gommes et évite quatre fantômes. Il a trois vies, le score s'affiche et une nouvelle partie génère une nouvelle carte. Le projet suit une architecture MVC avec des vues FXML. Il reste en cours : victoire, super pac-gommes et fantômes poursuivants sont prévus.",
      en: 'Pac-Man moves through a randomly generated 19 × 15 maze, eats pellets and avoids four ghosts. He has three lives, the score is displayed and a new game builds a new map. The project follows an MVC architecture with FXML views. It is still in progress: a win condition, power pellets and chasing ghosts are planned.',
      ja: 'Pac-Manはランダムに生成された19×15の迷路を進み、ドットを食べて4体のゴーストを避けます。ライフは3つで、スコアが表示され、新しいゲームでは新しいマップが作られます。MVC構成でFXMLのビューを使っています。まだ開発中で、勝利条件、パワーエサ、追いかけるゴーストを予定しています。'
    },
    equipe: {
      fr: 'Projet universitaire (exercice pédagogique).',
      en: 'University project (educational exercise).',
      ja: '大学のプロジェクト(学習用の課題)です。'
    },
    bilan: { fr: '', en: '', ja: '' },
    lien: 'https://github.com/joanPesson/Pacman'
  },
  {
    nom: 'Gestion de cabinet médical',
    type: 'univ',
    techs: ['Java 21', 'JavaFX', 'FXML', 'Gradle', 'JUnit 5', 'Mockito', 'Log4j2'],
    rayon: 44,
    graine: 707,
    profil: { type: 'ocean', hMer: 160, sMer: 55, hTerre: 28, niveau: 0.0, couv: 0.5, nuageCol: [240, 244, 250], tilt: 0.25, atmo: hsl(165, 60, 66) },
    images: ['images/medecins-1.png'],
    resume: {
      fr: 'Une application JavaFX pour gérer médecins, patients, ordonnances et rendez-vous.',
      en: 'A JavaFX application to manage doctors, patients, prescriptions and appointments.',
      ja: '医師、患者、処方箋、予約を管理するJavaFXアプリです。'
    },
    description: {
      fr: 'Application graphique pour le cabinet médical Speranza : gestion des patients, des médecins, des médicaments, des rendez-vous (avec vérification de la disponibilité du médecin) et des ordonnances avec le prix total estimé. Architecture MVC, vues FXML, tests avec JUnit 5, Mockito et AssertJ. Les données restent en mémoire.',
      en: 'A graphical application for the Speranza medical practice: management of patients, doctors, medications, appointments (with a doctor-availability check) and prescriptions with an estimated total price. MVC architecture, FXML views, tests with JUnit 5, Mockito and AssertJ. Data is kept in memory.',
      ja: 'Speranza医院向けのグラフィカルなアプリで、患者、医師、薬、予約(医師の空き状況の確認付き)、推定合計金額付きの処方箋を管理します。MVC構成、FXMLのビュー、JUnit 5・Mockito・AssertJによるテスト。データはメモリ上に保持されます。'
    },
    equipe: {
      fr: 'Équipe de 4.',
      en: 'Team of 4.',
      ja: '4人のチームです。'
    },
    bilan: { fr: '', en: '', ja: '' },
    lien: 'https://github.com/joanPesson/GestionCabinetMedical'
  },
  {
    nom: 'Création d\'un outil pour le japonais',
    type: 'perso',
    techs: ['Python', 'JSON'],
    rayon: 38,
    graine: 404,
    profil: { type: 'desert', h: 346, s: 34, couv: 0, tilt: 0.15, atmo: hsl(346, 45, 64) },
    images: [],
    sansVisuel: true,
    sansLien: true,
    resume: { fr: "Un outil d'extraction de données pour récupérer l'étymologie des noms de Pokémon en japonais.", en: 'A data-extraction tool to retrieve the etymology of Pokémon names in Japanese.', ja: '日本語でのポケモン名の語源を取得するデータ抽出ツールです。' },
    description: { fr: "Développement d'un outil d'extraction de données en Python et JSON pour récupérer l'étymologie des noms de Pokémon en japonais.", en: 'Development of a data-extraction tool in Python and JSON to retrieve the etymology of Pokémon names in Japanese.', ja: 'PythonとJSONで、ポケモン名の日本語での語源を取得するデータ抽出ツールを開発しました。' },
    equipe: { fr: 'Projet personnel, réalisé seul.', en: 'Personal project, built alone.', ja: '個人プロジェクトで、一人で制作しました。' },
    bilan: { fr: '', en: '', ja: '' },
    lien: ''
  },
  {
    nom: "Développement d'un bot Discord",
    type: 'perso',
    techs: ['Python', 'discord.py'],
    rayon: 40,
    graine: 606,
    profil: { type: 'desert', h: 272, s: 22, couv: 0, tilt: 0.35, atmo: hsl(272, 45, 66), lunes: [creerLune(mulberry(9), 1.5)] },
    images: [],
    sansVisuel: true,
    sansLien: true,
    resume: { fr: 'Un bot Discord de modération développé en Python avec discord.py.', en: 'A Discord moderation bot developed in Python with discord.py.', ja: 'Pythonとdiscord.pyで開発したDiscordのモデレーションボットです。' },
    description: { fr: "Développement d'un bot Discord de modération en Python et discord.py.", en: 'Development of a Discord moderation bot in Python and discord.py.', ja: 'Pythonとdiscord.pyでDiscordのモデレーションボットを開発しました。' },
    equipe: { fr: 'Projet personnel, réalisé seul.', en: 'Personal project, built alone.', ja: '個人プロジェクトで、一人で制作しました。' },
    bilan: { fr: '', en: '', ja: '' },
    lien: ''
  }
];

const toile = document.getElementById('etoiles');
const ctx = toile.getContext('2d');
let LF = window.innerWidth;
let HF = window.innerHeight;
let etoiles = [];
let filantes = [];
let prochaineFilante = 0;
let planetesDoc = [];
const sprites = {};

const couleursEtoiles = [
  ['255,255,255', 0.5],
  ['175,205,255', 0.2],
  ['255,222,180', 0.12],
  ['255,172,190', 0.09],
  ['205,175,255', 0.09]
];

function creerSprite(couleur) {
  if (sprites[couleur]) {
    return sprites[couleur];
  }
  const s = 64;
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const g = cv.getContext('2d');
  const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grad.addColorStop(0, 'rgba(' + couleur + ',1)');
  grad.addColorStop(0.12, 'rgba(' + couleur + ',0.85)');
  grad.addColorStop(0.35, 'rgba(' + couleur + ',0.2)');
  grad.addColorStop(1, 'rgba(' + couleur + ',0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  sprites[couleur] = cv;
  return cv;
}

function choisirCouleurEtoile(x) {
  let cumul = 0;
  for (let i = 0; i < couleursEtoiles.length; i++) {
    cumul += couleursEtoiles[i][1];
    if (x < cumul) {
      return couleursEtoiles[i][0];
    }
  }
  return couleursEtoiles[0][0];
}

function creerEtoiles() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  LF = window.innerWidth;
  HF = window.innerHeight;
  toile.width = Math.floor(LF * dpr);
  toile.height = Math.floor(HF * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const nombre = Math.min(1100, Math.floor((LF * HF) / 2300));
  etoiles = [];
  for (let i = 0; i < nombre; i++) {
    const gros = Math.random() < 0.06;
    const prof = 0.15 + Math.random() * 0.85;
    etoiles.push({
      x: Math.random() * LF,
      y: Math.random() * HF,
      prof: prof,
      r: gros ? 1.6 + Math.random() * 1.3 : 0.35 + Math.random() * 0.9 * prof,
      couleur: choisirCouleurEtoile(Math.random()),
      phase: Math.random() * Math.PI * 2,
      vit: 0.6 + Math.random() * 2,
      rayons: gros && Math.random() < 0.7
    });
  }
}

function formesProjets() {
  const f = [];

  f.push({
    pts: [[0, 0.2], [0.3, 0.2], [0.45, 0.35], [0.45, 0.7], [0.7, 0.7], [0.85, 0.55], [1, 0.55], [0.45, 0.5], [0.7, 0.3], [0.7, 0.1], [1, 0.1]],
    liens: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [2, 7], [7, 8], [8, 9], [9, 10]],
    largeur: 1
  });

  const reseau = { pts: [[0.5, 0.5]], liens: [], largeur: 1 };
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + 0.3;
    reseau.pts.push([0.5 + 0.45 * Math.cos(a), 0.5 + 0.45 * Math.sin(a)]);
    reseau.liens.push([0, i + 1]);
    reseau.liens.push([i + 1, ((i + 1) % 6) + 1]);
  }
  f.push(reseau);

  f.push({
    pts: [[0.35, 0], [0.2, 0.1], [0.2, 0.4], [0.05, 0.5], [0.2, 0.6], [0.2, 0.9], [0.35, 1], [0.65, 0], [0.8, 0.1], [0.8, 0.4], [0.95, 0.5], [0.8, 0.6], [0.8, 0.9], [0.65, 1]],
    liens: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]],
    largeur: 1
  });

  f.push({
    pts: [[0.3, 0.25], [0.05, 0.5], [0.3, 0.75], [0.58, 0.1], [0.42, 0.9], [0.7, 0.25], [0.95, 0.5], [0.7, 0.75]],
    liens: [[0, 1], [1, 2], [3, 4], [5, 6], [6, 7]],
    largeur: 1
  });

  f.push({
    pts: [[0.5, 0.05], [0.25, 0.35], [0.75, 0.35], [0.12, 0.65], [0.38, 0.65], [0.62, 0.65], [0.88, 0.65], [0.06, 0.95], [0.18, 0.95], [0.32, 0.95], [0.44, 0.95]],
    liens: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [3, 8], [4, 9], [4, 10]],
    largeur: 1
  });

  f.push({
    pts: [[0.3, 0], [0.3, 0.33], [0.3, 0.66], [0.3, 1], [0.7, 0.45], [0.7, 0.78]],
    liens: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [5, 2]],
    largeur: 1
  });
  return f;
}

const formes = formesProjets();

function dessinerFormes(t, sy) {
  const taille = clamp(LF * 0.17, 110, 220) * (LF < 860 ? 0.65 : 1);
  const spr = creerSprite('220,205,255');
  for (let i = 0; i < formes.length; i++) {
    const pl = planetesDoc[i];
    if (!pl) {
      continue;
    }
    const decalage = pl.y - (sy + HF * 0.5);
    const alpha = lisse(1.05, 0.3, Math.abs(decalage) / HF) * 0.55;
    if (alpha < 0.01) {
      continue;
    }
    const forme = formes[i];
    const y0 = HF * 0.5 + decalage * 0.55 - taille * 0.5;
    const x0 = pl.gauche ? LF * 0.96 - taille * forme.largeur : LF * 0.04;
    const pos = forme.pts.map(function (p) {
      return [x0 + p[0] * taille, y0 + p[1] * taille];
    });
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(196,181,253,' + (alpha * 0.55).toFixed(3) + ')';
    ctx.beginPath();
    forme.liens.forEach(function (l) {
      ctx.moveTo(pos[l[0]][0], pos[l[0]][1]);
      ctx.lineTo(pos[l[1]][0], pos[l[1]][1]);
    });
    ctx.stroke();
    pos.forEach(function (p, k) {
      const tw = 0.7 + 0.3 * Math.sin(t * 0.002 + k * 1.7);
      ctx.globalAlpha = alpha * tw;
      ctx.drawImage(spr, p[0] - 9, p[1] - 9, 18, 18);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(p[0], p[1], 1.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
}

function lancerFilante(t, grande) {
  const versDroite = Math.random() < 0.5;
  const angle = ((16 + Math.random() * 30) * Math.PI) / 180;
  const teintes = ['255,255,255', '175,210,255', '255,150,175', '205,175,255'];
  filantes.push({
    x: versDroite ? Math.random() * LF * 0.75 : LF * 0.25 + Math.random() * LF * 0.75,
    y: Math.random() * HF * 0.5,
    dx: (versDroite ? 1 : -1) * Math.cos(angle),
    dy: Math.sin(angle),
    vitesse: (grande ? 1500 : 1100) + Math.random() * 900,
    duree: (grande ? 1100 : 750) + Math.random() * 500,
    longueur: (grande ? 420 : 230) + Math.random() * 220,
    largeur: grande ? 3.2 : 2.4,
    tete: grande ? 70 : 46,
    couleur: grande ? '255,255,255' : teintes[Math.floor(Math.random() * teintes.length)],
    debut: t
  });
}

function dessinerFilantes(t) {
  if (t > prochaineFilante) {
    lancerFilante(t, Math.random() < 0.12);
    if (Math.random() < 0.22) {
      lancerFilante(t + 150, false);
    }
    prochaineFilante = t + 900 + Math.random() * 1700;
  }
  filantes = filantes.filter(function (s) {
    return t - s.debut < s.duree;
  });
  filantes.forEach(function (s) {
    const age = (t - s.debut) / 1000;
    if (age < 0) {
      return;
    }
    const vie = (t - s.debut) / s.duree;
    const x = s.x + s.dx * s.vitesse * age;
    const y = s.y + s.dy * s.vitesse * age;
    const l = s.longueur * Math.min(1, vie * 4) * (1 - vie * 0.35);
    const x0 = x - s.dx * l;
    const y0 = y - s.dy * l;
    const al = Math.min(1, vie * 6) * (1 - vie * 0.85);
    const g = ctx.createLinearGradient(x0, y0, x, y);
    g.addColorStop(0, 'rgba(' + s.couleur + ',0)');
    g.addColorStop(1, 'rgba(' + s.couleur + ',' + al.toFixed(2) + ')');
    ctx.lineCap = 'round';
    ctx.strokeStyle = g;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = s.largeur * 3.2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineWidth = s.largeur;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.globalAlpha = Math.min(1, al * 1.2);
    ctx.drawImage(creerSprite(s.couleur), x - s.tete / 2, y - s.tete / 2, s.tete, s.tete);
    ctx.globalAlpha = 1;
  });
}

let feux = [];
let prochainFeu = 4000;
const couleursFeux = [['255,70,100', '255,190,200'], ['90,150,255', '190,220,255'], ['170,110,255', '225,205,255'], ['255,200,90', '255,240,190'], ['255,120,60', '255,215,170']];

function lancerFeu(t) {
  const c = choisir(Math.random, couleursFeux);
  const x = LF * (0.12 + Math.random() * 0.76);
  const y = HF * (0.14 + Math.random() * 0.36);
  const n = 90 + Math.floor(Math.random() * 50);
  const anneau = Math.random() < 0.45;
  const parts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.1;
    const v = anneau ? 300 + Math.random() * 20 : 80 + Math.random() * 300;
    parts.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: Math.random() < 0.7 ? c[0] : c[1] });
  }
  feux.push({ x: x, y: y, debut: t, duree: 2300, parts: parts });
}

function dessinerFeux(t) {
  if (t > prochainFeu) {
    lancerFeu(t);
    if (Math.random() < 0.3) {
      setTimeout(function () { lancerFeu(performance.now()); }, 350);
    }
    prochainFeu = t + 9000 + Math.random() * 9000;
  }
  feux = feux.filter(function (f) {
    return t - f.debut < f.duree;
  });
  ctx.globalCompositeOperation = 'lighter';
  feux.forEach(function (f) {
    const age = (t - f.debut) / 1000;
    const vie = (t - f.debut) / f.duree;
    const freine = 1 - Math.exp(-age * 2.2);
    const al = Math.pow(1 - vie, 1.4);
    f.parts.forEach(function (p) {
      const d = freine / 2.2;
      const x = f.x + p.vx * d;
      const y = f.y + p.vy * d + 60 * age * age;
      const x2 = f.x + p.vx * Math.max(0, d - 0.07);
      const y2 = f.y + p.vy * Math.max(0, d - 0.07) + 60 * Math.max(0, age - 0.07) * Math.max(0, age - 0.07);
      ctx.globalAlpha = al;
      ctx.strokeStyle = 'rgba(' + p.c + ',1)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.globalAlpha = al;
      ctx.drawImage(creerSprite(p.c), x - 11, y - 11, 22, 22);
    });
    ctx.globalAlpha = Math.max(0, 1 - age * 6) * 0.8;
    ctx.drawImage(creerSprite('255,255,255'), f.x - 90, f.y - 90, 180, 180);
  });
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function dessinerFond(t) {
  ctx.clearRect(0, 0, LF, HF);
  const sy = window.scrollY;
  for (let i = 0; i < etoiles.length; i++) {
    const e = etoiles[i];
    let y = (e.y - sy * e.prof * 0.22) % HF;
    if (y < 0) {
      y += HF;
    }
    const x = (e.x + t * 0.0018 * e.prof) % LF;
    const tw = 0.62 + 0.38 * Math.sin(t * 0.001 * e.vit + e.phase);
    const spr = creerSprite(e.couleur);
    const taille = e.r * 7;
    ctx.globalAlpha = tw * (0.45 + e.prof * 0.55);
    ctx.drawImage(spr, x - taille / 2, y - taille / 2, taille, taille);
    if (e.rayons) {
      const l = e.r * 9 * tw;
      ctx.globalAlpha = tw * 0.55;
      ctx.strokeStyle = 'rgba(' + e.couleur + ',0.9)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(x - l, y);
      ctx.lineTo(x + l, y);
      ctx.moveTo(x, y - l);
      ctx.lineTo(x, y + l);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  dessinerFormes(t, sy);
  if (!mouvementReduit) {
    dessinerFilantes(t);
  }
  if (t > 0) {
    dessinerFeux(t);
  }
}

function boucleFond(t) {
  dessinerFond(t);
  requestAnimationFrame(boucleFond);
}

window.addEventListener('resize', function () {
  creerEtoiles();
  if (mouvementReduit) {
    dessinerFond(0);
  }
});

creerEtoiles();
if (mouvementReduit) {
  dessinerFond(0);
} else {
  requestAnimationFrame(boucleFond);
}

const langages = [
  ['Java', ['java']],
  ['Python', ['python']],
  ['C#', ['csharp']],
  ['HTML/CSS', ['html5', 'css3']],
  ['SQL · PL/pgSQL', ['postgresql']],
  ['PHP', ['php']]
];

const outils = [
  ['VS Code', ['vscode']],
  ['Git', ['git']],
  ['Eclipse', ['eclipse']],
  ['IntelliJ', ['intellij']],
  ['PhpStorm', ['phpstorm']],
  ['Unity', ['unity'], true],
  ['Windows', ['windows8']],
  ['Linux', ['linux']]
];

const liensCroises = [[0, 2], [0, 3], [1, 0], [2, 5], [3, 0], [5, 4]];
const teintesStars = ['rgba(255,59,92,0.55)', 'rgba(59,130,246,0.55)', 'rgba(139,92,246,0.55)'];
const fondsHolo = [];

function urlLogo(nom) {
  return 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/' + nom + '/' + nom + '-original.svg';
}

function planifierCoupures() {
  let derniere = -1;
  function un() {
    let i;
    do {
      i = Math.floor(Math.random() * fondsHolo.length);
    } while (i === derniere && fondsHolo.length > 1);
    derniere = i;
    const f = fondsHolo[i];
    if (f) {
      f.classList.add('coupure');
      setTimeout(function () {
        f.classList.remove('coupure');
      }, 700);
    }
  }
  setTimeout(function () {
    un();
    setInterval(un, 3000);
  }, 2500);
}

function remplirRangee(id, liste, decalageTeinte) {
  const rangee = document.getElementById(id);
  rangee.style.setProperty('--n', liste.length);
  liste.forEach(function (item, i) {
    const cell = document.createElement('div');
    cell.className = 'astre-cell';
    cell.tabIndex = 0;
    cell.style.setProperty('--teinte', teintesStars[(i + decalageTeinte) % 3]);
    const imgs = item[1].map(function (n) {
      return '<img src="' + urlLogo(n) + '" alt="" loading="lazy"' + (item[2] ? ' class="mono"' : '') + '>';
    }).join('');
    cell.innerHTML =
      '<span class="etoile-point"></span>' +
      '<div class="holo"><div class="holo-corps"><div class="holo-fond"></div><div class="holo-contenu">' +
      '<div class="holo-image">' + imgs + '</div>' +
      '<span class="holo-nom"></span></div></div></div>';
    cell.querySelector('.holo-nom').textContent = item[0];
    const holo = cell.querySelector('.holo');
    const contenu = cell.querySelector('.holo-contenu');
    holo.style.setProperty('--d', (6 + Math.random() * 3).toFixed(1) + 's');
    holo.style.animationDelay = '-' + (Math.random() * 6).toFixed(1) + 's';
    contenu.style.setProperty('--b', (6 + Math.random() * 4).toFixed(1) + 's');
    contenu.style.animationDelay = '-' + (Math.random() * 8).toFixed(1) + 's';
    cell.querySelectorAll('img').forEach(function (im) {
      im.addEventListener('error', function () {
        const sp = document.createElement('span');
        sp.className = 'secours';
        sp.textContent = item[0].charAt(0);
        im.replaceWith(sp);
      });
    });
    rangee.appendChild(cell);
    fondsHolo.push(cell.querySelector('.holo-corps'));
  });
}

function tracerLiens() {
  const cont = document.getElementById('constellation');
  const svg = document.getElementById('liens-const');
  if (!cont || window.innerWidth <= 860) {
    return;
  }
  const b = cont.getBoundingClientRect();
  svg.setAttribute('viewBox', '0 0 ' + b.width + ' ' + b.height);
  const points = function (sel) {
    return Array.prototype.map.call(document.querySelectorAll(sel + ' .etoile-point'), function (p) {
      const q = p.getBoundingClientRect();
      return [q.left - b.left + q.width / 2, q.top - b.top + q.height / 2];
    });
  };
  const L = points('#rangee-langages');
  const O = points('#rangee-outils');
  const chaine = function (a) {
    return a.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
  };
  let s = '<polyline points="' + chaine(L) + '" fill="none" stroke="#fff" stroke-opacity="0.38"/>';
  s += '<polyline points="' + chaine(O) + '" fill="none" stroke="#fff" stroke-opacity="0.38"/>';
  liensCroises.forEach(function (c) {
    if (L[c[0]] && O[c[1]]) {
      s += '<line x1="' + L[c[0]][0].toFixed(1) + '" y1="' + L[c[0]][1].toFixed(1) + '" x2="' + O[c[1]][0].toFixed(1) + '" y2="' + O[c[1]][1].toFixed(1) + '" stroke="#c4b5fd" stroke-opacity="0.16" stroke-dasharray="3 5"/>';
    }
  });
  svg.innerHTML = s;
}

remplirRangee('rangee-langages', langages, 0);
remplirRangee('rangee-outils', outils, 1);
planifierCoupures();

const liste = document.getElementById('liste-projets');
const trajet = document.getElementById('trajet');
const vol = document.getElementById('vol');
const chemin = document.getElementById('chemin');
const lueur = document.getElementById('lueur');
const fusee = document.getElementById('fusee');
const bulle = document.getElementById('bulle');

let centres = [];
let rayons = [];
let longueur = 0;
let avancee = 0;
let versHaut = false;
let dernierScroll = window.scrollY;
let survol = -1;
let verrou = -1;

function construireProjets() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  projets.forEach(function (p, i) {
    const article = document.createElement('article');
    article.className = 'projet';
    article.innerHTML =
      '<div class="zone-planete"><button class="planete" type="button" style="--r:' + p.rayon + '" aria-label="' + p.nom + '" data-index="' + i + '"><canvas></canvas></button></div>' +
      '<div class="zone-texte">' +
      '<span class="etiquette" ' + attrs(typesProjet[p.type]) + '></span>' +
      (p.statut ? '<span class="statut" ' + attrs(p.statut) + '></span>' : '') +
      '<h3></h3>' +
      '<p class="techs"></p>' +
      '<p class="resume" ' + attrs(p.resume) + '></p>' +
      '</div>';
    article.querySelector('h3').textContent = p.nom;
    article.querySelector('.techs').textContent = p.techs.join(' · ');
    liste.appendChild(article);

    const bouton = article.querySelector('.planete');
    const cv = bouton.querySelector('canvas');
    cv.width = cv.height = Math.round(p.rayon * 4.2 * dpr);
    const rd = creerRendu(cv, cv.width / 4.2);
    taches.push(function (fin) {
      genererPlanete(p.graine, p.profil, 512, 256, function (pl) {
        rd.preparer(pl);
        rd.dessiner(0);
        bouton.classList.add('pret');
        fin();
      });
    });
  });
}

function tracerChemin() {
  const boite = liste.getBoundingClientRect();
  trajet.setAttribute('viewBox', '0 0 ' + boite.width + ' ' + boite.height);
  vol.setAttribute('viewBox', '0 0 ' + boite.width + ' ' + boite.height);
  const boutons = liste.querySelectorAll('.planete');
  centres = [];
  rayons = [];
  planetesDoc = [];
  boutons.forEach(function (b) {
    const q = b.getBoundingClientRect();
    const x = q.left - boite.left + q.width / 2;
    centres.push({ x: x, y: q.top - boite.top + q.height / 2 });
    rayons.push(q.width / 4.2);
    planetesDoc.push({ y: window.scrollY + q.top + q.height / 2, gauche: x < boite.width / 2 });
  });
  if (centres.length < 2) {
    return;
  }
  let d = 'M' + centres[0].x + ' 0 L' + centres[0].x + ' ' + centres[0].y;
  for (let i = 1; i < centres.length; i++) {
    const a = centres[i - 1];
    const b = centres[i];
    const milieu = (a.y + b.y) / 2;
    d += ' C' + a.x + ' ' + milieu + ' ' + b.x + ' ' + milieu + ' ' + b.x + ' ' + b.y;
  }
  const fin = centres[centres.length - 1];
  d += ' L' + fin.x + ' ' + (fin.y + 100);
  chemin.setAttribute('d', d);
  lueur.setAttribute('d', d);
  longueur = chemin.getTotalLength();
  deplacerLumiere();
}

const etat = { x: 0, y: 0, a: 90 };
let mode = 'suit';
let envol = null;
let cap = 90;
let fuseeInit = false;
let enAnim = false;
let dernierT = 0;

function survolEffectif() {
  return verrou >= 0 ? verrou : survol;
}

function cibleCourante() {
  const s = survolEffectif();
  if (s >= 0 && centres[s]) {
    return { x: centres[s].x, y: centres[s].y - rayons[s] - 14, a: -90, pose: true };
  }
  if (!longueur) {
    return { x: etat.x, y: etat.y, a: etat.a, pose: false };
  }
  const l = avancee * longueur;
  const p = chemin.getPointAtLength(l);
  const p1 = chemin.getPointAtLength(Math.max(0, l - 4));
  const p2 = chemin.getPointAtLength(Math.min(longueur, l + 4));
  let ang = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
  if (versHaut) {
    ang += 180;
  }
  return { x: p.x, y: p.y, a: ang, pose: false };
}

function lancerVol() {
  const c = cibleCourante();
  const dx = c.x - etat.x;
  const dy = c.y - etat.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4 && Math.abs(angDiff(c.a, etat.a)) < 6) {
    mode = c.pose ? 'pose' : 'suit';
    envol = null;
    planifierFusee();
    return;
  }
  envol = {
    t0: performance.now(),
    dur: clamp(500 + dist * 0.8, 650, 1500),
    x0: etat.x,
    y0: etat.y,
    arc: (dx >= 0 ? 1 : -1) * Math.min(110, dist * 0.2)
  };
  cap = etat.a;
  mode = 'vol';
  planifierFusee();
}

function pasFusee(now) {
  const dt = Math.min(64, dernierT ? now - dernierT : 16);
  dernierT = now;
  const c = cibleCourante();
  if (!fuseeInit) {
    etat.x = c.x;
    etat.y = c.y;
    etat.a = c.a;
    cap = c.a;
    fuseeInit = true;
  }
  let actif = false;
  if (mode === 'vol' && envol) {
    const p = (now - envol.t0) / envol.dur;
    if (p >= 1) {
      etat.x = c.x;
      etat.y = c.y;
      etat.a = c.a;
      mode = c.pose ? 'pose' : 'suit';
      envol = null;
    } else {
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const dx = c.x - envol.x0;
      const dy = c.y - envol.y0;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = -dy / dist;
      const ny = dx / dist;
      const bosse = Math.sin(Math.PI * e) * envol.arc;
      const px = envol.x0 + dx * e + nx * bosse;
      const py = envol.y0 + dy * e + ny * bosse;
      const mvx = px - etat.x;
      const mvy = py - etat.y;
      if (Math.hypot(mvx, mvy) > 0.25) {
        const dir = (Math.atan2(mvy, mvx) * 180) / Math.PI;
        cap += angDiff(dir, cap) * (1 - Math.exp(-dt / 90));
      }
      etat.x = px;
      etat.y = py;
      etat.a = cap + angDiff(c.a, cap) * lisse(0.7, 1, e);
      actif = true;
    }
  }
  if (mode !== 'vol') {
    const k = 1 - Math.exp(-dt / 70);
    etat.x += (c.x - etat.x) * k;
    etat.y += (c.y - etat.y) * k;
    etat.a += angDiff(c.a, etat.a) * k;
    const reste = Math.abs(c.x - etat.x) + Math.abs(c.y - etat.y) + Math.abs(angDiff(c.a, etat.a));
    actif = reste > 0.4;
    if (!actif) {
      etat.x = c.x;
      etat.y = c.y;
      etat.a = c.a;
    }
  }
  fusee.setAttribute('transform', 'translate(' + etat.x.toFixed(1) + ' ' + etat.y.toFixed(1) + ') rotate(' + etat.a.toFixed(1) + ')');
  fusee.classList.toggle('pose', mode === 'pose');
  if (mode === 'pose') {
    const demi = 90;
    const bx = clamp(etat.x, demi, Math.max(demi, liste.clientWidth - demi));
    bulle.style.transform = 'translate(' + bx.toFixed(1) + 'px,' + (etat.y - 44).toFixed(1) + 'px) translate(-50%,-100%)';
    bulle.classList.add('visible');
  } else {
    bulle.classList.remove('visible');
  }
  if (actif) {
    requestAnimationFrame(pasFusee);
  } else {
    enAnim = false;
    dernierT = 0;
  }
}

function planifierFusee() {
  if (!enAnim) {
    enAnim = true;
    requestAnimationFrame(pasFusee);
  }
}

function deplacerLumiere() {
  if (!longueur) {
    return;
  }
  const boite = liste.getBoundingClientRect();
  const ligneVue = window.innerHeight * 0.55;
  avancee = clamp((ligneVue - boite.top) / boite.height, 0, 1);
  const pos = chemin.getPointAtLength(avancee * longueur);
  liste.querySelectorAll('.projet').forEach(function (el, i) {
    el.classList.toggle('allume', !!centres[i] && pos.y >= centres[i].y - 20);
  });
  planifierFusee();
}

window.addEventListener('scroll', function () {
  const y = window.scrollY;
  if (Math.abs(y - dernierScroll) > 1) {
    versHaut = y < dernierScroll;
  }
  dernierScroll = y;
  entete.classList.toggle('defile', y > 30);
  majMenu();
  deplacerLumiere();
}, { passive: true });

window.addEventListener('resize', function () {
  tracerChemin();
  tracerLiens();
});

function indexSous(e) {
  const b = e.target.closest ? e.target.closest('.planete') : null;
  return b ? Number(b.dataset.index) : -1;
}

function changerSurvol(i) {
  if (i === survol) {
    return;
  }
  survol = i;
  if (verrou < 0) {
    lancerVol();
  }
}

liste.addEventListener('mouseover', function (e) {
  const i = indexSous(e);
  if (i >= 0) {
    changerSurvol(i);
  }
});

liste.addEventListener('mouseout', function (e) {
  if (indexSous(e) >= 0) {
    const vers = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('.planete') : null;
    if (!vers) {
      changerSurvol(-1);
    }
  }
});

liste.addEventListener('focusin', function (e) {
  const i = indexSous(e);
  if (i >= 0) {
    changerSurvol(i);
  }
});

liste.addEventListener('focusout', function () {
  changerSurvol(-1);
});

const fiche = document.getElementById('fiche');
const ficheContenu = document.getElementById('fiche-contenu');

function ouvrirFiche(i) {
  const p = projets[i];
  const t = function (o) { return o[langue] || o.fr; };
  ficheContenu.innerHTML =
    '<div class="fiche-grille' + (p.sansVisuel ? ' sans-visuel' : '') + '">' +
    '<div class="fiche-image"><div class="cadre-image" id="cadre-image"></div><div class="miniatures" id="miniatures"></div></div>' +
    '<div class="fiche-texte">' +
    '<span class="etiquette"></span><h3></h3>' +
    '<h4></h4><p class="f-desc"></p>' +
    '<h4></h4><p class="f-equipe"></p>' +
    '<div class="f-bilan"></div>' +
    '<h4></h4><div class="pastilles"></div>' +
    '<div class="f-lien"></div>' +
    '</div></div>';
  const q = function (s) { return ficheContenu.querySelector(s); };
  q('.etiquette').textContent = t(typesProjet[p.type]);
  if (p.statut) {
    const st = document.createElement('span');
    st.className = 'statut';
    st.textContent = t(p.statut);
    q('.etiquette').after(st);
  }
  q('h3').textContent = p.nom;
  const titres = ficheContenu.querySelectorAll('h4');
  titres[0].textContent = t(libellesFiche.projet);
  q('.f-desc').textContent = t(p.description);
  titres[1].textContent = t(libellesFiche.realisation);
  q('.f-equipe').textContent = t(p.equipe);
  if (p.bilan && t(p.bilan)) {
    q('.f-bilan').innerHTML = '<h4></h4><p></p>';
    q('.f-bilan h4').textContent = t(libellesFiche.bilan);
    q('.f-bilan p').textContent = t(p.bilan);
  }
  titres[titres.length - 1].textContent = t(libellesFiche.techs);
  p.techs.forEach(function (tech) {
    const sp = document.createElement('span');
    sp.textContent = tech;
    q('.pastilles').appendChild(sp);
  });
  const zoneLien = q('.f-lien');
  if (p.lien) {
    const a = document.createElement('a');
    a.className = 'bouton plein';
    a.href = p.lien;
    a.target = '_blank';
    a.rel = 'noopener';
    a.innerHTML = '<i class="fa-brands fa-github"></i> ';
    a.appendChild(document.createTextNode(t(libellesFiche.code)));
    zoneLien.appendChild(a);
  } else if (!p.sansLien) {
    const sp = document.createElement('span');
    sp.className = 'bouton inactif';
    sp.textContent = t(libellesFiche.bientot);
    zoneLien.appendChild(sp);
  }

  const cadre = q('#cadre-image');
  const minis = q('#miniatures');
  if (p.sansVisuel) {
    q('.fiche-image').remove();
    fiche.showModal();
    return;
  }
  function montrer(n) {
    const src = p.images[n];
    cadre.innerHTML = '';
    const img = document.createElement('img');
    img.alt = p.nom;
    img.src = src;
    img.addEventListener('error', function () {
      cadre.innerHTML = '<div class="sans-image"></div>';
      const bloc = cadre.querySelector('.sans-image');
      bloc.textContent = t(libellesFiche.image);
    });
    cadre.appendChild(img);
    minis.querySelectorAll('button').forEach(function (b, k) {
      b.classList.toggle('actif', k === n);
    });
  }
  if (p.images.length > 1) {
    p.images.forEach(function (src, n) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', p.nom + ' ' + (n + 1));
      const im = document.createElement('img');
      im.src = src;
      im.alt = '';
      b.appendChild(im);
      b.addEventListener('click', function () { montrer(n); });
      minis.appendChild(b);
    });
  }
  montrer(0);
  fiche.showModal();
}

liste.addEventListener('click', function (e) {
  const bouton = e.target.closest('.planete');
  if (!bouton) {
    return;
  }
  const i = Number(bouton.dataset.index);
  verrou = i;
  survol = i;
  lancerVol();
  const debut = performance.now();
  (function attendre() {
    const posee = mode === 'pose' && survolEffectif() === i;
    if (posee || performance.now() - debut > 1700) {
      setTimeout(function () {
        ouvrirFiche(i);
      }, 180);
    } else {
      setTimeout(attendre, 60);
    }
  })();
});

fiche.addEventListener('close', function () {
  verrou = -1;
  survol = -1;
  lancerVol();
});

document.getElementById('fermer').addEventListener('click', function () {
  fiche.close();
});

fiche.addEventListener('click', function (e) {
  if (e.target === fiche) {
    fiche.close();
  }
});

document.getElementById('formulaire').addEventListener('submit', function (e) {
  e.preventDefault();
  const form = e.currentTarget;
  const retour = document.getElementById('retour-form');
  const bouton = form.querySelector('button[type="submit"]');
  const msgs = {
    envoi: { fr: 'Envoi en cours…', en: 'Sending…', ja: '送信中…' },
    ok: { fr: 'Message envoyé, merci !', en: 'Message sent, thank you!', ja: '送信しました。ありがとうございます!' },
    ko: { fr: "L'envoi a échoué, réessaie plus tard.", en: 'Sending failed, please try again later.', ja: '送信に失敗しました。後でもう一度お試しください。' }
  };
  const dire = function (k, ok) {
    retour.textContent = msgs[k][langue] || msgs[k].fr;
    retour.className = 'retour-form ' + (ok ? 'ok' : 'ko');
  };
  dire('envoi', true);
  bouton.disabled = true;
  fetch('https://formsubmit.co/ajax/joanpessonpro@gmail.com', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      name: document.getElementById('f-nom').value,
      email: document.getElementById('f-email').value,
      message: document.getElementById('f-message').value,
      _subject: 'Nouveau message depuis ton portfolio',
      _template: 'table',
      _replyto: document.getElementById('f-email').value
    })
  })
    .then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok || String(d.success) !== 'true') {
          const err = new Error(d && d.message ? d.message : 'http');
          err.detail = true;
          throw err;
        }
        form.reset();
        dire('ok', true);
      });
    })
    .catch(function (err) {
      dire('ko', false);
      if (err && err.detail) {
        retour.textContent += ' (' + err.message + ')';
      } else {
        form.submit();
      }
    })
    .then(function () {
      bouton.disabled = false;
    });
});

const observateur = new IntersectionObserver(function (entrees) {
  entrees.forEach(function (entree) {
    if (entree.isIntersecting) {
      entree.target.classList.add('visible');
      observateur.unobserve(entree.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.apparait').forEach(function (el) {
  observateur.observe(el);
});

construireProjets();
appliquerLangue();
tracerChemin();
tracerLiens();
majMenu();
window.addEventListener('load', function () {
  tracerChemin();
  tracerLiens();
});
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(function () {
    tracerChemin();
    tracerLiens();
  });
}
scriptPret = true;
tenterFile();
