// Personaje 2D: se arma por capas en SVG. avatar(aspecto, arma) devuelve el dibujo.
// Coordenadas: centro x=150, pies y=396. Las piezas de un lado se espejan para el otro.

const TINTA = '#2a1830';

const PIELES = ['#f7d7bd', '#eab995', '#d49a6d', '#b07647', '#8a5532', '#5d3724', '#e9e1ea', '#b9a7c9', '#d9685f', '#7f9ed1', '#7dbb8c', '#e0a93f'];
const PELAJES = ['#b9854f', '#8a5a3c', '#e07b32', '#f2ead9', '#5a4a4f', '#a3a0a8', '#d8b888', '#3a2f3a'];
const PELOS = ['#2d2230', '#5b3423', '#8d4f2a', '#c98a3c', '#efd07a', '#c4452f', '#f1ece6', '#8d8f9c', '#2f8f91', '#c25a8e', '#5a4bb0', '#4d8a45'];
const IRIS = ['#5a3a22', '#2f7d5b', '#3277b8', '#8a8f9c', '#d99a1f', '#c4303a', '#7b45c0', '#26b3ad'];
const TELAS = ['#f3ebdf', '#33303f', '#7c2f33', '#c94f3a', '#e2a53b', '#5c7f3e', '#23625f', '#3a6fa8', '#44406f', '#8b4f8f', '#d9839b', '#8a5b3a'];

const OPC = {
  cuerpo: [['delgado', 'Delgado'], ['medio', 'Medio'], ['fornido', 'Fornido'], ['ancho', 'Ancho']],
  alto: [['bajo', 'Bajo'], ['medio', 'Medio'], ['alto', 'Alto']],
  pose: [['relajado', 'Relajado'], ['heroico', 'Heroico'], ['guardia', 'En guardia'], ['saludo', 'Saludo']],
  rasgo: [['sutil', 'Más humano'], ['marcado', 'Más animal']],
  ojos: [['redondos', 'Redondos'], ['almendra', 'Almendra'], ['afilados', 'Afilados'], ['cansados', 'Cansados'], ['cerrados', 'Cerrados']],
  cejas: [['suaves', 'Suaves'], ['rectas', 'Rectas'], ['serias', 'Serias'], ['gruesas', 'Gruesas'], ['nada', 'Sin cejas']],
  boca: [['sonrisa', 'Sonrisa'], ['media', 'Media sonrisa'], ['seria', 'Seria'], ['abierta', 'Abierta'], ['colmillo', 'Colmillo']],
  barba: [['nada', 'Sin barba'], ['sombra', 'Sombra'], ['bigote', 'Bigote'], ['perilla', 'Perilla'], ['llena', 'Llena'], ['larga', 'Larga']],
  extra: [['nada', 'Nada'], ['pecas', 'Pecas'], ['cicatriz', 'Cicatriz'], ['parche', 'Parche'], ['anteojos', 'Anteojos'], ['monoculo', 'Monóculo'], ['pintura', 'Pintura']],
  pelo: [['corto', 'Corto'], ['puntas', 'Puntas'], ['flequillo', 'Flequillo'], ['largo', 'Largo'], ['melena', 'Melena'], ['rizos', 'Rizos'], ['afro', 'Afro'], ['trenzas', 'Trenzas'], ['coleta', 'Coleta'], ['mono', 'Moño'], ['cresta', 'Cresta'], ['rapado', 'Rapado'], ['calvo', 'Calvo']],
  ropa: [['camisa', 'Camisa'], ['gabardina', 'Gabardina'], ['uniforme', 'Uniforme'], ['tunica', 'Túnica'], ['vestido', 'Vestido'], ['delantal', 'Delantal'], ['pieles', 'Pieles'], ['poncho', 'Poncho'], ['malla', 'Malla'], ['coraza', 'Coraza']],
  cabeza: [['nada', 'Nada'], ['goggles', 'Goggles'], ['copa', 'Sombrero de copa'], ['ala', 'Ala ancha'], ['boina', 'Boina'], ['capucha', 'Capucha'], ['flores', 'Flores de viter'], ['casco', 'Casco'], ['corona', 'Corona']],
  capa: [['nada', 'Sin capa'], ['corta', 'Corta'], ['larga', 'Larga']],
};

const FIGURAS = [['daga', 'Daga'], ['espada', 'Espada'], ['hacha', 'Hacha'], ['maza', 'Maza'], ['lanza', 'Lanza'], ['baston', 'Bastón'], ['stalamina', 'Hoja de Stalamina'], ['arco', 'Arco'], ['ballesta', 'Ballesta'], ['revolver', 'Revólver'], ['rifle', 'Rifle'], ['escopeta', 'Escopeta']];

const ASPECTO_BASE = { raza: 'humano', rasgo: 'sutil', pelaje: '#b9854f', alas: true, cuerpo: 'medio', alto: 'medio', pose: 'relajado', piel: '#eab995', ojos: 'redondos', ojosC: '#5a3a22', cejas: 'suaves', boca: 'sonrisa', barba: 'nada', extra: 'nada', pelo: 'corto', peloC: '#5b3423', ropa: 'camisa', ropaA: '#f3ebdf', ropaB: '#8a5b3a', pant: '#33303f', botas: '#8a5b3a', cabeza: 'nada', cabezaC: '#33303f', capa: 'nada', capaC: '#7c2f33', escena: 'megapoli' };

const esAnimal = r => !['humano', 'sucubo', 'elfo', 'nosferatu', 'pixie'].includes(r);

