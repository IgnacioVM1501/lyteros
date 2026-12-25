// Objetos creados por quien juega: dibujos, tipos de efecto y su texto.
// Los pasivos cambian la ficha mientras el objeto funciona; los activos ocurren al usarlo.

const EFECTOS = [
  { t: 'stat', n: 'Bono a una estadística', k: 'stat', x: (e, s) => `${s} al bono de ${NOMBRE_STAT[e.k]}` },
  { t: 'hab', n: 'Bono a una habilidad', k: 'hab', x: (e, s) => `${s} a ${NOMBRE_HAB[e.k]}` },
  { t: 'acierto', n: 'Acierto con armas', x: (e, s) => `${s} al acierto con armas` },
  { t: 'dano', n: 'Daño con armas', x: (e, s) => `${s} al daño con armas` },
  { t: 'mit', n: 'Mitigación', x: (e, s) => `${s} de mitigación` },
  { t: 'pv', n: 'PV máximos', x: (e, s) => `${s} PV máximos` },
  { t: 'inic', n: 'Iniciativa', x: (e, s) => `${s} a la iniciativa` },
  { t: 'mov', n: 'Movimiento', x: (e, s) => `${s} casillas de movimiento` },
  { t: 'cura', n: 'Curar PV', usa: 1, x: e => `Cura ${dadoMas(e)} PV` },
  { t: 'hiere', n: 'Causar daño', usa: 1, x: e => `Causa ${dadoMas(e)} de daño` },
];
const EF = Object.fromEntries(EFECTOS.map(e => [e.t, e]));
const DADOS = ['1d4', '1d6', '1d8', '1d10', '1d12', '1d20', '2d4', '2d6', '2d8', '2d10', '2d12', '3d6', '3d8', '4d6', '5d10', '6d6'];
const dadoMas = e => (e.dado ? e.dado + (e.n ? ` ${e.n < 0 ? '−' : '+'} ${Math.abs(e.n)}` : '') : String(Math.max(0, e.n)));
const textoEfecto = e => EF[e.t].x(e, con(e.n));

const EQUIPABLE = ['melee', 'rango', 'armadura'];
const pasivos = i => (i.ef || []).filter(e => !EF[e.t].usa), activos = i => (i.ef || []).filter(e => EF[e.t].usa);
// ¿el objeto está haciendo efecto ahora?
const funciona = (p, i) => (EQUIPABLE.includes(i.k) ? p.arma === i.id || p.armadura === i.id : i.uso === 'activo' ? !!i.on : i.cant > 0);
const suma = (p, t, k) => p.items.reduce((s, i) => (i.ef && funciona(p, i) ? s + i.ef.reduce((a, e) => a + (e.t === t && (!k || e.k === k) ? e.n : 0), 0) : s), 0);

