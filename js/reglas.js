// Cálculos de la ficha. Un personaje guarda decisiones; todo lo demás se deduce aquí.

const bono = v => Math.floor((v - 10) / 2);
const con = n => (n < 0 ? '−' + -n : '+' + n);
const xpNivel = n => (n <= 5 ? 50 : n <= 10 ? 100 : 200);
// XP acumulada desde el nivel 1, como la muestra LyManager
const xpTotal = p => { let t = p.xp; for (let n = 1; n < p.nivel; n++) t += xpNivel(n); return t; };
const desdeXP = t => { let nivel = 1; while (t >= xpNivel(nivel) && nivel < 99) t -= xpNivel(nivel++); return { nivel, xp: t }; };
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ceros = l => Object.fromEntries(l.map(k => [k, 0]));

function personajeNuevo() {
  return {
    id: nuevoId(), act: Date.now(), nombre: '', raza: 'humano', mas: 'F', menos: 'S', nivel: 1, xp: 0,
    pts: ceros(STATS.map(s => s[0])), cls: ceros(CLASES.map(c => c.id)), hab: ceros(HABILIDADES.map(h => h[0])), habStat: {},
    trasfondo: null, pvBase: null, pvExtra: 0, dano: 0, dinero: null, moneda: 'BRX', otro: 0, items: [], arma: null, armadura: null,
    alinea: ['Legal', 'Empático'], origen: 'Megapoli', historia: '', extras: '', tiradas: [], asp: { ...ASPECTO_BASE },
  };
}
const razaDe = p => RAZAS.find(r => r.id === p.raza) || RAZAS[0];
const trasDe = p => TRASFONDOS.find(t => t.id === p.trasfondo);

function valor(p, s) {
  const r = razaDe(p), mas = r.mas === '*' ? p.mas : r.mas, menos = r.menos === '*' ? p.menos : r.menos;
  return 8 + p.pts[s] + (mas === s) - (menos === s) + CLASES.reduce((t, c) => t + (c.s === s ? p.cls[c.id] : 0), 0);
}
const sinClase = (p, s) => valor(p, s) - CLASES.reduce((t, c) => t + (c.s === s ? p.cls[c.id] : 0), 0); // no puede bajar de 1
const modBase = (p, s) => bono(valor(p, s));
const mod = (p, s) => modBase(p, s) + suma(p, 'stat', s); // con lo que aportan los objetos
const habil = (p, h) => p.hab[h] + (trasDe(p)?.h === h ? 1 : 0);
const statHab = (p, h) => p.habStat[h] || HABILIDADES.find(x => x[0] === h)[2];

const total = o => Object.values(o).reduce((a, b) => a + b, 0);
// puntos ganados menos gastados
const libres = p => ({
  pts: 32 + (p.nivel - 1) - total(p.pts),
  // como en LyManager: cada 5 y cada 3 niveles después del primero
  cls: 3 + Math.floor((p.nivel - 1) / 5) - total(p.cls),
  hab: 6 + Math.floor((p.nivel - 1) / 3) - total(p.hab),
});
const pvMax = p => Math.max(1, (p.pvBase ?? 10 + modBase(p, 'R')) + (p.nivel - 1) + (p.pvExtra || 0) + suma(p, 'pv'));
const pv = p => Math.max(0, pvMax(p) - p.dano);

const item = (p, id) => p.items.find(i => i.id === id);
const armaDe = p => item(p, p.arma), armaduraDe = p => item(p, p.armadura);
const mitig = p => Math.max(0, mod(p, 'R') + (armaduraDe(p)?.mit || 0) + suma(p, 'mit'));
const movimiento = p => Math.max(0, mod(p, 'A') + suma(p, 'mov'));

const claseMayor = p => CLASES.filter(c => p.cls[c.id]).sort((a, b) => p.cls[b.id] - p.cls[a.id]);
// Maestría: Berserker 4 con armas cuerpo a cuerpo, Soldado 4 con armas a distancia
const maestria = (p, a) => p.cls[a.k === 'melee' ? 'berserker' : 'soldado'] >= 4;

// "2d8" -> [2, 8]
const partes = d => d.split('d').map(Number);
// Nivel 4 de clase: d6 > d8 > d10 > d12 > d12 con ventaja
function dadoArma(p, a) {
  const [n, c] = partes(a.dado), sube = { 6: 8, 8: 10, 10: 12 };
  if (!maestria(p, a)) return { n, c, v: 0 };
  return c === 12 && n === 1 ? { n: 1, c: 12, v: 1 } : { n, c: sube[c] || c, v: 0 };
}
const textoDado = d => (d.v ? `2d${d.c} con ventaja` : `${d.n}d${d.c}`);

