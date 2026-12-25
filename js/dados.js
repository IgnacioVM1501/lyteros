// Dados 3D en canvas. Cada poliedro se arma a partir de las normales de sus caras.
const Dados = (() => {
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const esc = (a, k) => a.map(v => v * k), suma = (a, b) => a.map((v, i) => v + b[i]), norm = a => esc(a, 1 / Math.hypot(...a));
  const signos = (...v) => v.reduce((l, x) => l.flatMap(p => (x ? [x, -x] : [0]).map(y => [...p, y])), [[]]);
  const giros = l => l.flatMap(([a, b, c]) => [[a, b, c], [b, c, a], [c, a, b]]);
  const f = (1 + Math.sqrt(5)) / 2;
  const NORMALES = {
    4: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
    6: giros([[1, 0, 0], [-1, 0, 0]]),
    8: signos(1, 1, 1),
    10: Array.from({ length: 10 }, (_, i) => [Math.cos(i * Math.PI / 5), Math.sin(i * Math.PI / 5), i % 2 ? .72 : -.72]),
    12: giros(signos(0, 1, f)),
    20: [...signos(1, 1, 1), ...giros(signos(0, 1 / f, f))],
  };
  const cache = {};
  function solido(n) {
    if (cache[n]) return cache[n];
    const N = NORMALES[n].map(norm), caras = N.map(() => []);
    let max = 0;
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) for (let k = j + 1; k < N.length; k++) {
      const jk = cruz(N[j], N[k]), det = dot(N[i], jk);
      if (Math.abs(det) < 1e-6) continue;
      const v = esc(suma(suma(jk, cruz(N[k], N[i])), cruz(N[i], N[j])), 1 / det);
      if (N.some(m => dot(m, v) > 1 + 1e-6)) continue;
      max = Math.max(max, Math.hypot(...v));
      for (const q of [i, j, k]) if (!caras[q].some(w => Math.hypot(w[0] - v[0], w[1] - v[1], w[2] - v[2]) < 1e-5)) caras[q].push(v);
    }
    return cache[n] = N.map((m, i) => {
      const c = esc(caras[i].reduce(suma, [0, 0, 0]), 1 / caras[i].length);
      const lejos = caras[i].reduce((a, b) => Math.hypot(...suma(b, esc(c, -1))) > Math.hypot(...suma(a, esc(c, -1))) + 1e-6 ? b : a);
      const u = norm(suma(lejos, esc(c, -1))), r = cruz(u, m);
      const pts = caras[i].map(v => [v, Math.atan2(dot(suma(v, esc(c, -1)), r), dot(suma(v, esc(c, -1)), u))]).sort((a, b) => a[1] - b[1]).map(p => esc(p[0], 1 / max));
      return { m, u, r, c: esc(c, 1 / max), pts };
    });
  }
  const rotar = (eje, t) => { const [x, y, z] = eje, c = Math.cos(t), s = Math.sin(t), k = 1 - c; return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]]; };
  const ap = (M, v) => M.map(fila => dot(fila, v));
  const TAM = { 4: .30, 6: .36, 8: .40, 10: .38, 12: .44, 20: .42 };

  function pintar(x, n, M, cx, cy, R, col, tinta) {
    for (const [i, c] of solido(n).entries()) {
      const m = ap(M, c.m); if (m[2] <= .02) continue;
      const luz = Math.max(0, dot(m, [-.42, .62, .66]));
      x.beginPath(); for (const p of c.pts) { const q = ap(M, p); x.lineTo(cx + q[0] * R, cy - q[1] * R); } x.closePath();
      x.fillStyle = tono(col, luz > .55 ? (luz - .55) * .75 : (luz - .55) * .8); x.fill();
      x.lineWidth = R * .045; x.lineJoin = 'round'; x.strokeStyle = tinta; x.stroke();
      const o = ap(M, c.c), r = ap(M, c.r), u = ap(M, c.u);
      x.save(); x.transform(r[0], -r[1], -u[0], u[1], cx + o[0] * R, cy - o[1] * R);
      x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `800 ${R * TAM[n]}px "Alegreya Sans", sans-serif`;
      x.fillText(String(i + 1) + (n > 8 && (i + 1 === 6 || i + 1 === 9) ? '.' : ''), 0, R * .02); x.restore();
    }
  }

  let vez = 0;
  // lista: [{c: caras, v: valor, no: true si se descarta}]
  function tirar(lienzo, lista, col, tinta) {
    const id = ++vez, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const an = lienzo.clientWidth, al = lienzo.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), x = lienzo.getContext('2d');
    lienzo.width = an * dpr; lienzo.height = al * dpr;
    const L = lista.length, cols = L < 4 ? L : Math.ceil(L / 2), filas = Math.ceil(L / cols), R = Math.min(78, an / cols / 2.5, al / filas / 3.2);
    const d = lista.map((q, i) => {
      const c = solido(q.c)[q.v - 1], fila = Math.floor(i / cols), enFila = Math.min(cols, L - fila * cols);
      return { ...q, F: [c.r, c.u, c.m], eje: norm([Math.random() - .5, Math.random() - .5, (Math.random() - .5) * .5]), vuelta: 11 + Math.random() * 6, x: an / 2 + (i % cols - (enFila - 1) / 2) * R * 2.45, y: al * .4 + (fila - (filas - 1) / 2) * R * 2.4, dx: (Math.random() < .5 ? -1 : 1) * an * (.4 + Math.random() * .3), t0: i * 55 };
    });
    const dur = quieto ? 1 : 950, ini = performance.now();
    return new Promise(ok => {
      const paso = t => {
        if (id !== vez) return ok(false);
        x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, an, al);
        let fin = true;
        for (const q of d) {
          const k = quieto ? 1 : Math.max(0, Math.min(1, (t - ini - q.t0) / dur)), e = 1 - (1 - k) ** 3; if (k < 1) fin = false;
          const A = rotar(q.eje, q.vuelta * (1 - e)), M = A.map(fila => [0, 1, 2].map(j => fila[0] * q.F[0][j] + fila[1] * q.F[1][j] + fila[2] * q.F[2][j]));
          const salto = Math.abs(Math.cos(k * Math.PI * 2.5)) * (1 - k) ** 1.4 * al * .42, px = q.x + q.dx * (1 - e), py = q.y - salto;
          x.globalAlpha = .28 * (1 - Math.min(.7, salto / al)); x.fillStyle = '#150a18'; x.beginPath(); x.ellipse(px, q.y + R * 1.12, R * .8, R * .17, 0, 0, 7); x.fill();
          x.globalAlpha = q.no && k === 1 ? .4 : 1; pintar(x, q.c, M, px, py, R, col, tinta); x.globalAlpha = 1;
        }
        fin ? ok(true) : requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    });
  }
  function limpiar(l) { vez++; l.getContext('2d').clearRect(0, 0, l.width, l.height); }
  return { tirar, limpiar, solido };
})();
