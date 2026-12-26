// Arma un personaje en capas de acuarela. Funciona en la página y en segundo plano (pintor-worker.js).
const LIENZO = { x: -20, y: -112, w: 440, h: 764 }; // zona de dibujo, en unidades del personaje
const CAPAS = {
  alas: [-20, 40, 440, 340], cola: [200, 200, 240, 400], capa: [30, 160, 340, 480], pelo: [100, -30, 200, 360],
  cuerpo: [-20, -20, 440, 700], cabeza: [80, -90, 240, 382], normal: [140, 60, 120, 140], cerrado: [140, 60, 120, 140], feliz: [140, 60, 120, 140], golpe: [140, 60, 120, 140], ko: [140, 60, 120, 140], tocado: [76, -90, 248, 390],
};
const ANCHOS = { delgado: [[150, 1], [195, .92], [285, .86], [345, .9], [460, .92], [640, .96]], fornido: [[150, 1], [195, 1.17], [285, 1.06], [345, 1.05], [460, 1.06], [640, 1.04]], ancho: [[150, 1.02], [195, 1.17], [285, 1.34], [345, 1.28], [460, 1.16], [640, 1.08]] }, ALTOS = { bajo: .84, medio: 1, alto: 1.1 };

// prepara todo lo que se repite para un aspecto; plan.capa(ctx, nombre, fino) pinta una capa
function planDe(asp, arma) {
  const a = { ...asp, piel: mezclaHex(asp.piel, '#fff3e2', .26) }, animal = !!CABEZAS[a.raza], mk = animal && a.rasgo === 'marcado', R = RASGOS[a.raza] || {}, F = mk ? CABEZAS[a.raza] : {}, capu = a.cabeza === 'capucha';
  if (!ARMAS_A[arma]) arma = null;
  const cara = mk ? F.base || a.pelaje : a.piel, piel = mk ? mezclaHex(a.pelaje, '#3b2a26', .1) : a.piel, pelo = peloBajo(a);
  const h = { cara, mk, ex: F.ex || 16.5, ey: F.ey || 108, ee: F.ee, iris: F.iris, pupila: F.pupila, blanco: F.blanco, by: F.by || 138, ny: F.ny, bw: F.bw, lado: mk ? 244 : 233, colmillos: R.colmillos };
  const f = ALTOS[a.alto] || 1, an = ANCHOS[a.cuerpo], escX = y => { if (!an || y <= an[0][0]) return 1; for (let i = 1; i < an.length; i++) if (y <= an[i][0]) { const t = (y - an[i - 1][0]) / (an[i][0] - an[i - 1][0]), s = t * t * (3 - 2 * t); return an[i - 1][1] + (an[i][1] - an[i - 1][1]) * s; } return an[an.length - 1][1]; };
  const estira = y => (y > 344 ? 344 + (y - 344) * f : y), warp = ([x, y]) => [200 + (x - 200) * escX(y), estira(y)], dy = 630 - estira(630), id = a.cuerpo + a.alto;
  const giro = { heroico: 3, guardia: -3, saludo: 4 }[a.pose] ?? -2, sinCuernos = a.cabeza === 'copa' || a.cabeza === 'casco' || capu;
  const cabeza = (k, g) => k.gira(giro, 200, 172, () => { k.ctx.translate(200, 172); k.ctx.scale(1.1, 1.1); k.ctx.translate(-200, -172); g(); }), cuerpo = (k, g) => k.deforma(warp, id, g), P = PEINADOS[pelo] || PEINADOS.corto, T = TOCADOS[a.cabeza];
  const pinta = {
    alas: k => a.alas !== false && R.alas && (k.siembra(11), cuerpo(k, () => R.alas(k, animal ? a.pelaje : a.piel)), 1),
    cola: k => R.cola && (k.siembra(12), cuerpo(k, () => R.cola(k, animal ? a.pelaje : a.piel, a.peloC)), 1),
    capa: k => a.capa !== 'nada' && (k.siembra(13), cuerpo(k, () => capaAtras(k, a)), 1),
    pelo: k => (P.a || T?.a) && (k.siembra(14), cabeza(k, () => { if (P.a && !capu) P.a(k, a.peloC); T?.a?.(k, a.cabezaC); }), 1),
    cuerpo: k => (cuerpo(k, () => { pintaCuerpo(k, a, arma, piel, f); if (a.raza === 'polilla') cueloPolilla(k, a.pelaje); }), 1),
    cabeza: k => (cabeza(k, () => {
      k.siembra(21); if (!capu) { R.lat?.(k, a.pelaje); if (R.oreja) { orejas(k, R.oreja, a.piel, null); dos(R.oreja, (d, der) => k.dentro(d, () => k.mancha(der ? 246 : 154, 104, 20, 16, mezclaHex(a.piel, '#c8402f', .6), .4))); if (R.aro) dos(k.elipse(238, 124, 3.6, 4.2), d => k.pluma(d, 1.8, { color: '#b08430', corta: 0, op: 1 })); } else if (!animal) orejaHumana(k, a.piel); }
      k.siembra(22);
      if (mk) {
        const d = entera(F.media), p = a.pelaje; if (!capu && pelo === 'calvo') R.alto?.(k, p);
        k.lavado(d, cara, { amp: 1.8, sombra: [190, 80, 260, 160, .5] }); k.dentro(d, () => { F.pinta(k, p); k.mancha(236, 130, 22, 44, k.tono(cara, -.4), .35); k.mancha(200, F.media[F.media.length - 1] + 4, 34, 12, k.tono(cara, -.4), .35); if (a.barba === 'sombra') k.mancha(200, h.by, 34, 18, a.peloC, .4); });
        if (F.pelusa) dos(F.pelusa, (e, der) => k.pelusa(e, cara, 6, { giro: der ? 1 : 1 })); marcasCara(k, a, h); cejas(k, a, h); k.pluma(d.replace(/Z/, ''), 1.1, { op: .5, corta: .8 }); F.nariz(k); if (a.barba !== 'nada' && a.barba !== 'sombra') barbaDe(k, a, h);
        if (a.extra === 'pecas') for (const l of [-1, 1]) for (const [x, y] of [[8, 10], [12, 13], [15, 9]]) k.lavado(k.elipse(200 + l * (h.ex + x - 6), h.ey + y + 6, 1.2, 1.1), k.tono(p, -.6), { vela: true, op: 1.2, amp: .2, borde: 0, manchas: 0 });
      } else {
        if (animal) { h.marca = () => { const p = a.pelaje; k.mancha(172, 78, 22, 26, p, .5); k.mancha(228, 78, 22, 26, p, .5); pelitos(k, [234, 104, 230, 116, 226, 126, 218, 138], [232, 92, 222, 112, 217, 126, 210, 144], p, 10, { op: .35, w: 1 }); if (a.raza === 'tejon') dos('M212 62 C226 72 230 92 226 112 C222 120 214 118 212 108 C210 92 208 76 212 62Z', d => k.vela(d, '#4a4048', .45)); if (a.raza === 'vaca') k.vela('M206 58 C232 62 238 90 230 116 C218 122 208 108 206 92Z', k.tono(p, -.4), .5); if (a.raza === 'ciervo') for (const [x, y] of [[176, 119], [181, 123], [174, 125], [224, 119], [219, 123], [226, 125]]) k.lavado(k.elipse(x, y, 1.5, 1.4), '#fffaf0', { amp: .2, capas: 4, borde: .2 }); };
          if (!['capibara', 'caballo', 'cabra', 'polilla'].includes(a.raza)) h.nariz = () => { k.siembra(9); const c = { topo: '#de8d8f', gato: '#c9746c', conejo: '#d58b86', rata: '#d58b86', vaca: '#d9988f', murcielago: '#8d5a5c' }[a.raza] || '#4a3535'; k.pinta('M193.500 122 C197 119.500 203 119.500 206.500 122 C206 126.500 202.500 129 200 129.300 C197.500 129 194 126.500 193.500 122Z', c, .4, 1, { amp: .3 }); if (!['vaca', 'ciervo'].includes(a.raza)) bigotes(k, 130); }; }
        caraHumana(k, a, h); marcasCara(k, a, h); cejas(k, a, h); if (a.barba !== 'nada' && a.barba !== 'sombra') barbaDe(k, a, h); if (a.raza === 'sucubo') dos('M228 118 L223 121 M229 124 L224 127', d => k.pluma(d, 1, { op: .4 }));
      }
    }), 1),
    tocado: k => (cabeza(k, () => {
      if (!capu && !(mk && pelo === 'calvo')) { k.siembra(30); R.alto?.(k, a.pelaje); } k.siembra(31); const z = mk ? 1.06 : 1; k.ctx.save(); k.ctx.translate(200, 60); k.ctx.scale(z, 1); k.ctx.translate(-200, -60); P.d(k, a.peloC); k.ctx.restore(); k.siembra(32); if (!sinCuernos) R.cuernos?.(k);
      k.siembra(33); lentes(k, a, h); if (T) { if (mk && !['flores', 'goggles'].includes(a.cabeza)) { k.ctx.save(); k.ctx.translate(200, 80); k.ctx.scale(1.07, 1.04); k.ctx.translate(-200, -80); } else k.ctx.save(); k.siembra(34); T.d(k, a.cabezaC); k.ctx.restore(); }
    }), 1),
  };
  for (const e of ['normal', 'cerrado', 'feliz', 'golpe', 'ko']) pinta[e] = k => (k.siembra(41), cabeza(k, () => expresion(k, a, h, e)), 1);
  // pinta la capa en un contexto ya ubicado en unidades del personaje; devuelve si había algo
  const capa = (ctx, n, fino = 1, grano = 1) => { ctx.save(); ctx.translate(0, dy); const k = crearPincel(ctx, 7, fino), hay = pinta[n](k); if (hay && grano) { const [x, y, w, hh] = CAPAS[n]; k.papel(x, y, w, hh); } ctx.restore(); return !!hay; };
  const caja = n => { const [x, y, w, hh] = CAPAS[n]; return [x, y + dy, w, hh]; };
  // todo en un solo dibujo, para miniaturas
  const plano = (ctx, fino = 1, sin = []) => { for (const n of ORDEN) if (!sin.includes(n)) capa(ctx, n, fino, 0); if (fino >= .8) crearPincel(ctx).papel(LIENZO.x, LIENZO.y, LIENZO.w, LIENZO.h); };
  return { capa, caja, plano, dy };
}
const ORDEN = ['alas', 'cola', 'capa', 'pelo', 'cuerpo', 'cabeza', 'normal', 'tocado'];