function tono(h, f) {
  const n = parseInt(h.slice(1), 16), m = f < 0 ? 0 : 255, t = Math.abs(f);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (m - v) * t).toString(16).padStart(2, '0')).join('');
}
let _uid = 0;
const espejo = s => `<g transform="translate(300 0) scale(-1 1)">${s}</g>`;
const ambos = s => s + espejo(s);
const P = (d, f, w = 4) => `<path d="${d}" fill="${f}" stroke="${TINTA}" stroke-width="${w}"/>`;
const L = (d, c = TINTA, w = 3.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const F = (d, f, o = 1) => `<path d="${d}" fill="${f}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const E = (x, y, rx, ry, f, w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${w ? ` stroke="${TINTA}" stroke-width="${w}"` : ''}/>`;
const miembro = (d, w, f) => L(d, TINTA, w + 8) + L(d, f, w);

// ---------- armas: empuñadura en (0,0), apuntan hacia arriba ----------
const MADERA = '#8a5a34', ACERO = '#cfd6dd', LATON = '#d9a441';
const ARMAS = {
  daga: P('M-5 -10 L-6 -44 L0 -60 L6 -44 L5 -10Z', ACERO) + F('M0 -56 L5 -43 L4 -10 L0 -10Z', '#9aa6b2') + P('M-13 -12 h26 v7 h-26Z', LATON) + P('M-4 -5 h8 v19 h-8Z', MADERA),
  espada: P('M-7 -14 L-7 -98 L0 -112 L7 -98 L7 -14Z', ACERO) + F('M0 -108 L5 -97 L5 -14 L0 -14Z', '#9aa6b2') + P('M-20 -16 h40 v8 h-40Z', LATON) + P('M-4 -8 h8 v24 h-8Z', '#5b2f3a') + E(0, 20, 6, 6, LATON),
  stalamina: P('M-9 -14 L-13 -70 L-4 -80 L-8 -104 L2 -124 L10 -96 L8 -14Z', '#58d8d0') + F('M2 -118 L6 -94 L4 -14 L0 -14 L-2 -80Z', '#c9fff6') + P('M-20 -16 L20 -16 L14 -7 L-14 -7Z', '#c8693a') + P('M-4 -8 h8 v24 h-8Z', '#33303f') + E(0, 20, 6, 6, '#c8693a'),
  hacha: P('M-4 -86 h8 v108 h-8Z', MADERA) + P('M4 -84 C22 -96 36 -88 42 -78 C44 -62 38 -48 30 -40 C24 -50 14 -54 4 -54Z', ACERO) + F('M40 -78 C42 -62 37 -50 30 -43 C32 -56 35 -66 33 -80Z', '#fff', .7) + P('M-4 -78 L-15 -70 L-4 -62Z', ACERO),
  maza: P('M-4 -64 h8 v86 h-8Z', MADERA) + [0, 60, 120, 180, 240, 300].map(a => `<g transform="translate(0 -76) rotate(${a})">${P('M-5 -14 L0 -27 L5 -14Z', '#8e99a6', 3)}</g>`).join('') + E(0, -76, 18, 18, '#aab4bf') + F('M-10 -84 a12 12 0 0 1 10 -6', '#fff', .6),
  lanza: P('M-3.5 -118 h7 v236 h-7Z', MADERA) + P('M0 -164 L11 -134 L5 -116 L-5 -116 L-11 -134Z', ACERO) + F('M0 -158 L8 -134 L4 -118 L0 -118Z', '#9aa6b2') + P('M-6 -118 h12 v9 h-12Z', '#c4452f'),
  baston: P('M-4 -104 C-4 -60 -3 40 -4 118 L4 118 C5 40 4 -60 4 -104Z', '#6d4630') + L('M0 -104 C-24 -112 -22 -146 2 -146 C20 -146 22 -126 12 -118', TINTA, 14) + L('M0 -104 C-24 -112 -22 -146 2 -146 C20 -146 22 -126 12 -118', '#6d4630', 7) + `<g class="a-plasma">${E(0, -127, 9, 9, '#6ff0e4', 3)}${E(-2, -130, 3, 3, '#fff', 0)}</g>`,
  arco: L('M0 -72 L-16 0 L0 72', '#f3ebdf', 2) + L('M-2 -74 C32 -48 32 48 -2 74', TINTA, 14) + L('M-2 -74 C32 -48 32 48 -2 74', '#a0622f', 7) + P('M17 -12 h9 v24 h-9Z', '#5b2f3a', 3),
  ballesta: P('M-5 -52 h10 v74 l-10 6Z', MADERA) + L('M-38 -26 L0 -10 L38 -26', '#f3ebdf', 2) + L('M-38 -28 C-24 -52 24 -52 38 -28', TINTA, 13) + L('M-38 -28 C-24 -52 24 -52 38 -28', '#8e99a6', 6) + P('M-2.5 -66 h5 v50 h-5Z M0 -78 L7 -64 L-7 -64Z', ACERO, 3),
  revolver: P('M-6 -52 h12 v36 h-12Z', '#8e99a6') + P('M-9 -28 h18 v18 h-18Z', ACERO) + L('M-3 -26 v14 M3 -26 v14', TINTA, 2) + P('M-8 -10 h14 l8 24 l-13 4Z', MADERA) + P('M-3 -58 h6 v7 h-6Z', LATON, 3),
  rifle: P('M-4 -108 h8 v70 h-8Z', '#8e99a6') + P('M-7 -62 h14 v50 l5 34 l-14 8 l-5 -42Z', MADERA) + P('M7 -48 h7 v26 h-7Z', LATON, 3),
  escopeta: P('M-9 -92 h8 v66 h-8Z M1 -92 h8 v66 h-8Z', '#6f7885') + P('M-11 -62 h22 v18 h-22Z', '#6d3b2a') + P('M-10 -28 h20 v16 l6 34 l-16 8 l-8 -42Z', '#a5562f') + P('M-10 -30 h20 v7 h-20Z', LATON, 3),
};
const LARGAS = ['lanza', 'baston'];
const dibujoArma = id => {
  // recuadro de cada arma ya inclinada, para que llene el ícono
  const v = { daga: '-32 -58 74 84', espada: '-34 -104 110 134', stalamina: '-34 -112 110 142', hacha: '-28 -88 98 116', maza: '-28 -98 92 126', lanza: '-84 -146 190 254', baston: '-84 -144 186 252', arco: '-58 -72 118 140', ballesta: '-44 -82 108 116', revolver: '-28 -60 78 92', rifle: '-30 -100 104 134', escopeta: '-30 -88 100 118' }[id] || '-60 -120 120 150';
  return `<svg viewBox="${v}" class="mini-arma" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round" transform="rotate(32)">${ARMAS[id] || ''}</g></svg>`;
};

// ---------- rasgos de raza ----------
function rasgos(a, c) {
  const p = c.pelaje, pd = tono(p, -.25), pl = tono(p, .45), oj = '#e8a3a0';
  const oreja = (d, i, ox, oy) => { const o = `<g class="a-oreja" style="transform-origin:${ox}px ${oy}px">${d}${i}</g>`; return o; };
  const marfil = '#efe2c4';
  const cuernoVaca = P('M176 62 C186 58 200 48 200 28 C214 44 210 68 190 78Z', marfil);
  const R = {
    gato: { ore: oreja(P('M166 66 L198 20 C208 42 210 68 204 92Z', p), F('M178 64 L196 36 C201 50 202 66 199 78Z', oj), 186, 76), nariz: '#d9777a', bigote: 1, cola: ['M168 262 C214 268 236 236 222 202 C216 184 232 172 244 178', 13, p] },
    zorro: { ore: oreja(P('M162 66 L200 4 C214 38 214 70 204 94Z', p) + F('M188 24 L200 6 C206 20 209 32 210 42Z', TINTA), F('M178 62 L197 32 C203 50 203 66 200 78Z', '#f7ead8'), 186, 76), nariz: '#33222e', bigote: 1, mejilla: '#fff4e4', colaD: P('M164 258 C204 276 250 262 254 214 C256 186 240 164 226 156 C230 186 208 204 190 218 C174 230 164 242 164 258Z', p) + P('M226 156 C246 168 258 188 254 214 C244 206 228 200 222 190 C228 178 229 166 226 156Z', '#fff4e4') },
    murcielago: { ore: oreja(P('M166 70 C170 24 200 -8 218 -20 C230 20 228 70 204 98Z', p), F('M180 66 C184 38 200 14 212 4 C218 34 214 64 200 82Z', oj) + L('M188 62 C194 46 200 34 208 24 M196 72 C202 58 208 46 212 36', pd, 2), 188, 80), nariz: '#6d4350', alas: P('M172 200 C206 150 262 138 304 150 C290 172 292 190 300 212 C280 204 266 210 258 228 C244 214 228 214 218 232 C206 218 190 218 178 232Z', pd) + L('M176 200 C214 176 260 160 300 152 M190 194 C218 196 240 206 256 224 M184 200 C200 208 212 218 218 230', TINTA, 2.5) },
    rata: { ore: oreja(E(204, 62, 28, 28, p), E(206, 64, 17, 17, oj, 0), 192, 80), nariz: '#d9777a', bigote: 1, cola: ['M166 264 C206 286 240 268 238 236 C236 212 256 204 266 216', 7, '#e0a09a'] },
    tejon: { ore: oreja(E(192, 62, 16, 16, '#4a4350'), E(193, 64, 8, 8, '#f3ece4', 0), 188, 74), nariz: '#33222e', bigote: 1, rayas: 1, cola: ['M166 262 C190 270 206 264 214 252', 20, p] },
    topo: { ore: '', nariz: '#ec8f95', narizG: 1, bigote: 1, cola: ['M166 264 C184 272 196 270 204 262', 8, '#e0a09a'] },
    capibara: { ore: oreja(E(190, 60, 13, 14, p), E(191, 62, 6, 7, pd, 0), 188, 72), nariz: '#4a2f2c', ancho: 1 },
    caballo: { ore: oreja(P('M172 64 C172 34 186 10 198 -2 C210 22 212 56 200 78Z', p), F('M182 60 C182 40 190 24 198 14 C204 32 204 52 197 66Z', oj), 186, 70), nariz: '#6d4350', ancho: 1, colaD: P('M164 256 C196 246 232 262 238 302 C242 330 232 352 222 362 C222 338 206 322 192 308 C174 292 162 274 164 256Z', c.pelo) + L('M180 264 C206 276 222 300 224 340 M172 268 C190 284 204 298 212 320', tono(c.pelo, -.3), 2.5) },
    vaca: { ore: oreja(P('M196 92 C218 74 246 76 256 90 C246 112 216 118 198 108Z', p), F('M206 96 C220 86 236 84 246 91 C236 104 220 108 206 104Z', oj), 200, 98), cuernos: cuernoVaca, nariz: '#d98f8c', ancho: 1, mancha: 1, cola: ['M168 260 C204 266 224 288 222 322', 7, p], punta: E(222, 332, 9, 14, c.pelo) },
    cabra: { ore: oreja(P('M196 88 C224 80 246 98 252 124 C230 130 206 120 196 106Z', p), F('M206 94 C222 92 236 104 242 117 C228 118 214 112 206 104Z', oj), 200, 96), cuernos: P('M164 60 C170 26 196 6 224 20 C240 30 238 52 224 58 C228 40 214 32 202 38 C190 44 186 58 184 72Z', '#c9b592') + L('M176 40 L188 48 M190 24 L200 36 M210 18 L212 32', TINTA, 2.5), nariz: '#6d4350', cola: ['M166 258 C184 258 194 248 196 238', 14, p] },
    ciervo: { ore: oreja(P('M196 88 C210 64 238 54 254 60 C250 88 224 106 200 104Z', p), F('M208 90 C218 76 234 68 244 68 C240 84 222 96 208 97Z', oj), 200, 96), cuernos: L('M176 58 C180 30 196 18 200 -14 M190 26 C206 24 218 12 222 -6 M184 42 C202 44 218 36 228 22', TINTA, 13) + L('M176 58 C180 30 196 18 200 -14 M190 26 C206 24 218 12 222 -6 M184 42 C202 44 218 36 228 22', '#d8bf94', 6), nariz: '#33222e', motas: 1, cola: ['M166 258 C182 256 190 248 192 240', 15, p] },
    conejo: { ore: oreja(P('M166 66 C158 30 164 -18 184 -44 C204 -22 208 32 197 80Z', p), F('M175 60 C170 32 174 0 184 -20 C195 0 197 34 190 66Z', oj), 184, 74), nariz: '#d9777a', bigote: 1, mejilla: '#fff4e4', colaD: E(190, 262, 17, 16, '#fff4e4') },
    polilla: { ore: `<g class="a-oreja" style="transform-origin:172px 58px">${L('M170 60 C178 26 200 8 232 6', TINTA, 9)}${L('M170 60 C178 26 200 8 232 6', p, 4)}${[[178, 38], [186, 26], [197, 17], [210, 11], [222, 8]].map(([x, y]) => L(`M${x} ${y} l12 11 M${x} ${y} l-5 -15`, pd, 3.5)).join('')}</g>`, nariz: null, cuello: 1, alas: P('M170 196 C196 130 270 112 312 134 C318 178 286 220 236 226 C264 238 276 266 262 298 C222 300 184 262 172 226Z', p) + F('M196 192 C216 156 262 140 294 150 C294 178 266 202 226 208Z', pl) + E(262, 168, 15, 15, '#f3c75a', 3) + E(262, 168, 6, 6, TINTA, 0) + E(238, 264, 10, 10, '#f3c75a', 3) },
    sucubo: { ore: P('M198 106 L230 94 C228 114 216 128 200 128Z', c.piel), cuernos: P('M168 62 C176 38 186 24 212 14 C214 40 206 64 192 78Z', '#4a3350') + L('M184 44 l12 10 M194 30 l12 9', '#8a6a92', 2.5), alas: P('M172 204 C204 140 262 104 312 104 C300 128 306 150 316 172 C292 168 280 180 276 204 C258 192 240 198 232 220 C214 208 194 212 180 232Z', tono(c.piel, -.3)) + F('M184 204 C214 160 262 126 300 114 C292 134 296 150 302 162 C284 162 270 174 266 190 C250 184 234 190 226 204 C210 200 196 204 186 216Z', tono(c.piel, -.08)) + L('M178 206 C222 172 262 136 308 108 M200 188 C232 180 256 186 274 200 M190 198 C208 200 222 206 230 216', TINTA, 2.5), cola: ['M168 262 C216 276 246 246 230 208 C224 194 236 180 248 176', 9, c.piel], punta: P('M240 180 L250 154 L266 176 L252 178Z', tono(c.piel, -.25)), escamas: 1 },
    elfo: { ore: P('M197 105 C214 96 238 78 262 54 C262 88 238 122 201 131Z', c.piel) + F('M206 110 C220 103 238 90 252 73 C248 96 230 116 206 123Z', tono(c.piel, -.2)) + `<circle cx="222" cy="126" r="5" fill="none" stroke="${TINTA}" stroke-width="6"/><circle cx="222" cy="126" r="5" fill="none" stroke="${LATON}" stroke-width="2.500"/>` },
    nosferatu: { ore: P('M198 106 L242 84 C240 110 222 130 200 130Z', c.piel) + F('M206 110 L230 98 C226 112 216 122 206 122Z', tono(c.piel, -.2)), colmillos: 1 },
    pixie: { ore: P('M198 108 L238 72 C240 102 222 128 200 128Z', c.piel), alas: P('M170 200 C190 134 246 96 300 104 C306 150 260 200 200 214Z', '#c8f3ee') + P('M172 216 C214 208 264 226 270 270 C236 286 190 264 174 232Z', '#e6d5ff') + L('M178 200 C210 160 250 128 290 114 M184 222 C214 226 242 242 258 262', '#6fb5b8', 2.5) },
  };
  return R[a.raza] || {};
}

// ---------- pelo: [detrás, delante] ----------
function cabello(id, c) {
  const o = tono(c, -.22), l = tono(c, .28);
  const brillo = F('M116 74 C126 62 142 58 154 59 C142 64 130 70 122 80Z', l, .7);
  const casco = 'M93 124 C84 66 114 42 150 42 C186 42 216 66 207 124 ';
  const bola = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const nube = (pts, extra = '') => `<g fill="${TINTA}" stroke="${TINTA}" stroke-width="8">${pts.map(p => bola(...p)).join('')}</g><g fill="${c}">${pts.map(p => bola(...p)).join('')}${extra}</g>`;
  const corto = P(casco + 'C202 108 199 100 191 92 C174 94 158 86 149 76 C141 92 122 98 109 93 C101 101 97 110 93 124Z', c) + brillo + L('M149 76 C146 68 146 62 150 56', o, 3);
  const abierto = P(casco + 'C204 108 196 88 168 78 C160 76 154 72 150 66 C146 72 140 76 132 78 C104 88 96 108 93 124Z', c) + brillo + L('M150 66 L150 46', o, 3);
  const T = {
    corto: ['', corto],
    puntas: ['', P('M92 126 L82 104 L92 98 L78 74 L98 74 L92 46 L116 56 L122 26 L142 46 L162 20 L170 46 L196 34 L192 60 L218 62 L206 84 L222 100 L208 106 L206 126 C202 110 200 104 196 98 L184 106 L178 88 L162 102 L152 82 L138 102 L128 88 L114 106 L106 96 C98 104 95 114 92 126Z', c) + brillo],
    flequillo: [P('M90 100 C80 150 88 176 96 186 L204 186 C212 176 220 150 210 100Z', o), P(casco + 'L206 162 C198 164 192 160 190 152 L190 104 C164 110 136 110 110 104 L110 152 C108 160 102 164 94 162Z', c) + brillo + L('M132 104 L134 84 M168 104 L166 84', o, 3)],
    largo: [P('M92 96 C74 160 74 226 88 262 C112 276 188 276 212 262 C226 226 226 160 208 96Z', o) + L('M104 180 C102 214 104 240 108 260 M196 180 C198 214 196 240 192 260', tono(c, -.4), 3), abierto],
    melena: [P('M94 90 C66 128 70 176 78 204 L92 192 L96 214 L112 196 L188 196 L204 214 L208 192 L222 204 C230 176 234 128 206 90Z', o), P(casco + 'L212 150 L200 140 C202 116 196 92 176 84 C160 98 130 104 108 98 C100 112 98 128 100 140 L88 150Z', c) + brillo],
    rizos: [nube([[92, 120, 18], [94, 148, 17], [208, 120, 18], [206, 148, 17], [100, 172, 14], [200, 172, 14]]), nube([[100, 94, 17], [106, 70, 18], [126, 54, 19], [150, 48, 20], [174, 54, 19], [194, 70, 18], [200, 94, 17], [124, 78, 14], [150, 74, 15], [176, 78, 14]], `<g fill="none" stroke="${o}" stroke-width="3"><path d="M118 60 a9 9 0 0 1 14 -4 M146 52 a9 9 0 0 1 14 2 M176 64 a9 9 0 0 1 12 8 M104 82 a8 8 0 0 1 8 -10"/></g>`)],
    afro: [nube([[150, 76, 62], [96, 92, 30], [204, 92, 30], [110, 52, 32], [190, 52, 32], [150, 32, 34], [92, 122, 22], [208, 122, 22]]), nube([[108, 86, 13], [124, 74, 14], [142, 68, 14], [160, 68, 14], [178, 74, 14], [192, 86, 13]], `<g fill="none" stroke="${l}" stroke-width="3" opacity=".7"><path d="M112 40 a14 14 0 0 1 16 -10 M156 20 a14 14 0 0 1 16 6"/></g>`)],
    trenzas: ['', abierto + ambos([148, 168, 188, 208, 226].map((y, i) => E(207 - i, y, 12 - i, 13, c)).join('') + P('M196 236 L210 236 L208 254 L203 246 L198 254Z', c) + P('M195 230 h16 v8 h-16Z', '#c94f3a', 3))],
    coleta: [`<g class="a-cola" style="transform-origin:190px 58px">${P('M178 48 C220 26 252 56 248 104 C246 140 232 164 222 174 C222 146 212 118 198 98 C188 82 178 66 178 48Z', c)}${L('M196 56 C220 66 230 100 226 144', o, 3)}</g>` + P('M176 44 h20 v18 h-20Z', '#c94f3a'), corto],
    mono: [E(150, 30, 26, 24, c) + L('M134 26 C142 16 158 16 166 26 M140 38 C148 30 158 32 162 40', o, 3), abierto + P('M132 48 C142 42 158 42 168 48 L164 56 C154 52 146 52 136 56Z', '#c94f3a')],
    cresta: ['', F('M96 114 C90 70 116 48 150 48 C184 48 210 70 204 114 C200 98 190 82 150 78 C110 82 100 98 96 114Z', o, .55) + P('M132 88 L122 60 L134 58 L124 22 L142 32 L148 -2 L158 28 L176 14 L168 52 L180 56 L168 88 C156 80 144 80 132 88Z', c)],
    rapado: ['', F('M97 112 C94 74 118 55 150 55 C182 55 206 74 203 112 C198 96 188 86 176 84 C160 88 140 88 124 84 C112 86 102 96 97 112Z', c, .75)],
    calvo: ['', F('M122 74 C130 64 142 61 152 62 C142 66 132 72 128 80Z', '#fff', .45)],
  };
  return T[id] || T.corto;
}

// ---------- cara ----------
function cara(a, c, r) {
  const X = 172, Y = 122, iris = a.ojosC, t = TINTA;
  const ojo = {
    redondos: E(X, Y, 11, 13, '#fff', 0) + E(X - 1, Y + 1, 8, 10, iris, 0) + E(X - 1, Y + 2, 4.5, 6, t, 0) + E(X - 4, Y - 3, 3, 3.6, '#fff', 0) + L(`M${X - 12} ${Y - 7} C${X - 7} ${Y - 16} ${X + 7} ${Y - 16} ${X + 12} ${Y - 6}`, t, 4.5),
    almendra: F(`M${X - 13} ${Y + 1} C${X - 7} ${Y - 11} ${X + 6} ${Y - 12} ${X + 14} ${Y - 4} C${X + 9} ${Y + 9} ${X - 6} ${Y + 10} ${X - 13} ${Y + 1}Z`, '#fff') + E(X, Y - 1, 7, 8.5, iris, 0) + E(X, Y, 3.6, 5, t, 0) + E(X - 3, Y - 4, 2.4, 2.8, '#fff', 0) + L(`M${X - 13} ${Y} C${X - 7} ${Y - 12} ${X + 6} ${Y - 13} ${X + 16} ${Y - 6}`, t, 4.5),
    afilados: F(`M${X - 12} ${Y - 3} L${X + 14} ${Y - 9} C${X + 11} ${Y + 6} ${X - 3} ${Y + 9} ${X - 12} ${Y - 3}Z`, '#fff') + E(X + 1, Y - 2, 6, 7, iris, 0) + E(X + 1, Y - 2, 2, 6, t, 0) + L(`M${X - 14} ${Y - 5} L${X + 16} ${Y - 11}`, t, 5),
    cansados: E(X, Y + 1, 11, 10, '#fff', 0) + E(X, Y + 3, 7, 7, iris, 0) + E(X, Y + 4, 3.6, 4.4, t, 0) + F(`M${X - 13} ${Y - 12} h26 v11 h-26Z`, c.cara) + L(`M${X - 13} ${Y - 1} H${X + 13}`, t, 4.5) + L(`M${X - 8} ${Y + 16} C${X - 3} ${Y + 19} ${X + 3} ${Y + 19} ${X + 8} ${Y + 16}`, tono(c.cara, -.25), 2.5),
    cerrados: L(`M${X - 11} ${Y} C${X - 5} ${Y + 8} ${X + 5} ${Y + 8} ${X + 11} ${Y}`, t, 4.5),
  }[a.ojos];
  const cj = tono(a.pelo === 'calvo' ? '#5b3423' : a.peloC, -.25);
  const ceja = { suaves: L(`M161 99 C167 94 177 94 183 99`, cj, 4), rectas: L('M160 98 H184', cj, 4.5), serias: L('M159 102 L184 95', cj, 5), gruesas: L('M160 99 C167 93 178 93 185 99', cj, 7.5), nada: '' }[a.cejas];
  const mk = a.rasgo === 'marcado' && esAnimal(a.raza), by = mk ? 156 : 151;
  let s = '';
  // hocico y marcas
  if (mk && r.nariz !== null) s += E(150, 149, r.ancho ? 33 : 25, r.ancho ? 20 : 17, r.mejilla || tono(c.pelaje, .5), 0);
  s += ambos(E(188, 143, 9, 5.5, '#f0716a', 0)).replace(/fill="#f0716a"/g, 'fill="#f0716a" opacity=".38"');
  if (r.escamas) s += ambos(L('M186 100 l5 5 l-5 5 M194 110 l4 5 l-5 5 M186 158 l5 -4', tono(c.cara, -.25), 2.5));
  // nariz
  if (r.nariz) s += r.narizG ? E(150, 140, 13, 10, r.nariz) + E(146, 137, 4, 2.6, '#fff', 0) : mk || r.ancho ? P(`M${r.ancho ? 138 : 142} 136 C144 131 156 131 ${r.ancho ? 162 : 158} 136 C158 144 153 147 150 147 C147 147 142 144 ${r.ancho ? 138 : 142} 136Z`, r.nariz, 3) : F('M143 137 C147 133 153 133 157 137 C155 143 152 145 150 145 C148 145 145 143 143 137Z', r.nariz);
  else s += L('M148 139 C150 142 153 141 154 139', tono(c.cara, -.4), 3);
  if (r.bigote) s += ambos(L('M182 146 L208 141 M182 152 L206 154', t, 1.8));
  // barba
  const bc = a.peloC, bd = tono(bc, -.15);
  const barba = {
    nada: '', sombra: F('M103 132 C106 160 128 170 150 170 C172 170 194 160 197 132 C190 146 176 144 168 142 L132 142 C124 144 110 146 103 132Z', bc, .3),
    bigote: P('M150 146 C142 140 128 144 118 154 C130 158 144 156 150 150 C156 156 170 158 182 154 C172 144 158 140 150 146Z', bc, 3),
    perilla: P('M136 162 C142 158 158 158 164 162 C164 176 156 188 150 192 C144 188 136 176 136 162Z', bc, 3),
    llena: P('M98 124 C100 160 118 184 150 188 C182 184 200 160 202 124 C196 140 184 146 172 144 C160 138 140 138 128 144 C116 146 104 140 98 124Z', bc),
    larga: P('M98 124 C98 164 112 188 124 206 L132 200 L140 226 L150 214 L160 226 L168 200 L176 206 C188 188 202 164 202 124 C196 140 184 146 172 144 C160 138 140 138 128 144 C116 146 104 140 98 124Z', bc) + L('M138 176 L142 200 M162 176 L158 200', bd, 3),
  }[a.barba];
  s += barba;
  // boca
  const col = a.boca === 'colmillo' || r.colmillos, y = by, dient = col ? P(`M160 ${y + 1} l3 7 l4 -7Z`, '#fff', 2) + (r.colmillos ? P(`M133 ${y + 1} l4 7 l3 -7Z`, '#fff', 2) : '') : '';
  const claro = ['llena', 'larga'].includes(a.barba);
  if (claro) s += E(150, y + 1, 15, 7, tono(c.cara, -.12), 0);
  const boca = { sonrisa: L(`M137 ${y} C143 ${y + 8} 157 ${y + 8} 163 ${y}`), media: L(`M140 ${y + 3} C148 ${y + 5} 157 ${y + 3} 163 ${y - 3}`), seria: L(`M139 ${y + 2} H161`), abierta: P(`M135 ${y - 2} C142 ${y + 1} 158 ${y + 1} 165 ${y - 2} C164 ${y + 14} 136 ${y + 14} 135 ${y - 2}Z`, '#8c2f3f', 3.5) + F(`M141 ${y + 8} C147 ${y + 4} 154 ${y + 4} 159 ${y + 8} C154 ${y + 11} 146 ${y + 11} 141 ${y + 8}Z`, '#f0837e'), colmillo: L(`M138 ${y + 1} C146 ${y + 4} 156 ${y + 3} 165 ${y - 2}`) }[a.boca];
  s += `<g class="e-normal">${boca}${dient}</g><g class="e-feliz">${P(`M133 ${y - 3} C142 ${y} 158 ${y} 167 ${y - 3} C166 ${y + 17} 134 ${y + 17} 133 ${y - 3}Z`, '#8c2f3f', 3.5)}${F(`M137 ${y - 1} C146 ${y + 2} 154 ${y + 2} 163 ${y - 1} L162 ${y + 4} L138 ${y + 4}Z`, '#fff')}</g><g class="e-golpe e-ko">${L(`M139 ${y + 4} C143 ${y - 2} 147 ${y - 2} 150 ${y + 3} C153 ${y + 8} 157 ${y + 8} 161 ${y + 2}`)}</g>`;
  // ojos
  s += `<g class="a-ojos e-normal">${ambos(ojo)}</g>`
    + `<g class="e-feliz">${ambos(L(`M${X - 11} ${Y + 3} C${X - 6} ${Y - 9} ${X + 6} ${Y - 9} ${X + 11} ${Y + 3}`, t, 5))}</g>`
    + `<g class="e-golpe">${ambos(L(`M${X + 9} ${Y - 9} L${X - 7} ${Y} L${X + 9} ${Y + 9}`, t, 5))}</g>`
    + `<g class="e-ko">${ambos(L(`M${X - 8} ${Y - 8} L${X + 8} ${Y + 8} M${X + 8} ${Y - 8} L${X - 8} ${Y + 8}`, t, 5))}</g>`;
  s += ambos(ceja);
  s += {
    nada: '', pecas: ambos([[178, 138], [186, 134], [184, 142], [192, 140]].map(([x, z]) => E(x, z, 1.9, 1.9, tono(c.cara, -.4), 0)).join('')),
    cicatriz: L('M182 92 L166 144', '#c65a55', 4) + L('M176 98 l8 4 M171 112 l8 4 M167 128 l8 4', '#c65a55', 2.5),
    parche: L('M98 96 L202 112', t, 5) + P('M112 108 C120 102 138 104 144 112 C144 128 136 138 127 138 C116 136 111 124 112 108Z', '#33303f'),
    anteojos: ambos(`<circle cx="172" cy="122" r="18" fill="#d6f4ff" fill-opacity=".25" stroke="${t}" stroke-width="4"/>` + L('M190 118 L203 114', t, 4)) + L('M154 120 C151 116 149 116 146 120', t, 4),
    monoculo: `<circle cx="172" cy="122" r="18" fill="#d6f4ff" fill-opacity=".25" stroke="${LATON}" stroke-width="5"/>` + L('M186 134 C200 156 198 176 190 196', LATON, 2.5),
    pintura: ambos(F('M160 138 L188 134 L190 141 L161 145Z', '#c4303a') + F('M163 149 L186 147 L186 152 L165 154Z', '#c4303a')),
  }[a.extra];
  return s;
}

// ---------- ropa: devuelve torso, falda (sobre las piernas), manga ----------
function ropa(a, g) {
  const A = a.ropaA, B = a.ropaB, Ad = tono(A, -.2), Bd = tono(B, -.22), { s, w, h } = g, oro = LATON;
  const T = `M${150 - s} 190 Q${154 - s} 178 134 176 L166 176 Q${146 + s} 178 ${150 + s} 190 L${150 + w} 236 L${150 + h} 274 L${150 - h} 274 L${150 - w} 236Z`;
  const cinto = (c = B, y = 248) => P(`M${149 - w} ${y} L${151 + w} ${y} L${152 + w} ${y + 12} L${148 - w} ${y + 12}Z`, c, 3.5) + P(`M142 ${y - 1} h16 v14 h-16Z`, oro, 3);
  const falda = (y2, ex, c, onda = 6) => `M${150 - w} 252 L${150 - h - ex} ${y2} Q${150 - h / 2} ${y2 + onda} 150 ${y2} Q${150 + h / 2} ${y2 + onda} ${150 + h + ex} ${y2} L${150 + w} 252Z`;
  const cuello = c => P('M130 176 L150 198 L170 176 L162 171 L150 182 L138 171Z', c, 3.5);
  const sombra = F(`M${150 + s} 190 L${150 + w} 236 L${150 + h} 274 L${150 + h - 18} 274 L${132 + w} 236 L${134 + s} 192Z`, TINTA, .14);
  switch (a.ropa) {
    case 'gabardina': return { t: P(T, '#efe6d8') + L('M150 200 V246', '#b9a994', 2.5) + P(`M${150 - s} 190 Q${154 - s} 178 134 175 L146 214 L140 274 L${150 - h} 274 L${150 - w} 236Z`, A) + P(`M${150 + s} 190 Q${146 + s} 178 166 175 L154 214 L160 274 L${150 + h} 274 L${150 + w} 236Z`, A) + P('M134 172 L122 182 L128 204 L140 200 L146 216 L150 190Z', Ad, 3.5) + P('M166 172 L178 182 L172 204 L160 200 L154 216 L150 190Z', Ad, 3.5) + sombra, f: P(`M${150 - w} 250 L${136 - h} 344 L144 338 L146 252Z`, A) + P(`M${150 + w} 250 L${164 + h} 344 L156 338 L154 252Z`, A) + L(`M${154 - h} 292 l12 3 M${146 + h} 292 l-12 3`, Ad, 4) + cinto(), m: A, puno: Ad };
    case 'uniforme': return { t: P(T, A) + sombra + L('M150 186 V250', Ad, 3) + [200, 216, 232].map(y => E(139, y, 3.4, 3.4, oro, 2) + E(161, y, 3.4, 3.4, oro, 2)).join('') + P('M132 170 h36 l2 14 L150 190 L130 184Z', B, 3.5) + ambos(P(`M${134 + s} 178 Q${152 + s} 176 ${156 + s} 194 L${138 + s} 194Z`, oro, 3.5)) + L(`M${156 - s} 196 L${146 + w} 246`, B, 7), f: P(falda(290, 6, A), A) + cinto(), m: A, puno: B };
    case 'tunica': return { t: P(T, A) + sombra + P('M130 174 L150 206 L170 174 L160 170 L150 188 L140 170Z', B, 3.5), f: P(falda(334, 16, A), A) + L(`M${138 - h} 324 Q${150 - h / 2} 330 150 324 Q${150 + h / 2} 330 ${162 + h} 324`, B, 6) + L('M140 264 L134 316 M160 264 L166 316', Ad, 3) + cinto(), m: A, puno: B, ancha: 1 };
    case 'vestido': return { t: P(T, A) + sombra + P('M132 174 C138 192 162 192 168 174 L160 170 C156 182 144 182 140 170Z', '#fff6ee', 3.5) + E(150, 194, 6, 6, B, 3) + L('M150 202 V248', Ad, 2.5), f: P(falda(338, 34, A, 14), A) + F(`M${150 + w} 252 L${184 + h} 338 L${158 + h} 341 L${136 + w} 252Z`, TINTA, .14) + L(`M${118 - h} 326 Q${150 - h / 2} 340 150 326 Q${150 + h / 2} 340 ${182 + h} 326`, B, 5) + P(`M${149 - w} 244 h${2 * w + 2} v12 h-${2 * w + 2}Z`, B, 3.5), m: A, puno: '#fff6ee', corta: 0 };
    case 'delantal': return { t: P(T, B) + sombra + cuello(tono(B, .25)) + P(`M132 200 h36 L${146 + w} 250 L${154 - w} 250Z`, A), f: P(falda(326, 4, A), A) + P('M136 276 h28 v20 q-14 8 -28 0Z', Ad, 3.5) + L('M142 276 v-10 M150 276 v-13 M158 276 v-9', '#d6dee4', 3.5) + P(`M${149 - w} 246 h${2 * w + 2} v8 h-${2 * w + 2}Z`, Ad, 3), m: B, puno: tono(B, .25) };
    case 'pieles': return { t: P(T, A) + sombra + L('M150 200 V250 M143 210 h14 M143 224 h14 M143 238 h14', B, 3) + P(`M${142 - s} 196 L${148 - s} 180 L124 170 L176 170 L${152 + s} 180 L${158 + s} 196 L${140 + s} 192 L${136 + s} 206 L170 194 L162 208 L150 194 L138 208 L130 194 L${164 - s} 206 L${160 - s} 192Z`, B), f: P(`M${150 - w} 252 L${142 - h} 296 L132 286 L138 306 L150 290 L162 306 L168 286 L${158 + h} 296 L${150 + w} 252Z`, A) + cinto(Bd), m: null };
    case 'poncho': return { t: P(T, '#efe6d8'), f: '', sobre: P(`M124 176 C136 190 164 190 176 176 L${178 + s} 216 Q${176 + s} 242 ${158 + s} 252 L150 292 L${142 - s} 252 Q${124 - s} 242 ${122 - s} 216Z`, A) + L(`M${130 - s} 226 L150 268 L${170 + s} 226`, B, 7) + L(`M${134 - s} 212 L150 250 L${166 + s} 212`, tono(B, .3), 3.5) + P('M126 172 C138 186 162 186 174 172 L178 184 C164 198 136 198 122 184Z', B, 3.5), m: '#efe6d8' };
    case 'malla': return { t: P(T, '#a7b0bb') + [196, 208, 220, 232, 244].map(y => L(`M${156 - w} ${y} q5 6 10 0 t10 0 t10 0 t10 0${w > 32 ? ' t10 0' : ''}`, '#77818e', 2.2)).join('') + sombra + P(`M132 178 h36 L${144 + w} 252 L${156 - w} 252Z`, A) + P('M150 200 l12 12 l-12 16 l-12 -16Z', B, 3), f: P(falda(290, 4, '#a7b0bb'), '#a7b0bb') + P('M130 254 h40 l4 56 l-24 10 l-24 -10Z', A) + cinto(), m: '#a7b0bb', puno: B };
    case 'coraza': return { t: P(T, A) + P(`M${156 - s} 184 Q150 196 ${144 + s} 184 L${148 + w} 228 Q150 252 ${152 - w} 228Z`, '#c3ccd5') + L('M150 192 V240', '#8b96a3', 3.5) + F(`M${162 - s} 190 Q130 196 140 195 L138 222 L${160 - w} 222Z`, '#fff', .45) + ambos(P(`M${130 + s} 180 Q${160 + s} 170 ${166 + s} 204 Q${148 + s} 210 ${132 + s} 200Z`, '#dbe2e9')), f: P(`M${150 - w} 250 L${142 - h} 292 L142 300 L150 262 L158 300 L${158 + h} 292 L${150 + w} 250Z`, '#aab4bf') + cinto(B), m: A, puno: '#c3ccd5' };
    default: return { t: P(T, A) + sombra + cuello(tono(A, .3)) + L('M150 200 V262', Ad, 2.5) + ambos(L(`M${142 + s * .55 - 4} 180 L${146 + w * .55} 262`, B, 6.5)), f: cinto(), m: A, puno: tono(A, -.12) };
  }
}

function tocado(a) {
  const c = a.cabezaC, d = tono(c, -.25), l = tono(c, .3);
  return {
    nada: '', goggles: L('M94 92 C120 74 180 74 206 92', TINTA, 14) + L('M94 92 C120 74 180 74 206 92', c, 8) + ambos(E(172, 80, 17, 17, LATON) + E(172, 80, 10, 10, '#7fdce0', 3) + F('M165 77 a8 8 0 0 1 7 -5', '#fff', .8)),
    copa: P('M104 66 L110 -14 C130 -22 170 -22 190 -14 L196 66Z', c) + F('M168 -18 C178 -17 184 -16 188 -13 L193 64 L172 64Z', TINTA, .2) + P('M106 44 C130 54 170 54 194 44 L196 62 C170 72 130 72 104 62Z', '#c94f3a', 3.5) + P('M76 66 C100 50 200 50 224 66 C226 78 200 84 150 84 C100 84 74 78 76 66Z', c),
    ala: P('M108 64 C106 20 126 8 142 18 C148 22 152 22 158 18 C174 8 194 20 192 64Z', c) + P('M107 48 C130 58 170 58 193 48 L194 62 C170 72 130 72 106 62Z', d, 3.5) + P('M56 72 C90 48 210 48 244 72 C226 90 190 82 150 84 C110 82 74 90 56 72Z', c) + F('M80 70 C104 60 130 57 150 57 C120 62 100 68 90 76Z', l, .5),
    boina: P('M92 80 C80 46 118 24 164 28 C208 30 226 56 208 74 C190 82 176 72 150 74 C126 76 110 88 92 80Z', c) + L('M158 28 L162 16', TINTA, 6) + F('M108 58 C120 42 146 36 164 38 C140 44 124 52 116 64Z', l, .6),
    capucha: '', flores: L('M96 92 C118 70 182 70 204 92', '#4d7a3c', 7) + [[100, 88], [121, 74], [150, 68], [179, 74], [200, 88]].map(([x, y], i) => `<g transform="translate(${x} ${y}) scale(${i === 2 ? 1.15 : .95})">${[0, 72, 144, 216, 288].map(r => `<g transform="rotate(${r})">${E(0, -9, 6.5, 8.5, '#f08bb4', 2.5)}</g>`).join('')}${E(0, 0, 4.5, 4.5, '#f7d35c', 2)}</g>`).join(''),
    casco: P('M92 108 C84 52 116 36 150 36 C184 36 216 52 208 108 L188 104 L184 88 L116 88 L112 104Z', '#b7c1cc') + P('M142 32 h16 v84 l-8 10 l-8 -10Z', '#dbe2e9') + F('M108 74 C112 56 124 46 138 44 L138 60 C126 62 116 66 108 74Z', '#fff', .6) + P('M150 34 C138 10 160 -14 196 -8 C186 0 196 10 186 20 C176 30 160 30 150 34Z', c),
    corona: P('M108 74 L98 30 L124 50 L150 18 L176 50 L202 30 L192 74 C168 66 132 66 108 74Z', LATON) + E(150, 56, 6, 7, c, 3) + E(126, 60, 4, 4, '#fff', 2.5) + E(174, 60, 4, 4, '#fff', 2.5),
  }[a.cabeza] || '';
}

function avatar(asp, arma) {
  const a = { ...ASPECTO_BASE, ...asp }, id = 'av' + (++_uid);
  const an = esAnimal(a.raza), mk = an && a.rasgo === 'marcado';
  const c = { piel: a.piel, pelaje: a.pelaje, pelo: a.peloC, cara: mk ? a.pelaje : a.piel };
  if (a.raza === 'tejon' && mk) c.cara = '#efe9e2';
  const mano = mk ? tono(a.pelaje, -.1) : a.piel;
  const g = { delgado: { s: 34, w: 25, h: 28, b: 17, p: 22 }, medio: { s: 39, w: 29, h: 32, b: 20, p: 26 }, fornido: { s: 48, w: 33, h: 33, b: 25, p: 28 }, ancho: { s: 45, w: 43, h: 45, b: 24, p: 31 } }[a.cuerpo];
  const dl = { bajo: -26, medio: 0, alto: 20 }[a.alto];
  const r = rasgos(a, c), ro = ropa(a, g), capu = a.cabeza === 'capucha';
  const [pAtras, pDelante] = capu ? ['', cabello('corto', a.peloC)[1]] : cabello(a.pelo, a.peloC);

  // piernas
  const px = Math.max(15, g.h * .52), hy = 266 - dl;
  const pierna = miembro(`M${150 + px} ${hy} L${152 + px} 356`, g.p, a.pant) + P(`M${138 + px} 344 h${g.p + 2} v24 c14 3 20 12 19 22 q-1 7 -7 7 h-${g.p + 14} q-6 0 -6 -7Z`, a.botas) + L(`M${138 + px} 354 h${g.p + 2}`, tono(a.botas, .3), 3.5) + L(`M${134 + px} 392 h${g.p + 22}`, tono(a.botas, -.45), 4);

  // brazos (se dibujan a la derecha; el del arma va espejado)
  const sx = 146 + g.s, sy = 194;
  const poses = {
    relajado: [`M${sx} ${sy} Q${sx + 17} 226 ${sx + 15} 256`, sx + 15, 270, 158],
    heroico: [`M${sx} ${sy} Q${sx + 46} 222 ${sx + 8} 250`, sx + 4, 252, 158],
    guardia: [`M${sx} ${sy} Q${sx + 24} 238 ${sx + 38} 220`, sx + 47, 209, 14],
    saludo: [`M${sx} ${sy} Q${sx + 40} 206 ${sx + 38} 160`, sx + 38, 145, 0],
  };
  const pB = poses[a.pose === 'guardia' ? 'guardia' : 'relajado'], pL = poses[a.pose === 'saludo' ? 'saludo' : a.pose === 'heroico' ? 'heroico' : a.pose === 'guardia' ? 'heroico' : 'relajado'];
  const brazo = ([d, hx, hy2, rot], fig) => {
    const larga = LARGAS.includes(fig) || fig === 'arco', giro = larga ? (rot === 14 ? 10 : 4) : rot;
    const m = ro.m ? miembro(d, ro.ancha ? g.b + 5 : g.b, ro.m) : miembro(d, g.b - 2, mano) + miembro(`M${sx} ${sy} l3 8`, g.b + 3, a.ropaA);
    return `<g class="a-brazo" style="transform-origin:${sx}px ${sy}px">${fig ? `<g transform="translate(${hx} ${hy2}) rotate(${giro})${fig === 'arco' ? ' translate(-20 0)' : ''}">${ARMAS[fig]}</g>` : ''}${m}${ro.puno ? puno(d, ro.puno) : ''}${E(hx, hy2, 11.5, 11.5, mano)}</g>`;
  };
  const puno = (d, col) => { const n = d.match(/-?[\d.]+/g).map(Number), [x1, y1, x2, y2] = n.slice(-4), k = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / k, uy = (y2 - y1) / k; return miembro(`M${x2 - ux * 9} ${y2 - uy * 9} L${x2 - ux * 5} ${y2 - uy * 5}`, g.b + 1, col); };

  const cola = r.colaD || (r.cola ? miembro(r.cola[0], r.cola[1], r.cola[2]) + (r.punta || '') : '');
  const alas = r.alas && a.alas ? `<g class="a-ala">${r.alas}</g>` + `<g transform="translate(300 0) scale(-1 1)"><g class="a-ala">${r.alas}</g></g>` : '';
  const cc = a.capaC, capa = a.capa === 'nada' ? '' : `<g class="a-capa">${a.capa === 'corta' ? P(`M${152 - g.s} 184 C${120 - g.s} 230 ${116 - g.s} 266 ${112 - g.s} 288 Q150 304 ${188 + g.s} 288 C${184 + g.s} 266 ${180 + g.s} 230 ${148 + g.s} 184Z`, cc) : P(`M${152 - g.s} 184 C${116 - g.s} 240 ${106 - g.s} 320 ${100 - g.s} ${362 + dl} Q${120 - g.s / 2} ${378 + dl} 150 ${364 + dl} Q${180 + g.s / 2} ${378 + dl} ${200 + g.s} ${362 + dl} C${194 + g.s} 320 ${184 + g.s} 240 ${148 + g.s} 184Z`, cc)}${L(`M${138 - g.s} 230 Q${126 - g.s} 260 ${124 - g.s} 280 M${162 + g.s} 230 Q${174 + g.s} 260 ${176 + g.s} 280`, tono(cc, -.3), 3.5)}</g>`;
  const broche = a.capa === 'nada' ? '' : P(`M${150 - g.s} 188 Q128 172 150 188 Q172 172 ${150 + g.s} 188 Q150 206 ${150 - g.s} 188Z`, cc) + E(150, 192, 7, 7, LATON, 3.5);

  const cab = 'M97 112 C97 72 120 54 150 54 C180 54 203 72 203 112 C203 148 180 172 150 172 C120 172 97 148 97 112Z';
  const marcas = (r.rayas ? ambos(F('M160 52 C176 58 186 80 190 106 C194 126 188 144 176 148 C164 142 158 118 158 98Z', '#3f3845')) : '')
    + (r.mancha ? F('M162 50 C190 50 210 78 206 116 C196 142 172 140 164 122 C156 100 154 70 162 50Z', tono(a.pelaje, -.45), mk ? .85 : .35) : '')
    + (r.mejilla && mk ? ambos(F('M152 172 C156 148 176 136 206 130 L206 176Z', r.mejilla)) : '')
    + (r.motas ? ambos([[190, 92], [182, 84], [194, 104]].map(([x, y]) => E(x, y, 3, 3, '#fff3df', 0)).join('')) : '');
  const orejaH = r.ore === undefined ? ambos(E(203, 124, 10, 13, a.piel) + L('M203 118 C207 121 206 127 202 129', tono(a.piel, -.35), 2.5)) : an ? '' : ambos(r.ore);
  const orejaA = an && !capu ? ambos(r.ore) : '';
  const cuello = r.cuello ? P('M108 178 C104 164 118 160 124 166 C130 156 142 158 150 164 C158 158 170 156 176 166 C182 160 196 164 192 178 C198 190 184 198 176 192 C168 202 156 200 150 194 C144 200 132 202 124 192 C116 198 102 190 108 178Z', tono(a.pelaje, .55)) : '';
  const capuT = capu ? P('M82 176 C70 90 96 30 150 24 C204 30 230 90 218 176 C206 196 178 200 150 200 C122 200 94 196 82 176Z', a.cabezaC) : '';
  const capuD = capu ? P('M82 176 C70 90 96 30 150 24 C204 30 230 90 218 176 C214 184 206 190 198 192 C212 150 206 86 150 72 C94 86 88 150 102 192 C94 190 86 184 82 176Z', a.cabezaC) + F('M206 70 C224 100 224 150 216 178 C212 184 206 188 201 190 C214 150 212 104 196 82Z', TINTA, .2) : '';
  const sinCuernos = a.cabeza === 'copa' || a.cabeza === 'casco';

  return `<svg class="avatar" viewBox="-40 -56 380 462" role="img" aria-label="Personaje">
<defs><clipPath id="${id}"><path d="${cab}"/></clipPath></defs>
<g stroke-linejoin="round" stroke-linecap="round">
<ellipse cx="150" cy="395" rx="86" ry="9" fill="${TINTA}" opacity=".28"/>
<g class="a-todo">
<g transform="translate(0 ${-dl})"><g class="a-resp">${alas}${cola ? `<g class="a-cola" style="transform-origin:166px 260px">${cola}</g>` : ''}${capa}</g></g>
${ambos(pierna)}
<g transform="translate(0 ${-dl})"><g class="a-resp">
${capuT}${pAtras}
${P('M136 158 h28 v24 q-14 10 -28 0Z', tono(c.cara, -.16))}
${ro.t}${ro.f}
${espejo(brazo(pB, arma))}${brazo(pL)}
${ro.sobre || ''}${broche}${cuello}
<g class="a-cabeza">
${orejaH}
${P(cab, c.cara)}
<g clip-path="url(#${id})">${marcas}<path d="M203 60 L212 180 L120 184 C170 172 196 140 190 84Z" fill="${TINTA}" opacity=".12"/>${F('M97 70 h106 v22 C180 82 120 82 97 92Z', TINTA, .1)}</g>
${cara(a, c, r)}
${pDelante}
${orejaA}
${r.cuernos && !sinCuernos && !capu ? ambos(r.cuernos) : ''}
${capuD}${tocado(a)}
</g></g></g></g></g></svg>`;
}

const azar = l => l[Math.floor(Math.random() * l.length)];
function aspectoAzar(raza, escena) {
  const o = k => azar(OPC[k])[0], fantasia = raza === 'sucubo';
  return { ...ASPECTO_BASE, raza: raza || azar(RAZAS).id, rasgo: o('rasgo'), pelaje: azar(PELAJES), cuerpo: o('cuerpo'), alto: o('alto'), pose: o('pose'),
    piel: raza === 'nosferatu' ? '#e9e1ea' : azar(fantasia ? PIELES.slice(7) : PIELES.slice(0, 6)), ojos: azar(['redondos', 'almendra', 'afilados', 'cansados']), ojosC: azar(IRIS), cejas: azar(['suaves', 'rectas', 'serias', 'gruesas']), boca: o('boca'),
    barba: Math.random() < .7 ? 'nada' : o('barba'), extra: Math.random() < .5 ? 'nada' : o('extra'), pelo: o('pelo'), peloC: azar(PELOS), ropa: o('ropa'), ropaA: azar(TELAS), ropaB: azar(TELAS), pant: azar(TELAS), botas: azar(['#8a5b3a', '#33303f', '#7c2f33']),
    cabeza: Math.random() < .55 ? 'nada' : o('cabeza'), cabezaC: azar(TELAS), capa: Math.random() < .6 ? 'nada' : o('capa'), capaC: azar(TELAS), escena: escena || azar(Object.keys(ESCENAS)) };
}