// Matriz de dominio: fila = nivel de Hechicero, columna = nivel del hechizo. 0 = sale solo, sin tirar
const MATRIZ = { 1: [12], 2: [10, 14], 3: [8, 12, 15], 4: [6, 10, 14, 16], 5: [0, 8, 12, 15, 18], 6: [0, 0, 10, 14, 16, 20] };
function cdMagia(p, nivelHechizo) {
  return MATRIZ[p.cls.hechicero]?.[nivelHechizo - 1] ?? 15;
}

// Espacios, como en LyManager: cada TIPO de objeto ocupa 1 (o lo que diga) sin importar la cantidad,
// cada moneda que tengas ocupa medio, y el límite es el valor de Fuerza.
const peso = i => i.esp ?? 1;
const tipo = i => `${i.mio || ''}|${i.n}`;
const carga = p => { const t = new Map(p.items.filter(i => i.cant > 0).map(i => [tipo(i), peso(i)])); return Math.round(([...t.values()].reduce((a, b) => a + b, 0) + ((p.dinero > 0) + (p.otro > 0)) * .5) * 100) / 100; };
const yaLleva = (p, x) => p.items.some(i => i.cant > 0 && tipo(i) === tipo(x));
const cargaMax = p => valor(p, 'F');

const d = c => 1 + Math.floor(Math.random() * c);
// modo: 1 ventaja, -1 desventaja. Devuelve los dados para dibujar y el que cuenta.
function tirarD20(modo) {
  if (!modo) { const v = d(20); return { v, dados: [{ c: 20, v }] }; }
  const a = d(20), b = d(20), v = modo > 0 ? Math.max(a, b) : Math.min(a, b);
  return { v, dados: [{ c: 20, v: a, no: a !== v }, { c: 20, v: b, no: b !== v || a === b }] };
}

function agregarItem(p, base, cant = 1) {
  const suelto = !EQUIPABLE.includes(base.k), ya = p.items.find(i => tipo(i) === tipo(base) && i.k === base.k && (suelto || (i.fig === base.fig && !i.kit === !base.kit)));
  if (ya) { ya.cant += cant; return ya; }
  const { p: precio, fam, niv, ...resto } = base, it = { id: nuevoId(), cant, k: 'util', ...resto, precio: precio || 0 };
  p.items.push(it); return it;
}

// Da el equipo del trasfondo; si se cambia de trasfondo, retira el anterior.
function darKit(p) {
  const t = trasDe(p); p.items = p.items.filter(i => !i.kit);
  if (!t) { p.arma = p.armadura = null; return; }
  const tienda = n => TIENDA.find(x => x.n === n);
  const a = agregarItem(p, { n: t.arma[0], k: t.arma[1], dado: '1d10', fig: t.arma[2], d: 'Arma de tu trasfondo.', kit: 1 });
  const m = agregarItem(p, { n: t.arm[0], k: 'armadura', mit: t.arm[1], d: 'Protección de tu trasfondo.', kit: 1 });
  p.arma = a.id; p.armadura = m.id;
  t.obj.forEach(([n, c]) => { agregarItem(p, { ...tienda(n), kit: 1 }, c); });
}

function ejemplo() {
  const p = personajeNuevo();
  Object.assign(p, { nombre: 'Ónix Valcárcel', raza: 'zorro', nivel: 3, xp: 30, trasfondo: 'cazarrecompensas', origen: 'Devise', dinero: 27, moneda: 'TKN', dano: 4, alinea: ['Ilegal', 'Empático'],
    pts: { F: 2, P: 9, R: 6, C: 4, I: 2, A: 7, S: 4 }, historia: 'Personaje de ejemplo. Puedes jugar con él, editarlo o borrarlo.' });
  p.cls.soldado = 3; Object.assign(p.hab, { investigacion: 2, sigilo: 2, persuasion: 2 });
  p.asp = { ...ASPECTO_BASE, raza: 'zorro', rasgo: 'marcado', pelaje: '#e07b32', pelo: 'melena', peloC: '#8d4f2a', ojos: 'almendra', ojosC: '#2f7d5b', boca: 'media', ropa: 'gabardina', ropaA: '#23625f', ropaB: '#7c2f33', cabeza: 'ala', cabezaC: '#7c2f33', pose: 'heroico', botas: '#33303f', pant: '#44406f', escena: 'devise' };
  darKit(p); agregarItem(p, TIENDA.find(x => x.n === 'Cigarros'), 3); agregarItem(p, TIENDA.find(x => x.n === 'Poción de vida nv. 1'), 2);
  p.pvBase = 10 + modBase(p, 'R');
  return p;
}

