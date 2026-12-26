// Opciones del aspecto y paletas. El dibujo en acuarela se hace en pintor.js y lo coloca taller.js.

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
// trazos simples para los íconos de objetos
const P = (d, f, w = 4) => `<path d="${d}" fill="${f}" stroke="${TINTA}" stroke-width="${w}"/>`;
const L = (d, c = TINTA, w = 3.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const F = (d, f, o = 1) => `<path d="${d}" fill="${f}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const E = (x, y, rx, ry, f, w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${w ? ` stroke="${TINTA}" stroke-width="${w}"` : ''}/>`;
const MADERA = '#8a5a34', ACERO = '#cfd6dd', LATON = '#d9a441';

const ARMAS = Object.fromEntries(FIGURAS);
const dibujoArma = id => (ARMAS[id] ? `<img class="mini-arma" src="armas/${id}.webp" alt="" draggable="false">` : '');

// personaje completo y animado
const avatar = (asp, arma, guardar) => `<div class="avatar" role="img" aria-label="Personaje" data-p="${Taller.anota({ ...ASPECTO_BASE, ...asp }, arma, 'capas', guardar)}"></div>`;
// miniatura quieta: 'cara', 'raza', 'gorro' o 'prenda'
const miniatura = (asp, corte) => `<span class="avatar mini" aria-hidden="true" data-p="${Taller.anota({ ...ASPECTO_BASE, ...asp, alto: 'medio', pose: 'relajado', capa: 'nada' }, null, corte)}"></span>`;

const azar = l => l[Math.floor(Math.random() * l.length)];
function aspectoAzar(raza, escena) {
  const o = k => azar(OPC[k])[0], fantasia = raza === 'sucubo';
  return { ...ASPECTO_BASE, raza: raza || azar(RAZAS).id, rasgo: o('rasgo'), pelaje: azar(PELAJES), cuerpo: o('cuerpo'), alto: o('alto'), pose: o('pose'),
    piel: raza === 'nosferatu' ? '#e9e1ea' : azar(fantasia ? PIELES.slice(7) : PIELES.slice(0, 6)), ojos: azar(['redondos', 'almendra', 'afilados', 'cansados']), ojosC: azar(IRIS), cejas: azar(['suaves', 'rectas', 'serias', 'gruesas']), boca: o('boca'),
    barba: Math.random() < .7 ? 'nada' : o('barba'), extra: Math.random() < .5 ? 'nada' : o('extra'), pelo: o('pelo'), peloC: azar(PELOS), ropa: o('ropa'), ropaA: azar(TELAS), ropaB: azar(TELAS), pant: azar(TELAS), botas: azar(['#8a5b3a', '#33303f', '#7c2f33']),
    cabeza: Math.random() < .55 ? 'nada' : o('cabeza'), cabezaC: azar(TELAS), capa: Math.random() < .6 ? 'nada' : o('capa'), capaC: azar(TELAS), escena: escena || azar(Object.keys(ESCENAS)) };
}
