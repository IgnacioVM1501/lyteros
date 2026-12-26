// Pincel de acuarela sobre canvas: lavados con capas, borde húmedo, granulado de papel y línea de pluma irregular.
// No usa el DOM, así puede pintar en segundo plano (ver pintor-worker.js).
const PAPEL = '#fbf5e8', SEPIA = '#3b2a26';
function crearPincel(ctx, semilla = 7, fino = 1) {
  // fino: 1 = detalle completo, menos = miniaturas
  let s = semilla, warp = null, wid = 0; const N = n => Math.max(2, Math.round(n * fino)); const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, ri = (a, b) => a + rnd() * (b - a);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), rgba = (c, a) => `rgba(${c.map(v => Math.max(0, Math.min(255, Math.round(v)))).join()},${a})`;
  const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), osc = (c, t) => mezcla(c, [40, 24, 40], t), cla = (c, t) => mezcla(c, [255, 250, 238], t);
  const vecino = c => { const [r, g, b] = c, k = ri(-16, 16); return [r + k + ri(-6, 6), g + k * .4 + ri(-6, 6), b - k * .8 + ri(-6, 6)]; };
  const ruido = () => { const v = Array.from({ length: 64 }, () => rnd() * 2 - 1); return x => { x = ((x % 64) + 64) % 64; const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return v[i] * (1 - k) + v[(i + 1) % 64] * k; }; };
  const cache = new Map();
  // convierte un trazado (M L H V C Q Z, solo absolutos) en puntos parejos; un arreglo por subtrazado
  function recorre(d) {
    const t = d.match(/[MLHVCQZ]|-?\d*\.?\d+/gi), subs = []; let i = 0, c = '', x = 0, y = 0, p = null; const n = () => +t[i++];
    while (i < t.length) {
      if (/[a-z]/i.test(t[i])) c = t[i++]; if (c === 'Z' || c === 'z') { p.cerrado = true; p.push([p[0][0], p[0][1]]); [x, y] = p[0]; continue; }
      if (c === 'M') { x = n(); y = n(); p = [[x, y]]; subs.push(p); c = 'L'; continue; }
      if (c === 'L') { x = n(); y = n(); p.push([x, y]); } else if (c === 'H') { x = n(); p.push([x, y]); } else if (c === 'V') { y = n(); p.push([x, y]); }
      else { const q = c === 'Q', a = n(), b = n(), e = n(), f = n(), g = q ? e : n(), h = q ? f : n(), [u, v, o, w] = q ? [x + (a - x) * 2 / 3, y + (b - y) * 2 / 3, g + (a - g) * 2 / 3, h + (b - h) * 2 / 3] : [a, b, e, f], m = 14; for (let k = 1; k <= m; k++) { const z = k / m, r = 1 - z; p.push([r * r * r * x + 3 * r * r * z * u + 3 * r * z * z * o + z * z * z * g, r * r * r * y + 3 * r * r * z * v + 3 * r * z * z * w + z * z * z * h]); } x = g; y = h; }
    }
    return subs;
  }
  function puntos(d, paso = 3) {
    paso /= Math.min(1, fino * 1.4); const k = d + '|' + paso + '|' + wid; if (cache.has(k)) return cache.get(k);
    const r = recorre(d).map(q => { const o = [q[0]]; let falta = paso; for (let i = 1; i < q.length; i++) { let [ax, ay] = q[i - 1]; const [bx, by] = q[i]; let l = Math.hypot(bx - ax, by - ay); while (l >= falta) { const t = falta / l; ax += (bx - ax) * t; ay += (by - ay) * t; o.push([ax, ay]); l -= falta; falta = paso; } falta -= l; } o.push(q[q.length - 1]); const w = warp ? o.map(warp) : o; w.cerrado = q.cerrado; return w; });
    cache.set(k, r); return r;
  }
  // deforma todo lo que se pinte dentro de f (contextura y altura del cuerpo)
  const deforma = (w, id, f) => { const a = warp, b = wid; warp = w; wid = id; f(); warp = a; wid = b; };
  const siembra = n => { s = n; }, punto = p => (warp ? warp(p) : p), sinDeformar = f => deforma(null, 0, f);
  const elipse = (x, y, a, b) => `M${x - a} ${y} C${x - a} ${y - b * .552} ${x - a * .552} ${y - b} ${x} ${y - b} C${x + a * .552} ${y - b} ${x + a} ${y - b * .552} ${x + a} ${y} C${x + a} ${y + b * .552} ${x + a * .552} ${y + b} ${x} ${y + b} C${x - a * .552} ${y + b} ${x - a} ${y + b * .552} ${x - a} ${y}Z`;
  function tiembla(p, amp, f = .11) { const a = ruido(), b = ruido(); return p.map(([x, y], i) => { const t = p.cerrado ? Math.min(1, Math.min(i, p.length - 1 - i) / 4) : 1; return [x + a(i * f * 3) * amp * t, y + b(i * f * 3) * amp * t]; }); }
  const traza = p => { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
  const caja = p => { const X = p.map(q => q[0]), Y = p.map(q => q[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };

  // lavado de color. o: {op, capas, amp, sombra:[x0,y0,x1,y1,fuerza], borde, vela:true si es una veladura sin reservar papel}
  function lavado(d, color, o = {}) {
    const c = hex(color), { op = 1, amp = 1.7, borde = 1, manchas = 1 } = o, capas = N(o.capas || 9), pa = 1 - (1 - (o.vela ? .13 : .135) * op) ** ((o.capas || 9) / capas);
    for (const p of puntos(d)) {
      const [x0, y0, x1, y1] = caja(p), w = x1 - x0, h = y1 - y0, area = Math.sqrt(w * h) || 1; ctx.save(); ctx.lineJoin = 'round';
      if (!o.vela) { traza(tiembla(p, .5)); ctx.fillStyle = PAPEL; ctx.fill(); } else ctx.globalCompositeOperation = 'multiply';
      for (let i = 0; i < capas; i++) { traza(tiembla(p, amp * ri(.3, 1.25))); ctx.fillStyle = rgba(vecino(c), pa); ctx.fill(); }
      traza(tiembla(p, .6)); ctx.clip();
      // pigmento que se junta y flores de agua
      for (let i = 0; i < 7 * manchas * (fino < 1 ? .6 : 1); i++) { const x = ri(x0, x1), y = ri(y0, y1), r = area * ri(.2, .55), g = ctx.createRadialGradient(x, y, 0, x, y, r), osc_ = i % 3; ctx.globalCompositeOperation = osc_ ? 'multiply' : 'source-over'; const k = osc_ ? vecino(cla(c, .12)) : cla(c, .85); g.addColorStop(0, rgba(k, (osc_ ? .26 : .5) * op)); g.addColorStop(.7, rgba(k, (osc_ ? .2 : .2) * op)); if (!osc_) g.addColorStop(.86, rgba(osc(c, .12), .16 * op)); g.addColorStop(1, rgba(k, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
      // luz: se deja respirar el papel arriba a la izquierda
      if (!o.vela && o.luz !== 0) { const x = x0 + w * .3, y = y0 + h * .24, r = Math.max(w, h) * .62, g = ctx.createRadialGradient(x, y, 0, x, y, r), q = cla(c, .9); g.addColorStop(0, rgba(q, .42 * (o.luz ?? 1))); g.addColorStop(.55, rgba(q, .16 * (o.luz ?? 1))); g.addColorStop(1, rgba(q, 0)); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = g; ctx.fillRect(x0 - 2, y0 - 2, w + 4, h + 4); }
      ctx.globalCompositeOperation = 'multiply';
      if (o.s) o.sombra = [x0 + w * .3, y0 + h * .1, x1 + w * .05, y0 + h * .75, o.s];
      if (o.sombra) { const [a, b, e, f, k = .5] = o.sombra, g = ctx.createLinearGradient(a, b, e, f), q = osc(mezcla(c, [92, 80, 130], .35), .12); g.addColorStop(0, rgba(q, 0)); g.addColorStop(.45, rgba(q, k * .35)); g.addColorStop(1, rgba(q, k)); ctx.fillStyle = g; ctx.fillRect(x0 - 4, y0 - 4, w + 8, h + 8); }
      // borde húmedo: el pigmento se acumula en la orilla
      if (borde) { const q = osc(c, .22); [[9, .05], [6, .07], [3.4, .1], [1.5, .2]].forEach(([l, a]) => { const e = Math.min(1, area / 46); ctx.lineWidth = l * e * 2; ctx.strokeStyle = rgba(q, a * borde * op); traza(tiembla(p, .7)); ctx.closePath(); ctx.stroke(); }); }
      ctx.restore();
    }
  }
  // sombra o tono sobre algo ya pintado, recortado a una forma
  function vela(d, color, op = .5) { lavado(d, color, { vela: true, op, capas: 6, amp: 2.4, borde: .55, manchas: .5 }); }
  // mancha suave, sin borde: rubor, sombras de la piel
  function mancha(x, y, a, b, color, op = .4) { const c = hex(color); if (warp) [x, y] = warp([x, y]); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.translate(x, y); ctx.scale(1, b / a); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, a); g.addColorStop(0, rgba(c, op)); g.addColorStop(.5, rgba(c, op * .55)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.fillRect(-a, -a, 2 * a, 2 * a); ctx.restore(); }
  const gira = (ang, x, y, f, dx = 0, dy = 0) => { ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(ang * Math.PI / 180); ctx.translate(-x, -y); f(); ctx.restore(); };
  const dentro = (d, f) => { ctx.save(); ctx.beginPath(); for (const p of puntos(d)) p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.clip(); f(); ctx.restore(); };
  // trazo de ancho variable como una sola mancha, para que la tinta no se acumule en las uniones
  function cinta(p, an, color) { if (p.length < 2) return; const A = [], B = []; p.forEach(([x, y], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = an[i] / 2; A.push([x - dy / l * w, y + dx / l * w]); B.push([x + dy / l * w, y - dx / l * w]); }); traza(A.concat(B.reverse())); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); }
  // línea de pluma: grosor y presión cambian, a veces se levanta
  function pluma(d, w = 1.4, o = {}) {
    if (fino < 1) w *= 1.35;
    const c = hex(o.color || SEPIA), { op = .82, corta = .5 } = o;
    for (const p of puntos(d, 2.2)) { const t = tiembla(p, .45), n = ruido(), m = ruido(), L = t.length; ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'multiply';
      let run = [], an = [], pres = 0; const suelta = () => { if (run.length > 1) cinta(run, an, rgba(c, op * (.7 + .3 * pres / run.length))); run = []; an = []; pres = 0; };
      for (let i = 0; i < L; i++) { const q = n(i * .07), fin = p.cerrado ? 1 : Math.min(1, (Math.min(i, L - 1 - i) + .4) / Math.min(10, L * .3)); if (corta && m(i * .05 + 9) > 1 - corta * .42) { suelta(); continue; } run.push(t[i]); an.push(Math.max(.3, w * (.66 + .5 * q) * (.25 + .75 * fin))); pres += q; } suelta();
      ctx.restore(); }
  }
  // pelo, pelaje o barba: trazos entre dos curvas guía [x0,y0,x1,y1,x2,y2,x3,y3]
  function mechones(A, B, n, color, o = {}) {
    const { w = 1.5, op = .5, caos = 3, luz = .25 } = o, c = hex(color); n = N(n); const g2 = fino < 1 ? 1.5 : 1;
    if (warp) { const q = v => [0, 2, 4, 6].flatMap(i => warp([v[i], v[i + 1]])); A = q(A); B = q(B); }
    for (let i = 0; i < n; i++) { const t = (i + rnd()) / n, g = A.map((v, k) => v + (B[k] - v) * t + ri(-caos, caos) * (k < 2 ? .4 : 1)), claro = rnd() < luz, q = claro ? cla(c, ri(.25, .5)) : osc(c, ri(.15, .55)); ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = claro ? 'source-over' : 'multiply';
      const M = 12, P = [], W = [], ini = o.desde ?? 0, fin = 1 - rnd() * (o.corto ?? .25);
      for (let j = 0; j <= M; j++) { const u = ini + (fin - ini) * j / M, v = 1 - u; P.push([0, 1].map(e => v * v * v * g[e] + 3 * v * v * u * g[2 + e] + 3 * v * u * u * g[4 + e] + u * u * u * g[6 + e])); W.push(Math.max(.2, w * g2 * Math.sin(Math.PI * (.08 + .88 * j / M)) * (claro ? 1.3 : 1.1))); }
      cinta(P, W, rgba(q, op * (claro ? .85 : 1))); ctx.restore(); }
  }
  // pelitos sueltos siguiendo un borde, hacia afuera
  function pelusa(d, color, largo = 7, o = {}) { const c = hex(color); for (const p of puntos(d, o.cada || 3.2)) { ctx.save(); ctx.lineCap = 'round'; for (let i = 1; i < p.length - 1; i++) { const [x, y] = p[i], tx = p[i + 1][0] - p[i - 1][0], ty = p[i + 1][1] - p[i - 1][1], l = Math.hypot(tx, ty) || 1, nx = ty / l, ny = -tx / l, k = largo * ri(.25, .85), a = ri(.5, 1.4) * (o.giro ?? 1); ctx.beginPath(); ctx.moveTo(x - nx * 3, y - ny * 3); ctx.quadraticCurveTo(x + nx * k * .4, y + ny * k * .4, x + nx * k + tx / l * k * a, y + ny * k + ty / l * k * a); ctx.lineWidth = ri(.5, 1.2); ctx.strokeStyle = rgba(rnd() < .3 ? cla(c, .3) : osc(c, ri(0, .35)), .55); ctx.stroke(); } ctx.restore(); } }
  function salpica(x, y, r, color, n = 10) { const c = hex(color); ctx.save(); ctx.globalCompositeOperation = 'multiply'; for (let i = 0; i < n; i++) { const a = ri(0, 6.28), q = r * Math.sqrt(rnd()), k = ri(.6, 3.2); ctx.beginPath(); ctx.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, k, 0, 7); ctx.fillStyle = rgba(vecino(c), ri(.15, .5)); ctx.fill(); } ctx.restore(); }
  // granulado del papel, solo donde ya hay pintura
  let grano = crearPincel.grano; function papel(x0, y0, W, H, fuerza = 1) {
    if (!grano) { grano = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(256, 256) : Object.assign(document.createElement('canvas'), { width: 256, height: 256 }); const g = grano.getContext('2d'), im = g.createImageData(256, 256), b = new Float32Array(65536); for (let i = 0; i < 65536; i++) b[i] = rnd(); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { let v = 0; for (const [dx, dy, k] of [[0, 0, .4], [1, 0, .2], [0, 1, .2], [1, 1, .1], [2, 1, .1]]) v += b[((y + dy) & 255) * 256 + ((x + dx) & 255)] * k; const i = (y * 256 + x) * 4, k = (v - .5) * 2; im.data[i] = im.data[i + 1] = k > 0 ? 255 : 60; im.data[i + 2] = k > 0 ? 245 : 70; im.data[i + 3] = Math.min(255, k * k * 150); } g.putImageData(im, 0, 0); crearPincel.grano = grano; }
    ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.globalAlpha = .6 * fuerza; ctx.scale(.34, .34); ctx.fillStyle = ctx.createPattern(grano, 'repeat'); ctx.fillRect(x0 * 3, y0 * 3, W * 3, H * 3); ctx.restore();
  }
  // forma completa: lavado, sombra y contorno
  const pinta = (d, c, s = .45, w = 1.3, o = {}) => { lavado(d, c, { s, ...o }); if (w) pluma(o.linea || d.replace(/Z/g, ''), w, { op: .75, ...o.pluma }); };
  return { ctx, fino, deforma, siembra, punto, sinDeformar, pinta, lavado, vela, mancha, gira, dentro, pluma, mechones, pelusa, salpica, papel, elipse, rnd, ri, hex, rgba, osc, cla, tono: (h, t) => '#' + (t < 0 ? osc(hex(h), -t) : cla(hex(h), t)).map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('') };
}