// Acepta fichas de versiones anteriores o códigos pegados: completa lo que falte y descarta lo raro.
function sanear(o) {
  if (!o || typeof o !== 'object' || !o.pts || !o.cls) return null;
  const b = personajeNuevo(), num = (v, m, M, x = 0) => (Number.isFinite(+v) && v !== null ? Math.min(M, Math.max(m, Math.trunc(+v))) : x), txt = (v, n) => String(v ?? '').slice(0, n);
  const mapa = (x, base, M, m = 0) => Object.fromEntries(Object.keys(base).map(k => [k, num(x?.[k], m, M)]));
  const p = { ...b, id: /^[a-z0-9]{6,24}$/.test(o.id) ? o.id : b.id, act: num(o.act, 0, 9e15, Date.now()), nombre: txt(o.nombre, 60), raza: RAZAS.some(r => r.id === o.raza) ? o.raza : 'humano',
    mas: NOMBRE_STAT[o.mas] ? o.mas : 'F', menos: NOMBRE_STAT[o.menos] ? o.menos : 'S', nivel: num(o.nivel, 1, 99, 1), xp: num(o.xp, 0, 99999), pts: mapa(o.pts, b.pts, 99, -7), cls: mapa(o.cls, b.cls, 6), hab: mapa(o.hab, b.hab, 5),
    trasfondo: TRASFONDOS.some(t => t.id === o.trasfondo) ? o.trasfondo : null, pvBase: o.pvBase == null ? null : num(o.pvBase, 1, 999, 10), pvExtra: num(o.pvExtra, -999, 999), dano: num(o.dano, 0, 9999), dinero: o.dinero == null ? null : num(o.dinero, 0, 9999999), moneda: o.moneda === 'TKN' ? 'TKN' : 'BRX', otro: num(o.otro, 0, 9999999),
    alinea: ALINEA.map((l, i) => (l.includes(o.alinea?.[i]) ? o.alinea[i] : l[0])), origen: LUGARES.includes(o.origen) ? o.origen : 'Megapoli', historia: txt(o.historia, 20000), extras: txt(o.extras, 20000) };
  for (const [h] of HABILIDADES) if (NOMBRE_STAT[o.habStat?.[h]]) p.habStat[h] = o.habStat[h];
  p.items = (Array.isArray(o.items) ? o.items : []).slice(0, 300).filter(i => i && i.n).map(i => ({ id: /^[a-z0-9]{6,24}$/.test(i.id) ? i.id : nuevoId(), cant: num(i.cant, 0, 99999, 1), precio: num(i.precio, 0, 999999), ...limpiarObjeto(i),
    ...(i.kit && { kit: 1 }), ...(i.on && { on: true }), ...(/^[a-z0-9]{6,24}$/.test(i.mio) && { mio: i.mio }) }));
  // las pociones de vida compradas antes curaban menos que en LyManager
  p.items.forEach(i => { const t = !i.mio && /^Poción de vida nv\. [1-6]$/.test(i.n) && TIENDA.find(x => x.n === i.n); if (t) Object.assign(i, { cura: t.cura, d: t.d, precio: t.p, dib: t.dib, col: t.col }); });
  p.items.forEach(i => { if (!i.mio && i.n === 'Rango táctico') i.d = TIENDA.find(x => x.n === i.n).d; });
  p.items.forEach(i => { if (['melee', 'rango'].includes(i.k) && !i.dado) i.dado = '1d10'; });
  p.arma = p.items.some(i => i.id === o.arma) ? o.arma : null; p.armadura = p.items.some(i => i.id === o.armadura) ? o.armadura : null;
  p.tiradas = (Array.isArray(o.tiradas) ? o.tiradas : []).slice(0, 20).map(t => ({ q: txt(t?.q, 60), t: num(t?.t, -999, 9999), x: txt(t?.x, 120), h: num(t?.h, 0, 9e15) }));
  for (const [k, v] of Object.entries(ASPECTO_BASE)) { const n = o.asp?.[k]; p.asp[k] = OPC[k] ? (OPC[k].some(x => x[0] === n) ? n : v) : typeof v === 'boolean' ? n !== false : v[0] === '#' ? (/^#[0-9a-f]{6}$/i.test(n) ? n : v) : k === 'escena' ? (ESCENAS[n] ? n : v) : v; }
  p.asp.raza = p.raza; return p;
}