// ---------- trabajos ----------
// t: { asp, arma, tipo: 'capas' | un recorte de CORTES }. Va entregando dibujos con dar(nombre, lienzo, [x, y, w, h])
const CORTES = { cara: { z: [92, -10, 216, 216], e: 1 }, raza: { z: [94, -36, 212, 212], e: 1, sin: ['alas'] }, gorro: { z: [84, -34, 232, 232], e: .95 }, prenda: { z: [96, 162, 208, 400], e: .62, sin: ['alas', 'cola', 'pelo', 'cabeza', 'normal', 'tocado'] } };
const ESCALA = 1.6, PRIMERO = ['alas', 'cola', 'capa', 'pelo', 'cuerpo', 'cabeza', 'normal', 'tocado'], DESPUES = ['cerrado', 'feliz', 'golpe', 'ko'];
const lienzoNuevo = (w, h) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
async function hazTrabajo(t, dar, pausa) {
  const p = planDe(t.asp, t.arma), abre = ([x, y, w, h], e) => { const c = lienzoNuevo(Math.ceil(w * e), Math.ceil(h * e)), g = c.getContext('2d'); g.scale(e, e); g.translate(-x, -y); return [c, g]; };
  if (t.tipo !== 'capas') { const q = CORTES[t.tipo], [c, g] = abre(q.z, q.e * 1.15); p.plano(g, .5, q.sin); await dar('plano', c, q.z); return; }
  for (const l of [PRIMERO, DESPUES]) { for (const n of l) { const z = p.caja(n), [c, g] = abre(z, ESCALA); if (p.capa(g, n)) await dar(n, c, z); if (pausa) await pausa(); } await dar(l === PRIMERO ? 'listo' : 'fin'); }
}