const COLORES = ['#d5344c', '#e2873b', '#e8c445', '#58a55c', '#35b5b0', '#3a7fc4', '#7d58c2', '#d9739b', '#8a5b3a', '#6f7885', '#f1ece6', '#3a3144'];
const DIBUJOS = {
  anillo: ['Anillo', c => `<circle cx="32" cy="40" r="15" fill="none" stroke="${TINTA}" stroke-width="12"/><circle cx="32" cy="40" r="15" fill="none" stroke="${LATON}" stroke-width="5.500"/>` + P('M32 5 L43 14 L38 26 H26 L21 14Z', c, 3.5) + F('M27 13 L32 8 L33 14Z', '#fff', .7)],
  amuleto: ['Amuleto', c => L('M13 7 C14 26 24 31 32 33 C40 31 50 26 51 7', TINTA, 8) + L('M13 7 C14 26 24 31 32 33 C40 31 50 26 51 7', LATON, 3) + E(32, 43, 13, 13, LATON, 3.5) + E(32, 43, 7, 7, c, 3) + E(30, 40, 2, 2, '#fff', 0)],
  frasco: ['Frasco', c => P('M26 10 h12 v13 l12 21 a8 8 0 0 1 -7 12 H21 a8 8 0 0 1 -7 -12 L26 23Z', '#e6f4f4', 3.5) + F('M21.500 36 H42.500 L47.500 45 a5.500 5.500 0 0 1 -5 9 H21.500 a5.500 5.500 0 0 1 -5 -9Z', c) + E(28, 46, 2.5, 2.5, '#fff', 0) + E(36, 42, 1.8, 1.8, '#fff', 0) + P('M23 5 h18 v7 h-18Z', MADERA, 3)],
  libro: ['Libro', c => P('M12 9 H48 a4 4 0 0 1 4 4 V55 H17 a5 5 0 0 1 -5 -5Z', c, 3.5) + P('M17 46 H52 V55 H17 a4.500 4.500 0 0 1 0 -9Z', '#fff3df', 3) + E(33, 27, 8, 8, LATON, 3) + L('M20 10 V45', tono(c, -.3), 3)],
  pergamino: ['Pergamino', c => P('M16 12 H48 V52 H16Z', '#f5e2ba', 3.5) + L('M23 23 H41 M23 30 H41 M23 37 H33', '#a98752', 2.5) + P('M11 7 H53 V16 H11Z M11 48 H53 V57 H11Z', '#dcbd80', 3.5) + E(41, 41, 6, 6, c, 3)],
  llave: ['Llave', c => P('M25 31 L31 25 L57 51 L51 57 L46 52 L41 57 L36 52 L41 47Z', c, 3.5) + E(20, 20, 13, 13, c, 3.5) + E(20, 20, 5, 5, TINTA, 0)],
  gema: ['Gema', c => P('M17 11 H47 L58 26 L32 57 L6 26Z', c, 3.5) + F('M17 11 L6 26 H22Z', '#fff', .45) + F('M42 26 H58 L32 57Z', TINTA, .18) + L('M6 26 H58 M22 26 L32 56 L42 26 L32 11 L22 26', TINTA, 2.5)],
  mascara: ['Máscara', c => P('M9 15 C22 8 42 8 55 15 C57 38 47 53 32 57 C17 53 7 38 9 15Z', c, 3.5) + F('M15 26 C20 20 26 22 28 28 C23 32 18 31 15 26Z M49 26 C44 20 38 22 36 28 C41 32 46 31 49 26Z', TINTA) + L('M23 42 C29 47 35 47 41 42', TINTA, 3)],
  guante: ['Guante', c => P('M20 57 V38 L10 28 a4.500 4.500 0 0 1 6 -7 L22 26 V13 a4 4 0 0 1 8 -1 V10 a4 4 0 0 1 8 0 V13 a4 4 0 0 1 8 1 V41 L44 57Z', c, 3.5) + L('M30 13 V28 M38 13 V28', TINTA, 2.5) + P('M18 47 H46 V56 H18Z', tono(c, -.3), 3)],
  bota: ['Bota', c => P('M19 7 H40 V33 C51 36 57 42 57 52 H19Z', c, 3.5) + P('M17 50 H58 V57 H17Z', tono(c, -.45), 3) + L('M20 15 H39', tono(c, .4), 3) + L('M31 25 H40 M31 32 H40', TINTA, 2.5)],
  reloj: ['Reloj', c => P('M27 5 H37 V15 H27Z', LATON, 3) + E(32, 36, 21, 21, c, 3.5) + E(32, 36, 14, 14, '#fff6e6', 3) + L('M32 27 V36 L39 40', TINTA, 3)],
  bomba: ['Bomba', c => L('M40 21 C44 10 52 14 54 7', TINTA, 7) + L('M40 21 C44 10 52 14 54 7', '#c98a3c', 3) + E(29, 39, 19, 19, c, 3.5) + P('M34 17 L45 24 L41 30 L30 23Z', '#8d8f9c', 3) + F('M17 34 a13 13 0 0 1 9 -9', '#fff', .55) + E(55, 7, 4, 4, '#ffd25a', 0)],
  engranaje: ['Engranaje', c => `<g transform="translate(32 32)">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a})">${P('M-6 -17 L-4.500 -27 H4.500 L6 -17Z', c, 3.5)}</g>`).join('')}</g>` + E(32, 32, 18, 18, c, 3.5) + E(32, 32, 7, 7, '#fff3df', 3.5)],
  comida: ['Comida', c => P('M8 38 C6 18 20 13 32 13 C44 13 58 18 56 38 C55 48 50 51 32 51 C14 51 9 48 8 38Z', c, 3.5) + L('M20 21 L25 32 M31 18 L36 30 M42 20 L47 31', tono(c, .5), 4)],
  pico: ['Pico', c => P('M29 16 L36 16 L37 57 L28 57Z', MADERA, 3.5) + P('M5 25 C16 7 48 7 59 25 C48 18 40 17 32 17 C24 17 16 18 5 25Z', c, 3.5) + P('M26 10 H39 V21 H26Z', tono(c, -.25), 3)],
  cofre: ['Cofre', c => P('M8 28 C8 12 18 10 32 10 C46 10 56 12 56 28Z', c, 3.5) + P('M8 27 H56 V54 H8Z', tono(c, -.15), 3.5) + P('M26 23 H38 V36 H26Z', LATON, 3) + E(32, 29, 2.5, 2.5, TINTA, 0)],
};
const dibujoObjeto = i => `<svg viewBox="0 0 64 64" class="mini-obj" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${DIBUJOS[i.dib][1](i.col || COLORES[0])}</g></svg>`;

const objetoNuevo = () => ({ id: nuevoId(), act: 0, n: '', k: 'util', dib: 'anillo', col: COLORES[0], fig: 'espada', dado: '1d10', b: 0, mit: 1, ef: [], uso: 'siempre', gasta: false, d: '', p: 0, esp: 1 });

// Campos de un objeto venga de donde venga (guardado, nube o código pegado): solo pasa lo que se reconoce.
function limpiarObjeto(o) {
  const num = (v, m, M, x = 0) => (Number.isFinite(+v) && v !== null ? Math.min(M, Math.max(m, Math.trunc(+v))) : x), txt = (v, n) => String(v ?? '').slice(0, n);
  const ef = (Array.isArray(o.ef) ? o.ef : []).slice(0, 12).filter(e => e && EF[e.t]).map(e => {
    const c = EF[e.t], r = { t: e.t, n: num(e.n, -99, 99) };
    if (c.k === 'stat') r.k = NOMBRE_STAT[e.k] ? e.k : 'F'; if (c.k === 'hab') r.k = NOMBRE_HAB[e.k] ? e.k : 'arcanos';
    if (c.usa && /^[1-9]d(4|6|8|10|12|20)$/.test(e.dado)) r.dado = e.dado;
    return r;
  });
  return {
    n: txt(o.n, 80), k: GRUPOS.some(g => g[0] === o.k) ? o.k : 'util', d: txt(o.d, 600),
    ...(/^[1-9]d(4|6|8|10|12|20)$/.test(o.dado) && { dado: o.dado }), ...(o.b && { b: num(o.b, -20, 20) }), ...(o.tac && { tac: 1 }), ...(o.mit && { mit: num(o.mit, 0, 20) }),
    ...(o.cura && { cura: num(o.cura, 0, 99) }), ...(o.vend && { vend: 1 }), ...(ARMAS[o.fig] && { fig: o.fig }), ...(DIBUJOS[o.dib] && { dib: o.dib }), ...(/^#[0-9a-f]{6}$/i.test(o.col) && { col: o.col }),
    ...(ef.length && { ef }), ...(o.uso === 'activo' && { uso: 'activo' }), ...(o.gasta && { gasta: true }), ...(o.esp != null && +o.esp !== 1 && { esp: Math.round(Math.min(20, Math.max(0, +o.esp || 0)) * 10) / 10 }),
  };
}
function sanearObjeto(o) {
  if (!o || typeof o !== 'object' || !/^[a-z0-9]{6,24}$/.test(o.id)) return null;
  const l = limpiarObjeto(o); if (!l.n.trim()) return null;
  return { ...l, id: o.id, act: Math.max(0, Math.trunc(+o.act) || 0), p: Math.min(999999, Math.max(0, Math.trunc(+(o.p ?? o.precio)) || 0)) };
}
// Lo que se copia a una mochila: sin los datos que no usa ese tipo de objeto.
function paraMochila(o) {
  const { id, act, ...r } = limpiarObjeto(o), arma = r.k === 'melee' || r.k === 'rango';
  if (!arma) { delete r.dado; delete r.b; delete r.fig; } else { delete r.dib; delete r.col; r.dado ||= '1d10'; }
  if (r.k !== 'armadura') delete r.mit; if (EQUIPABLE.includes(r.k)) { delete r.uso; delete r.gasta; }
  return { ...r, p: o.p || 0, mio: o.id };
}
