// Pantallas e interacción. Cada botón lleva data-a="acción" y las acciones viven en el objeto A.
{
  const $ = (s, r = document) => r.querySelector(s), app = $('#app'), hoja = $('#hoja');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DB = Almacen.datos;

  const TRAZOS = {
    ayuda: 'M8 9a4 4 0 1 1 5.500 3.700c-1 .5-1.500 1.200-1.500 2.300M12 19h.01',
    volver: 'M15 5l-7 7 7 7', martillo: 'M13 5l6 6M10.500 7.500l5-4.500 5 5-4.500 5zM12.500 9.500L4 18l2.500 2.500 8.500-8.500', mas: 'M12 5v14M5 12h14', menos: 'M5 12h14', cerrar: 'M6 6l12 12M18 6L6 18', menu: 'M5 12h.01M12 12h.01M19 12h.01',
    pincel: 'M4 20c4 1 6-1 6-4a3 3 0 0 0-5-1c-1 1 0 3-1 5zM9 13L19 3l3 3-10 10', ficha: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', hab: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.300l6.100-.7z',
    bolsa: 'M6 9h12l2 12H4zM8.500 9V7a3.500 3.500 0 0 1 7 0v2', poder: 'M13 2L5 14h6l-1 8 9-13h-6z', libro: 'M4 5c3-1.500 6-1 8 1 2-2 5-2.500 8-1v14c-3-1.500-6-1-8 1-2-2-5-2.500-8-1zM12 6v14',
    dado: 'M12 2l9 5.500v9L12 22l-9-5.500v-9zM12 7l5 8H7zM12 2v5M21 7.500L17 15M3 7.500L7 15', reglas: 'M12 4v16M5 20h14M5 8h14M5 8l-3 6h6zM19 8l-3 6h6z', pegar: 'M12 4v11M7 11l5 5 5-5M4 20h16', compartir: 'M12 16V4M7 8l5-5 5 5M4 14v6h16v-6', basura: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
    frasco: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9', escudo: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', caja: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8', deshacer: 'M4 9h10a6 6 0 0 1 0 12H8M8 5L4 9l4 4', editar: 'M4 20l1-5L16 4l4 4L9 19z',
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"${n === 'menu' ? ' style="stroke-width:4"' : ''}><path d="${TRAZOS[n]}"/></svg>`;
  const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const coma = n => String(n).replace('.', ',');
  const pips = (n, m) => `<span class="pips" role="img" aria-label="${n} de ${m}">${Array.from({ length: m }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const vars = id => { const c = ESCENAS[id].c; return Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(';'); };
  const pintarMundo = id => { document.documentElement.style.cssText = vars(id); $('meta[name=theme-color]').content = ESCENAS[id].c.panel; };
  const figura = p => armaDe(p)?.fig;
  const vibra = ms => { try { navigator.vibrate?.(ms); } catch { /* sin vibración */ } };

  let vista = {}, pestana = 'ficha', modo = 0, dist = 1, impacto = false, evento = null, tienda = 'melee', taller = null, borrador = null, pasoN = 0, cat = 'cuerpo', pila = [], girando = 0;
  const P0 = () => vista.p;
  const guardar = () => { if (vista.tipo === 'pj' && !vista.demo) Almacen.guardar(vista.p); };

  // ---------- avisos y hojas ----------
  let tAviso;
  function aviso(t, bt, f) {
    const e = $('#aviso'); e.textContent = t; clearTimeout(tAviso);
    if (bt) { const b = document.createElement('button'); b.className = 'bt'; b.textContent = bt; b.onclick = () => { e.classList.remove('on'); f(); }; e.append(b); }
    e.classList.add('on'); tAviso = setTimeout(() => e.classList.remove('on'), bt ? 6500 : 2800);
  }
  function abrir(t, html) {
    hoja.innerHTML = `<div class="dentro"><div class="titulo-hoja"><h2 id="hoja-t">${esc(t)}</h2><button class="redondo" data-a="cerrar" aria-label="Cerrar">${ic('cerrar')}</button></div>${html}</div>`;
    if (!hoja.open) hoja.showModal(); hoja.scrollTop = 0;
  }
  const cerrar = () => hoja.open && hoja.close();
  hoja.addEventListener('click', e => { if (e.target === hoja) cerrar(); });

  // ---------- el personaje reacciona ----------
  let tReac;
  function reaccion(c, ms = 900) {
    const a = $('.vivo'); if (!a) return;
    clearTimeout(tReac); a.classList.remove('golpe', 'feliz', 'cura', 'cambia'); void a.offsetWidth; a.classList.add(...c.split(' '));
    tReac = setTimeout(() => a.classList.remove('golpe', 'feliz', 'cura', 'cambia'), ms);
  }
  function redibujar(asp, arma, anima = true) { const a = $('.vivo'); if (a) Taller.cambia(a, avatar(asp, arma), () => anima && a.isConnected && reaccion('cambia', 450)); }
  function redibujarEscena(id) { const s = $('.ficha .escena-svg, .crear .escena-svg'); if (s) s.outerHTML = escena(id); pintarMundo(id); }

  // ---------- tiradas ----------
  let tRes;
  async function lanzar({ titulo, dados, total, detalle, cd, natural, boton }) {
    const t = $('#tirada'), r = $('#resultado'), c = ESCENAS[P0()?.asp?.escena || borrador?.asp.escena || 'megapoli'].c;
    clearTimeout(tRes); r.className = ''; r.style.visibility = ''; t.classList.add('on'); vibra(18);
    if (!await Dados.tirar($('#lienzo'), dados, c.acento, '#2a1830')) return;
    const ok = cd == null ? null : total >= cd, nat = natural === 20 ? 'Veinte natural. ' : natural === 1 ? 'Uno natural. ' : '';
    r.innerHTML = `<b>${total}</b><div><strong>${esc(titulo)}</strong>${nat || ok !== null ? `${nat}${ok === null ? '' : (ok ? 'Acierta' : 'Falla') + ` contra dificultad ${cd}.`}<br>` : ''}${esc(detalle)}${boton ? `<br><button class="bt" data-a="${boton[1]}" data-v="${boton[2] ?? ''}">${esc(boton[0])}</button>` : ''}</div>`;
    r.className = 'on ' + (natural === 20 || ok ? 'bien' : natural === 1 || ok === false ? 'mal' : '');
    if (natural === 20) { reaccion('feliz', 1100); vibra([30, 40, 60]); } else if (natural === 1) reaccion('golpe', 700);
    if (vista.tipo === 'pj') { const p = P0(); p.tiradas.unshift({ q: titulo, t: total, x: detalle, h: Date.now() }); p.tiradas.length = Math.min(20, p.tiradas.length); guardar(); if (pestana === 'historia') contenido(); }
    tRes = setTimeout(() => { t.classList.remove('on'); tRes = setTimeout(quitarTirada, boton ? 6500 : 3500); }, 1500);
  }
  function quitarTirada() { clearTimeout(tRes); $('#tirada').classList.remove('on'); $('#resultado').classList.remove('on'); }
  const textoModo = () => (modo > 0 ? ' con ventaja' : modo < 0 ? ' con desventaja' : '');
  function d20(titulo, suman, cd, boton) {
    const r = tirarD20(modo), t = r.v + suman.reduce((a, s) => a + s[1], 0);
    const det = `${r.v}${suman.map(([n, v]) => ` ${v < 0 ? '−' : '+'} ${Math.abs(v)} ${n}`).join('')}${textoModo()}`;
    const ok = cd == null || t >= cd;
    lanzar({ titulo, dados: r.dados, total: t, detalle: det, cd, natural: r.v, boton: (ok && boton) || (r.v === 20 && vista.tipo === 'pj' ? ['Era riesgo real: +20 XP', 'xp', 'critico'] : null) });
    if (modo) { modo = 0; document.querySelectorAll('[data-a=modo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === '0')); }
    return { t, v: r.v };
  }
  const objs = (p, t, k) => { const n = suma(p, t, k); return n ? [['de objetos', n]] : []; };
  function tirarDano(titulo, n, c, { v = 0, b = 0, tac = 0, extra = 0, stat }) {
    const p = P0(), m = mod(p, stat); let dados = [], det = '';
    if (v) { const x = d(c), y = d(c); dados = [{ c, v: x, no: x < y }, { c, v: y, no: y <= x }]; }
    else dados = Array.from({ length: n }, () => { let x = d(c); if (tac && x <= 2) { const y = d(c); det = ` (repitió un ${x})`; x = y; } return { c, v: x }; });
    const s = dados.filter(q => !q.no).reduce((a, q) => a + q.v, 0), min = DB.reglas.dano === 'minimo';
    const t = Math.max(0, (min ? Math.max(s, m) : s + m) + b + extra);
    lanzar({ titulo, dados, total: t, detalle: `${s}${det}${min ? `, mínimo ${Math.max(0, m)} por ${NOMBRE_STAT[stat]}` : ` ${m < 0 ? '−' : '+'} ${Math.abs(m)} ${NOMBRE_STAT[stat]}`}${b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b)} del arma` : ''}${extra ? ` ${extra < 0 ? '−' : '+'} ${Math.abs(extra)} de objetos` : ''}` });
  }
  const cdArma = a => (a.k === 'melee' ? 10 : Math.max(0, 10 + dist - (a.tac && DB.reglas.tactica === 'dif' ? 2 : 0)));
  const puños = { n: 'Sin arma', k: 'melee', dado: '1d4', d: '' };

  // ---------- piezas ----------
  const modoSeg = () => `<div class="seg" role="group" aria-label="Modo de tirada">${[[-1, 'Desventaja'], [0, 'Normal'], [1, 'Ventaja']].map(([v, n]) => `<button data-a="modo" data-v="${v}" aria-pressed="${modo === v}">${n}</button>`).join('')}</div>`;
  const subtitulo = p => [razaDe(p).n, claseMayor(p).map(c => `${c.n} ${p.cls[c.id]}`).join(' y ')].filter(Boolean).join(', ');
  const vial = p => `<button class="redondo" data-a="pv" data-v="-1" aria-label="Quitar 1 PV">${ic('menos')}</button><button class="vial ${pv(p) ? '' : 'cero'}" data-a="dano" aria-label="Vida: ${pv(p)} de ${pvMax(p)}. Recibir daño o curar" style="--v:${pv(p) / pvMax(p) * 100}%"><i></i><b>${pv(p)} <small>de ${pvMax(p)} PV</small></b></button><button class="redondo" data-a="pv" data-v="1" aria-label="Recuperar 1 PV">${ic('mas')}</button>`;

  // ---------- lista ----------
  function lista() {
    const l = Object.values(DB.pj).sort((a, b) => b.act - a.act);
    pintarMundo(l[0]?.asp.escena || 'megapoli'); document.title = 'Lyteros';
    const cab = `<header><h1>Lyteros</h1><claude-share></claude-share><button class="redondo" data-a="reglas" aria-label="Reglas de la mesa">${ic('reglas')}</button><button class="redondo" data-a="importar" aria-label="Traer un personaje">${ic('pegar')}</button><button class="redondo" data-a="guia" aria-label="Ver el recorrido">${ic('ayuda')}</button></header>`;
    if (!l.length) {
      app.innerHTML = `<main class="lista">${cab}<div class="vacio"><div class="escenario">${escena('megapoli')}<div class="actor vivo"></div></div><div class="texto"><strong>¿Quién eres en Lyteros?</strong><p class="suave">Elige tu raza, viste a tu personaje y juega con la ficha en la mano.</p><button class="bt fuerte" data-a="nuevo">Crear personaje</button><button class="bt" data-a="ejemplo">Probar con uno de ejemplo</button></div></div></main>`;
      const muta = () => { const r = azar(RAZAS).id; redibujar(aspectoAzar(r), azar(FIGURAS)[0]); };
      muta(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) girando = setInterval(() => { if (!Taller.pendientes()) muta(); }, 3400);
      return;
    }
    app.innerHTML = `<main class="lista">${cab}<div class="carril" tabindex="-1">${l.map(p => `<button class="carta" data-a="abrir" data-v="${p.id}" style="${vars(p.asp.escena)}"><div class="escenario">${escena(p.asp.escena)}<div class="actor ${pv(p) ? '' : 'ko'}">${avatar(p.asp, figura(p), true)}</div></div><div class="placa"><strong>${esc(p.nombre)}</strong><span>${esc(subtitulo(p))}, nivel ${p.nivel}${pv(p) ? '' : '. Sin vida'}</span><div class="barrita" role="img" aria-label="${pv(p)} de ${pvMax(p)} PV"><i style="width:${pv(p) / pvMax(p) * 100}%"></i></div></div></button>`).join('')}
      <button class="carta nueva" data-a="nuevo" style="${vars('capstalia')}"><div class="escenario">${escena('capstalia')}<div class="actor">${avatar({ ...ASPECTO_BASE, pose: 'guardia', capa: 'larga', cabeza: 'ala' }, 'espada')}</div></div><div class="placa"><strong>Nuevo personaje</strong><span>${borrador ? 'Seguir con el que dejaste a medias' : 'Raza, clase, estadísticas y aspecto'}</span></div></button></div></main>`;
    const ob = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('quieto', !e.isIntersecting)), { root: $('.carril'), threshold: .15 });
    document.querySelectorAll('.carta').forEach(c => ob.observe(c));
  }

  // ---------- ficha ----------
  function ficha() {
    const p = P0(); pintarMundo(p.asp.escena); document.title = 'Lyteros';
    app.innerHTML = `<main class="ficha"><div class="escenario">${escena(p.asp.escena)}<div class="actor vivo ${pv(p) ? '' : 'ko'}">${avatar(p.asp, figura(p), true)}</div><div class="sobre"><button class="redondo" data-a="inicio" aria-label="Volver a personajes">${ic('volver')}</button><span class="fila"><button class="redondo" data-a="aspecto" aria-label="Cambiar aspecto">${ic('pincel')}</button><button class="redondo" data-a="menu" aria-label="Más opciones">${ic('menu')}</button></span></div></div>
      <section class="panel"><div class="cabecera"><div><h1>${esc(p.nombre)}</h1><p>${esc(subtitulo(p))}${trasDe(p) ? `. ${esc(trasDe(p).n)}` : ''}</p></div><div class="nivel"><b id="nivel">${p.nivel}</b>nivel</div></div><div class="vida">${vial(p)}</div><div id="cont" role="tabpanel"></div></section>
      <nav class="pestanas" role="tablist">${[['ficha', 'Ficha', 'ficha'], ['habilidades', 'Habilidades', 'hab'], ['mochila', 'Mochila', 'bolsa'], ['grimorio', 'Grimorio', 'poder'], ['historia', 'Historia', 'libro']].map(([k, n, i]) => `<button role="tab" data-a="pestana" data-v="${k}" aria-selected="${pestana === k}">${ic(i)}${n}</button>`).join('')}</nav></main>`;
    contenido();
  }
  function contenido(anima) { $('#cont').innerHTML = `<div class="${anima ? 'cont' : ''}">${T[pestana](P0())}</div>`; }
  function refrescarVida() {
    const p = P0(), v = $('.vial'); if (!v) return;
    v.style.setProperty('--v', pv(p) / pvMax(p) * 100 + '%'); $('b', v).innerHTML = `${pv(p)} <small>de ${pvMax(p)} PV</small>`;
    v.setAttribute('aria-label', `Vida: ${pv(p)} de ${pvMax(p)}. Recibir daño o curar`); v.classList.toggle('cero', !pv(p)); $('.vivo').classList.toggle('ko', !pv(p));
  }

  // objetos que están haciendo efecto ahora mismo
  const marcha = p => { const l = p.items.filter(i => funciona(p, i) && (pasivos(i).length || i.on)); return l.length ? `<h2>Efectos en marcha</h2>${l.map(i => `<button class="objeto" data-a="item" data-v="${i.id}">${dib(i)}<div><h3>${esc(i.n)}</h3><p>${pasivos(i).length ? pasivos(i).map(textoEfecto).join(', ') : esc(i.d || 'Efecto especial')}</p></div>${i.on ? '<span class="sello">Activo</span>' : ''}</button>`).join('')}` : ''; };
  const GLIFO = { armadura: 'escudo', alquimia: 'frasco', util: 'caja' };
  const dib = i => (i.fig ? dibujoArma(i.fig) : i.dib ? dibujoObjeto(i) : `<span class="glifo">${ic(GLIFO[i.k] || 'caja')}</span>`);
  const clases = p => {
    const L = libres(p).cls, cs = L > 0 ? CLASES : claseMayor(p), q = p.cls.alquimico;
    return `<div id="clases"><h2>Clases</h2>${L > 0 ? `<div class="puntos">Tienes ${L} punto${L > 1 ? 's' : ''} de clase. Cada uno sube también la estadística de esa clase.</div>` : ''}
      ${cs.length ? cs.map(c => { const n = p.cls[c.id]; return `<div class="clase"><h3 class="fila">${c.n}${pips(n, 6)}${L > 0 && n < 6 ? `<button class="paso" style="margin-left:auto" data-a="clsMas" data-v="${c.id}" aria-label="Subir ${c.n}">${ic('mas')}</button>` : ''}</h3>${[[3, c.h3], [6, c.h6]].map(([k, x]) => `<div class="poder ${n < k ? 'cerrado' : ''}"><div class="fila"><div><h3>${x[0]}${n < k ? `, desde nivel ${k}` : ''}</h3><p>${x[1]}</p></div>${c.id === 'comerciante' && k === 3 && n >= 3 ? '<button class="bt" data-a="negociar">Tirar</button>' : ''}</div></div>`).join('')}${n >= 4 && ['berserker', 'soldado'].includes(c.id) ? `<div class="poder"><h3>Maestría de arma</h3><p>Tu dado de daño sube un paso con armas ${c.id === 'soldado' ? 'a distancia' : 'cuerpo a cuerpo'}. La ficha ya lo aplica.</p></div>` : ''}</div>`; }).join('') : '<p class="suave">Aún no tienes niveles de clase.</p>'}</div>
      ${q ? `<h2>Tus pociones</h2><p class="suave">Efecto según tu nivel de Alquímico (${q}).</p>${[['Curación', `Cura ${q * 2 + 2} PV.`], ['Estadística', `+${q} al bonificador que elijas.`], ['Veneno', `−${q} PV por ronda.`], ['Ácido', `−${q} a la armadura.`], ['Fuego', `d10 + ${q} de daño.`]].map(([n, t]) => `<div class="poder"><div class="fila"><div><h3>${n}</h3><p>${t}</p></div>${n === 'Fuego' ? '<button class="bt" data-a="fuego">Tirar</button>' : ''}</div></div>`).join('')}` : ''}
      <button class="bt linea ancho" style="margin-top:14px" data-a="editar">${ic('editar')}Editar raza, clases y estadísticas</button>`;
  };
  const T = {
    ficha(p) {
      const L = libres(p), a = armaDe(p) || puños, dd = dadoArma(p, a), st = a.k === 'melee' ? 'F' : 'P', ar = armaduraDe(p), falta = xpNivel(p.nivel), listo = p.xp >= falta;
      const cig = p.items.find(i => i.n === 'Cigarros' && i.cant > 0), bz = p.cls.berserker >= 3 && a.k === 'melee';
      const avisos = [L.pts > 0 && `${L.pts} de estadística: toca un medallón`, L.hab > 0 && `${L.hab} de habilidad`, L.cls > 0 && `${L.cls} de clase`].filter(Boolean);
      return `${modoSeg()}
        ${pv(p) ? '' : `<div class="puntos"><span>${esc(p.nombre)} murió.</span><button class="bt" data-a="revivir">Revivir</button></div>`}
        ${listo ? `<div class="puntos"><span>Tienes ${p.xp} XP. Alcanza para el nivel ${p.nivel + 1}.</span><button class="bt" data-a="subir">Subir a nivel ${p.nivel + 1}</button></div>` : ''}
        ${avisos.length ? `<div class="puntos"><span>Puntos por repartir: ${avisos.join('; ')}.</span><span class="fila envuelve">${L.hab > 0 ? '<button class="bt" data-a="pestana" data-v="habilidades">Ir a habilidades</button>' : ''}${L.cls > 0 ? '<button class="bt" data-a="irClases">Ir a clases</button>' : ''}${L.pts > 0 ? `<button class="bt" data-a="gastar">${vista.gasta ? 'Volver a tirar dados' : 'Repartir ahora'}</button>` : ''}</span></div>` : ''}
        <div class="meds">${STATS.map(([s, n]) => `<button class="med ${vista.gasta && L.pts > 0 ? 'puede' : ''}" data-a="stat" data-v="${s}" aria-label="${vista.gasta && L.pts > 0 ? 'Subir' : 'Tirar'} ${n}, valor ${valor(p, s)}, bono ${con(mod(p, s))}" title="${n}"><b>${s}</b><span class="${suma(p, 'stat', s) ? 'tocado' : ''}">${con(mod(p, s))}</span><small>${valor(p, s)}</small></button>`).join('')}</div>
        <h2>Combate</h2>
        <div class="arma-caja"><div class="fila">${a.fig ? dibujoArma(a.fig) : ''}<div style="flex:1"><h3>${esc(a.n)}</h3><p class="suave">${impacto && bz ? 'Impacto violento: d20 con ventaja' : textoDado(dd)}${a.b ? ' + ' + a.b : ''}, ${NOMBRE_STAT[st]} ${con(mod(p, st))}</p></div></div>
          ${a.k === 'rango' ? `<div class="fila"><div style="flex:1"><h3>A ${dist} casilla${dist === 1 ? '' : 's'}</h3><p class="suave">Dificultad ${cdArma(a)}</p></div><button class="paso" data-a="dist" data-v="-1" data-rep aria-label="Más cerca">${ic('menos')}</button><button class="paso" data-a="dist" data-v="1" data-rep aria-label="Más lejos">${ic('mas')}</button></div>` : ''}
          ${bz ? `<button class="interruptor" role="switch" aria-checked="${impacto}" data-a="impacto">Impacto violento<i></i></button>` : ''}
          <div class="fila"><button class="bt fuerte" data-a="atacar">Atacar</button><button class="bt linea" data-a="danoArma">Tirar daño</button></div></div>
        <div class="tira"><div><h3>Iniciativa</h3><p>${DB.reglas.inic === 'fija' ? 'Fija: tu valor de Agilidad' : `1d20 ${con(mod(p, 'A'))} Agilidad${suma(p, 'inic') ? `, ${con(suma(p, 'inic'))} de objetos` : ''}`}</p></div>${DB.reglas.inic === 'fija' ? `<span class="precio">${valor(p, 'A') + suma(p, 'inic')}</span>` : '<button class="bt" data-a="inic">Tirar</button>'}</div>
        <div class="tira"><div><h3>Mitigación ${mitig(p)}</h3><p>Resistencia ${con(mod(p, 'R'))}${ar ? `, ${esc(ar.n)} +${ar.mit || 0}` : ', sin armadura'}${suma(p, 'mit') ? `, objetos ${con(suma(p, 'mit'))}` : ''}</p></div><button class="bt" data-a="dano">Recibir daño</button></div>
        <div class="tira"><div><h3>Descanso</h3><p>Dormir devuelve todos los PV</p></div><button class="bt" data-a="dormir">Dormir</button></div>
        <div class="tira"><div><h3>Movimiento ${movimiento(p)}</h3><p>Casillas por turno, según Agilidad${suma(p, 'mov') ? ` y objetos (${con(suma(p, 'mov'))})` : ''}</p></div></div>
        ${marcha(p)}
        <h2>Experiencia</h2><p>${p.xp} de ${falta} XP para el nivel ${p.nivel + 1}</p><div class="xp" style="--v:${Math.min(100, p.xp / falta * 100)}%"><i></i></div>
        <div class="cuatro">${[['combate', 'Combate', 20], ['mision', 'Misión', 50], ['hito', 'Hito', 50], ['critico', 'Crítico', 20]].map(([k, n, x]) => `<button class="bt" data-a="xp" data-v="${k}">${n} +${x}</button>`).join('')}</div>
        ${evento && cig ? `<button class="bt linea ancho" style="margin-top:8px" data-a="fumar">Fumar un cigarro: +${evento === 'combate' ? 2 : 5} XP (quedan ${cig.cant})</button>` : ''}
        <label class="xp-total"><span>XP acumulada</span><input class="cuantos" id="xp-total" type="number" inputmode="numeric" min="0" max="9999" value="${xpTotal(p)}"></label>
        ${clases(p)}`;
    },
    habilidades(p) {
      const L = libres(p).hab;
      return `${modoSeg()}${L > 0 ? `<div class="puntos">Tienes ${L} punto${L > 1 ? 's' : ''} de habilidad. Súmalos con el botón +.</div>` : ''}
        <div class="habs">${HABILIDADES.map(([h, n]) => { const s = statHab(p, h), v = habil(p, h); return `<div class="habf"><select data-c="habStat" data-v="${h}" aria-label="Estadística para ${n}">${STATS.map(([k, nn]) => `<option value="${k}" ${k === s ? 'selected' : ''} label="${k}">${nn}</option>`).join('')}</select><button class="hab" data-a="hab" data-v="${h}" aria-label="Tirar ${n}, ${con(mod(p, s) + v + suma(p, 'hab', h))}">${n}${v ? pips(v, Math.max(5, v)) : ''}<b class="${suma(p, 'hab', h) || suma(p, 'stat', s) ? 'tocado' : ''}">${con(mod(p, s) + v + suma(p, 'hab', h))}</b></button>${L > 0 && p.hab[h] < 5 ? `<button class="paso" data-a="habMas" data-v="${h}" aria-label="Subir ${n}">${ic('mas')}</button>` : ''}</div>`; }).join('')}</div>
        <p class="suave" style="margin-top:14px">Cada tirada suma el bono de la estadística de la izquierda. Cámbiala si tu GM pide otra.</p>`;
    },
    mochila(p) {
      return `<div class="dinero"><input id="dinero" data-c="dinero" type="number" inputmode="numeric" min="0" aria-label="Dinero" value="${p.dinero ?? 0}"><button class="bt" data-a="moneda" aria-label="Moneda: ${p.moneda}. Cambiar a la otra bolsa">${p.moneda}</button><button class="paso" data-a="dinero" data-v="-1" data-rep aria-label="Gastar 1">${ic('menos')}</button><button class="paso" data-a="dinero" data-v="1" data-rep aria-label="Recibir 1">${ic('mas')}</button></div>
        ${p.otro ? `<p class="suave otra-bolsa">También tienes ${p.otro} ${p.moneda === 'BRX' ? 'TKN' : 'BRX'}</p>` : ''}
        <p class="carga ${carga(p) > cargaMax(p) ? 'pasado' : ''}"><span>Espacios ${coma(carga(p))} de ${cargaMax(p)}</span><i><u style="width:${Math.min(100, carga(p) / cargaMax(p) * 100)}%"></u></i></p>
        <div class="equipo">${[['arma', 'Arma', ['melee', 'rango']], ['armadura', 'Armadura', ['armadura']]].map(([k, n, ks]) => { const u = item(p, p[k]); return `<label>${u ? dib(u) : `<span class="glifo">${ic(k === 'arma' ? 'ficha' : 'escudo')}</span>`}<span>${n}</span><select data-c="equipo" data-v="${k}"><option value="">Ninguna</option>${p.items.filter(i => ks.includes(i.k)).map(i => `<option value="${i.id}" ${p[k] === i.id ? 'selected' : ''}>${esc(i.n)}</option>`).join('')}</select></label>`; }).join('')}</div>
        ${p.items.length ? '' : '<p class="suave" style="margin:22px 0">Tu mochila está vacía. Compra algo en la tienda o crea tu propio objeto.</p>'}
        ${GRUPOS.map(([g, n]) => { const l = p.items.filter(i => i.k === g); return l.length ? `<h2>${n}</h2>${l.map(i => `<button class="objeto ${i.cant || i.on ? '' : 'agotado'}" data-a="item" data-v="${i.id}">${dib(i)}<div><h3>${esc(i.n)}${i.cant > 1 || (!i.cant && !i.on) ? ` × ${i.cant}` : ''}</h3><p>${resumen(i)}</p></div>${p.arma === i.id || p.armadura === i.id ? '<span class="sello">En uso</span>' : i.on ? '<span class="sello">Activo</span>' : ''}</button>`).join('')}` : ''; }).join('')}
        <div class="fila pegado"><button class="bt fuerte" data-a="crearObjeto">${ic('martillo')}Crear</button><button class="bt" data-a="tienda">${ic('bolsa')}Tienda</button></div>`;
    },
    grimorio(p) {
      const h = p.cls.hechicero, b = norm(vista.hechizo || '');
      const lista = (T, o) => [1, 2, 3, 4, 5, 6].flatMap(n => T[n].map(([nom, dn, tx], i) => (b && !norm(nom + ' ' + tx).includes(b) ? '' : `<div class="poder ${n > h ? 'cerrado' : ''}"><div class="fila"><div><h3>${nom}</h3><p>Nivel ${n}. ${tx}</p></div>${n > h ? `<span class="traba">Hechicero ${n}</span>` : `<button class="bt" data-a="hechizo" data-v="${o}-${n}-${i}" aria-label="Lanzar ${nom}">${DB.reglas.magia !== 'tabla' ? 'Lanzar' : cdMagia(p, n) ? 'CD ' + cdMagia(p, n) : 'Automático'}</button>`}</div></div>`))).join('');
      const nada = '<p class="suave">Ningún hechizo coincide con tu búsqueda.</p>';
      return `<input class="buscar" id="hechizo" type="search" autocomplete="off" placeholder="Buscar por nombre o descripción" aria-label="Buscar hechizos" value="${esc(vista.hechizo || '')}">
        ${h ? modoSeg() : '<p class="suave" style="margin-top:12px">Necesitas niveles de Hechicero para lanzar. Cada nivel desbloquea los hechizos de ese nivel.</p>'}
        <h2>Magia común</h2>${lista(HECHIZOS, 'c') || nada}<h2>Artes oscuras</h2><p class="suave">Ilegales en varias ciudades.</p>${lista(OSCUROS, 'o') || nada}`;
    },
    historia(p) {
      const t = trasDe(p);
      return `${t ? `<div class="detalle"><h3>${t.n}: ${t.r[0]}</h3><p>${t.r[1]}</p></div>` : ''}
        <div class="fila">${ALINEA.map((l, i) => `<label class="campo" style="flex:1"><span>${i ? 'Moral' : 'Ley'}</span><select data-c="alinea" data-v="${i}">${l.map(o => `<option ${p.alinea[i] === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`).join('')}</div>
        <label class="campo"><span>Origen</span><select data-c="origen">${LUGARES.map(o => `<option ${p.origen === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
        <label class="campo"><span>Historia del personaje</span><textarea data-c="historia" id="historia" placeholder="De dónde viene, qué busca, a quién le debe dinero">${esc(p.historia)}</textarea></label>
        <label class="campo"><span>Extras, habilidades especiales y modificadores</span><textarea data-c="extras" id="extras" placeholder="Ventajas, habilidades especiales de raza o clase, notas">${esc(p.extras)}</textarea></label>
        <h2>Últimas tiradas</h2>${p.tiradas.length ? `<ul class="registro">${p.tiradas.map(x => `<li><b>${x.t}</b><div><h3>${esc(x.q)}</h3><span>${esc(x.x)}</span></div></li>`).join('')}</ul>` : '<p class="suave">Aquí quedan tus últimas 20 tiradas.</p>'}`;
    },
  };
  const resumen = i => [i.dado && `${i.dado}${i.b ? ` ${i.b < 0 ? '−' : '+'} ${Math.abs(i.b)}` : ''}${i.tac ? ', táctica' : ''}`, i.mit && `Mitiga ${i.mit}`, ...(i.ef || []).map(textoEfecto)].filter(Boolean).join(', ') || esc(i.d || 'Sin descripción');

  // ---------- creación ----------
  const PASOS = ['Raza', 'Clases', 'Estadísticas', 'Trasfondo', 'Habilidades', 'Aspecto', 'Nombre'];
  const guardaBorrador = () => { if (vista.tipo !== 'nuevo') return; try { localStorage.setItem('lyteros.borrador', JSON.stringify(borrador)); } catch { /* sin permiso */ } };
  function crear() {
    const p = borrador, solo = vista.tipo === 'aspecto'; pintarMundo(p.asp.escena); document.title = 'Lyteros';
    app.innerHTML = `<main class="crear ficha"><div class="escenario">${escena(p.asp.escena)}<div class="actor vivo">${avatar(p.asp, figura(p), true)}</div><div class="sobre"><button class="redondo" data-a="salir" aria-label="Salir sin terminar">${ic('cerrar')}</button><span class="fila" id="extra-editor"></span></div></div><section class="panel" id="paso"></section><div class="barra" id="barra"></div></main>`;
    if (solo) pasoN = 5; paso();
  }
  function paso(anima) {
    const p = borrador, solo = vista.tipo === 'aspecto', y = scrollY, ult = pasoN === 6; $('.crear').classList.toggle('editando', pasoN === 5); $('.crear .actor').classList.toggle('cerca', pasoN === 5 && ['cara', 'pelo', 'cabeza'].includes(cat));
    $('#paso').innerHTML = `${solo ? '' : `<div class="progreso">${PASOS.map((n, i) => `<button data-a="irPaso" data-v="${i}" class="${i < pasoN ? 'ya' : ''}" ${i === pasoN ? 'aria-current="step"' : ''} aria-label="Paso ${i + 1}: ${n}"></button>`).join('')}</div>`}<div class="${anima ? 'cont' : ''}">${S[pasoN](p)}</div>`;
    $('#barra').innerHTML = solo ? '<button class="bt fuerte" data-a="listoAspecto">Guardar aspecto</button>' : `${pasoN ? '<button class="bt" data-a="irPaso" data-v="' + (pasoN - 1) + '">Atrás</button>' : ''}<button class="bt fuerte" data-a="${ult ? 'terminar' : 'irPaso'}" data-v="${pasoN + 1}">${ult ? (vista.tipo === 'editar' ? 'Guardar cambios' : 'Crear personaje') : 'Seguir: ' + PASOS[pasoN + 1].toLowerCase()}</button>`;
    $('#extra-editor').innerHTML = pasoN === 5 ? `<button class="redondo" data-a="deshacer" aria-label="Deshacer" ${pila.length ? '' : 'disabled'}>${ic('deshacer')}</button><button class="redondo" data-a="azar" aria-label="Aspecto al azar">${ic('dado')}</button>` : '';
    if (!anima) scrollTo(0, y); guardaBorrador();
  }
  const resta = (n, t, x = '') => `<div class="resta" role="status"><b>${n}</b><span>${t}</span>${x}</div>`;
  const masMenos = (a, k, n, puedeMenos, puedeMas) => `<button class="paso" data-a="${a}" data-v="${k}" data-n="-1" data-rep aria-label="Quitar a ${n}" ${puedeMenos ? '' : 'disabled'}>${ic('menos')}</button>`.concat('|', `<button class="paso" data-a="${a}" data-v="${k}" data-n="1" data-rep aria-label="Sumar a ${n}" ${puedeMas ? '' : 'disabled'}>${ic('mas')}</button>`).split('|');
  const S = [
    p => {
      const r = razaDe(p), opc = (k, no) => STATS.map(([s, n]) => `<option value="${s}" ${p[k] === s ? 'selected' : ''} ${p[no] === s ? 'disabled' : ''}>${n}</option>`).join('');
      return `<h1>¿De qué raza eres?</h1><p>Define tu cuerpo y dos de tus estadísticas.</p>
        <div class="detalle"><h3>${r.n}</h3><p>${r.d}</p>${r.mas === '*' ? `<div class="fila"><label class="campo"><span>+1 en</span><select data-c="mas">${opc('mas', 'menos')}</select></label><label class="campo"><span>−1 en</span><select data-c="menos">${opc('menos', 'mas')}</select></label></div>` : r.mas ? `<div class="bonos"><span>+1 ${NOMBRE_STAT[r.mas]}</span><span>−1 ${NOMBRE_STAT[r.menos]}</span></div>` : ''}</div>
        <div class="caras">${RAZAS.map(x => `<button class="cara" data-a="raza" data-v="${x.id}" aria-pressed="${x.id === p.raza}">${miniatura({ ...p.asp, raza: x.id, piel: x.id === p.raza ? p.asp.piel : pielDe(x.id, p.asp.piel), pelaje: x.id === p.raza ? p.asp.pelaje : pelajeDe(x.id), cabeza: 'nada', barba: 'nada' }, 'raza')}${x.n.replace(/^Dawag (.)/, (m, c) => c.toUpperCase())}</button>`).join('')}</div>`;
    },
    p => {
      const l = libres(p).cls;
      return `<h1>¿Qué sabes hacer?</h1><p>Reparte 3 niveles. Cada uno suma 1 a la estadística de su clase; con 3 en la misma desbloqueas su habilidad.</p>${resta(l, l === 1 ? 'nivel de clase por repartir' : 'niveles de clase por repartir')}
        ${CLASES.map(c => { const n = p.cls[c.id], [a, b] = masMenos('cls', c.id, c.n, n > 0, l > 0 && n < 6); return `<div class="reparte"><span class="letra">${c.s}</span><div><h3>${c.n}</h3><p>${n >= 3 ? `${c.h3[0]}: ${c.h3[1]}` : c.d}</p></div>${a}<div class="num"><b>${n}</b></div>${b}</div>`; }).join('')}`;
    },
    p => {
      const l = libres(p).pts;
      return `<h1>Estadísticas</h1><p>Todas parten en 8, y puedes bajar una para subir otra. El número chico es el bono que sumas a tus dados.</p>${resta(l, l === 1 ? 'punto por repartir' : 'puntos por repartir', '<button class="bt" data-a="reparto">Repartir por mí</button>')}
        ${STATS.map(([s, n, t]) => { const [a, b] = masMenos('pts', s, n, sinClase(p, s) > 1, l > 0); return `<div class="reparte"><span class="letra">${s}</span><div><h3>${n}</h3><p>${t}</p></div>${a}<div class="num"><b>${valor(p, s)}</b><small>${con(modBase(p, s))}</small></div>${b}</div>`; }).join('')}`;
    },
    p => `<h1>¿De dónde vienes?</h1><p>Tu trasfondo trae equipo, un punto de habilidad y un talento propio.</p>${TRASFONDOS.map(t => `<button class="tras" data-a="tras" data-v="${t.id}" aria-pressed="${p.trasfondo === t.id}">${dibujoArma(t.arma[2])}<div><h3>${t.n}</h3><p>${p.trasfondo === t.id ? `${t.r[0]}: ${t.r[1]} Llevas ${t.arma[0].toLowerCase()}, ${t.arm[0].toLowerCase()} (mitiga ${t.arm[1]}) y ${t.obj.map(([n, c]) => (c > 1 ? c + ' ' : '') + n.toLowerCase()).join(', ')}.` : `+1 ${NOMBRE_HAB[t.h]}. ${t.r[0]}.`}</p></div></button>`).join('')}`,
    p => {
      const l = libres(p).hab, t = trasDe(p);
      return `<h1>Habilidades</h1><p>Hasta 5 puntos en cada una.${t ? ` Por ser ${t.n.toLowerCase()} ya tienes +1 en ${NOMBRE_HAB[t.h]}.` : ''}</p>${resta(l, l === 1 ? 'punto por repartir' : 'puntos por repartir')}
        ${HABILIDADES.map(([h, n]) => { const [a, b] = masMenos('habP', h, n, p.hab[h] > 0, l > 0 && p.hab[h] < 5); return `<div class="reparte"><div><h3>${n}</h3><p>${NOMBRE_STAT[statHab(p, h)]} ${con(mod(p, statHab(p, h)))}</p></div>${a}<div class="num"><b>${habil(p, h)}</b></div>${b}</div>`; }).join('')}`;
    },
    p => editor(p),
    p => `<h1>¿Cómo te llamas?</h1><p>Con esto queda lista tu ficha.</p>
      <label class="campo"><span>Nombre</span><input id="nombre" data-c="nombre" maxlength="60" autocomplete="off" value="${esc(p.nombre)}" placeholder="Nombre del personaje"></label>
      <label class="campo"><span>Origen</span><select data-c="origen">${LUGARES.map(o => `<option ${p.origen === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
      <div class="fila">${ALINEA.map((l, i) => `<label class="campo" style="flex:1"><span>${i ? 'Moral' : 'Ley'}</span><select data-c="alinea" data-v="${i}">${l.map(o => `<option ${p.alinea[i] === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`).join('')}</div>
      ${vista.tipo === 'nuevo' ? `<div class="tira"><div><h3>${p.dinero == null ? 'Dinero inicial' : `Partes con ${p.dinero} ${p.moneda}`}</h3><p>1d20 ${con(mod(p, 'S'))} Suerte</p></div>${p.dinero == null ? '<button class="bt" data-a="tirarDinero">Tirar</button>' : ''}</div>` : ''}
      <div class="detalle" style="margin-top:12px"><h3>${esc(subtitulo(p))}</h3><p>${10 + modBase(p, 'R')} PV, mitigación ${mitig(p)}. ${STATS.map(([s]) => `${s} ${con(mod(p, s))}`).join(', ')}.</p>${pendientes(p)}</div>`,
  ];
  function pendientes(p) { const l = libres(p), x = [l.cls > 0 && `${l.cls} de clase`, l.pts > 0 && `${l.pts} de estadística`, l.hab > 0 && `${l.hab} de habilidad`].filter(Boolean); return x.length ? `<p style="margin-top:8px"><strong>Te faltan puntos: ${x.join(', ')}.</strong> Puedes repartirlos después, desde la ficha.</p>` : ''; }
  const pielDe = (r, x) => (r === 'sucubo' ? '#d9685f' : r === 'nosferatu' ? '#e9e1ea' : PIELES.indexOf(x) > 5 || x === '#e9e1ea' ? '#eab995' : x);
  const pelajeDe = r => ({ zorro: '#e07b32', rata: '#a3a0a8', tejon: '#5a4a4f', murcielago: '#5a4a4f', capibara: '#8a5a3c', cabra: '#f2ead9', ciervo: '#b9854f', polilla: '#d8b888', conejo: '#f2ead9', topo: '#5a4a4f', caballo: '#8a5a3c' }[r] || '#b9854f');

  // ---------- editor de aspecto ----------
  const CATS = [['cuerpo', 'Cuerpo'], ['cara', 'Cara'], ['pelo', 'Pelo'], ['ropa', 'Ropa'], ['cabeza', 'Cabeza'], ['capa', 'Capa'], ['escena', 'Ciudad']];
  function editor(p) {
    const a = p.asp, an = esAnimal(a.raza), ala = ['sucubo', 'pixie', 'polilla', 'murcielago'].includes(a.raza);
    const chips = (t, k) => `<p class="grupo">${t}</p><div class="chips">${OPC[k].map(([v, n]) => `<button data-a="asp" data-k="${k}" data-v="${v}" aria-pressed="${a[k] === v}">${n}</button>`).join('')}</div>`;
    const col = (t, k, l) => `<p class="grupo">${t}</p><div class="muestras">${l.map((c, i) => `<button style="--c:${c}" data-a="asp" data-k="${k}" data-v="${c}" aria-pressed="${a[k] === c}" aria-label="${t} ${i + 1}"></button>`).join('')}</div>`;
    const dib = (k, caja, extra = {}, cl = '') => `<div class="caras">${OPC[k].map(([v, n]) => `<button class="cara ${cl}" data-a="asp" data-k="${k}" data-v="${v}" aria-pressed="${a[k] === v}">${miniatura({ ...a, ...extra, [k]: v }, caja)}${n}</button>`).join('')}</div>`;
    const C = {
      cuerpo: () => chips('Contextura', 'cuerpo') + chips('Altura', 'alto') + chips('Pose', 'pose') + (an ? chips('Rasgos', 'rasgo') : '') + (ala ? `<p class="grupo">Alas</p><div class="chips"><button data-a="asp" data-k="alas" data-v="true" aria-pressed="${a.alas}">Con alas</button><button data-a="asp" data-k="alas" data-v="false" aria-pressed="${!a.alas}">Sin alas</button></div>` : '') + col('Piel', 'piel', PIELES) + (an ? col('Pelaje', 'pelaje', PELAJES) : ''),
      cara: () => chips('Ojos', 'ojos') + col('Color de ojos', 'ojosC', IRIS) + chips('Cejas', 'cejas') + chips('Boca', 'boca') + chips('Barba', 'barba') + chips('Detalles', 'extra'),
      pelo: () => col('Color de pelo', 'peloC', PELOS) + '<p class="grupo">Peinado</p>' + dib('pelo', 'cara', { cabeza: 'nada', barba: 'nada', alas: false }),
      ropa: () => '<p class="grupo">Prenda</p>' + dib('ropa', 'prenda', { pelo: 'calvo', cabeza: 'nada', alas: false, barba: 'nada', extra: 'nada' }, 'bajo') + col('Color principal', 'ropaA', TELAS) + col('Color secundario', 'ropaB', TELAS) + col('Pantalón', 'pant', TELAS) + col('Botas', 'botas', TELAS),
      cabeza: () => dib('cabeza', 'gorro', { alas: false }) + col('Color', 'cabezaC', TELAS),
      capa: () => chips('Largo', 'capa') + col('Color', 'capaC', TELAS),
      escena: () => `<div class="vistas">${Object.entries(ESCENAS).map(([k, e]) => `<button class="vista mini" style="--p:${e.c.panel}" data-a="asp" data-k="escena" data-v="${k}" aria-pressed="${a.escena === k}">${escena(k)}<b>${e.n}</b></button>`).join('')}</div><p class="suave" style="margin-top:12px">La ciudad también cambia los colores de tu ficha.</p>`,
    };
    return `<h1>Tu aspecto</h1><div class="cats" role="group" aria-label="Partes del personaje">${CATS.map(([k, n]) => `<button data-a="cat" data-v="${k}" aria-pressed="${cat === k}">${n}</button>`).join('')}</div>${C[cat]()}`;
  }
  function cambiarAspecto(n) {
    const b = borrador; pila.push(b.asp); if (pila.length > 40) pila.shift();
    const esc0 = b.asp.escena, cx = $('.cats')?.scrollLeft; b.asp = n;
    if (n.escena !== esc0) redibujarEscena(n.escena); redibujar(n, figura(b)); paso(); if (cx) $('.cats').scrollLeft = cx;
  }

  // ---------- hojas ----------
  function hojaDano() {
    const p = P0();
    abrir('Daño y curación', `<div class="cantidad"><button class="paso" data-a="cant" data-v="-1" data-rep aria-label="Menos">${ic('menos')}</button><input id="cant" type="number" inputmode="numeric" min="0" max="999" value="${vista.cant ?? 5}" aria-label="Cantidad"><button class="paso" data-a="cant" data-v="1" data-rep aria-label="Más">${ic('mas')}</button></div><p class="cuenta" id="cuenta"></p>
      ${p.cls.mercenario >= 3 ? `<button class="interruptor" role="switch" aria-checked="${!!vista.blindaje}" data-a="opDano" data-v="blindaje">Blindaje humano: duplica tu Resistencia<i></i></button>` : ''}
      ${p.cls.hechicero >= 6 ? `<button class="interruptor" role="switch" aria-checked="${!!vista.mente}" data-a="opDano" data-v="mente">Daño mágico: mitiga con Inteligencia<i></i></button>` : ''}
      <div class="apila"><button class="bt fuerte" data-a="recibir" data-v="1">Recibir daño mitigado</button><button class="bt" data-a="recibir" data-v="0">Recibir daño directo</button><button class="bt" data-a="curar">Curar</button></div>
      <div class="tira" style="margin-top:16px"><div><h3>PV actuales</h3><p>Escríbelos directamente</p></div><input class="cuantos" id="pv-ahora" type="number" inputmode="numeric" min="0" value="${pv(p)}" aria-label="PV actuales"></div>
      <div class="tira"><div><h3>PV máximos: <span id="pvm">${pvMax(p)}</span></h3><p>Ajuste manual, si tu GM lo indica</p></div><button class="paso" data-a="pvExtra" data-v="-1" aria-label="Bajar PV máximos">${ic('menos')}</button><button class="paso" data-a="pvExtra" data-v="1" aria-label="Subir PV máximos">${ic('mas')}</button></div>`);
    cuentaDano();
  }
  const mitigAhora = () => { const p = P0(), m = mod(p, vista.mente ? 'I' : 'R'); return Math.max(0, m * (vista.blindaje && m > 0 ? 2 : 1) + (armaduraDe(p)?.mit || 0) + suma(p, 'mit')); };
  const leerCant = () => Math.min(999, Math.max(0, parseInt($('#cant')?.value, 10) || 0));
  function cuentaDano() { const n = leerCant(), m = mitigAhora(), e = $('#cuenta'); vista.cant = n; if (e) e.textContent = `${n} de daño − ${m} de mitigación = ${Math.max(0, n - m)}`; }
  // a 0 PV un personaje muere: curarlo no sirve, hay que revivirlo
  const sinVida = p => { if (pv(p)) return false; aviso(`${p.nombre} está sin vida`, 'Revivir', () => A.revivir()); return true; };
  function cambiaPV(n) {
    const p = P0(), antes = pv(p), d0 = p.dano; if (!antes && n > 0) { sinVida(p); return 0; } p.dano = Math.min(pvMax(p), Math.max(0, p.dano - n)); const dif = pv(p) - antes;
    refrescarVida(); if (dif < 0) { vibra(60); reaccion('golpe', 550); } else if (dif > 0) reaccion('cura feliz', 900);
    if (!pv(p) && antes) { cerrar(); aviso(`${p.nombre} murió`, 'Deshacer', () => { p.dano = d0; Almacen.guardar(p); if (vista.p === p) { refrescarVida(); contenido(); } }); if (pestana === 'ficha') contenido(); } guardar(); return dif;
  }
  function hojaItem(id) {
    const p = P0(), i = item(p, id); if (!i) return cerrar();
    const eq = EQUIPABLE.includes(i.k), uso = p.arma === id || p.armadura === id, act = activos(i), conmuta = !eq && i.uso === 'activo';
    abrir(i.n, `<div class="muestra-obj">${dib(i)}</div>${i.d ? `<p class="texto-libre">${esc(i.d)}</p>` : ''}
      ${i.dado || i.mit || i.ef ? `<ul class="efs">${[i.dado && `Daño ${i.dado}${i.b ? ' ' + con(i.b) : ''}`, i.mit && `Mitiga ${i.mit}`, ...(i.ef || []).map(textoEfecto)].filter(Boolean).map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
      ${pasivos(i).length ? `<p class="suave">${funciona(p, i) ? 'Está haciendo efecto.' : eq ? 'Hace efecto cuando lo tienes en uso.' : 'Hace efecto cuando lo activas.'}</p>` : ''}
      <div class="tira" style="margin-top:12px"><div><h3>Cantidad</h3><p>${i.precio ? `Vale ${i.precio} ${p.moneda}. ` : ''}Ocupa ${coma(peso(i))} por todos</p></div><button class="paso" data-a="itemCant" data-v="${id}" data-n="-1" aria-label="Quitar uno" ${i.cant < 1 ? 'disabled' : ''}>${ic('menos')}</button><input class="cuantos" id="it-cant" data-c="cantidad" data-v="${id}" type="number" inputmode="numeric" min="0" max="99999" value="${i.cant}" aria-label="Cantidad"><button class="paso" data-a="itemCant" data-v="${id}" data-n="1" aria-label="Sumar uno">${ic('mas')}</button></div>
      <div class="apila">${eq ? `<button class="bt fuerte" data-a="equipar" data-v="${id}">${uso ? 'Guardar en la mochila' : i.k === 'armadura' ? 'Ponerse' : 'Empuñar'}</button>` : ''}
        ${conmuta ? `<button class="bt fuerte" data-a="activar" data-v="${id}">${i.on ? 'Terminar efecto' : i.gasta ? 'Usar y gastar 1' : 'Activar'}</button>` : act.length ? `<button class="bt ${eq ? '' : 'fuerte'}" data-a="usarObj" data-v="${id}">${i.gasta ? 'Usar y gastar 1' : 'Usar'}</button>` : ''}
        ${!eq && !conmuta && !act.length && !i.cura && !i.vend ? `<button class="bt" data-a="gastar1" data-v="${id}" ${i.cant ? '' : 'disabled'}>Gastar 1</button>` : ''}
        ${i.cura ? `<button class="bt fuerte" data-a="usar" data-v="${id}">Beber: +${i.cura} PV</button>` : ''}${i.vend ? `<button class="bt fuerte" data-a="usar" data-v="${id}">Usar: 1d4 ${con(habil(p, 'supervivencia'))} PV</button>` : ''}
        <button class="bt" data-a="editarItem" data-v="${id}">${ic('editar')}${i.mio && DB.obj[i.mio] ? 'Editar objeto' : i.mio ? 'Guardar en mis objetos' : 'Crear mi propia versión'}</button><button class="bt" data-a="botar" data-v="${id}">${ic('basura')}Botar</button></div>
      ${['melee', 'rango'].includes(i.k) && !i.mio ? `<p class="grupo">Cómo se ve</p><div class="caras">${FIGURAS.map(([f, n]) => `<button class="cara" style="padding-top:8px" data-a="fig" data-v="${id}" data-n="${f}" aria-pressed="${i.fig === f}">${dibujoArma(f)}${n}</button>`).join('')}</div>` : ''}`);
  }
  function hojaTienda() {
    const p = P0(), mios = Object.values(DB.obj).sort((a, b) => b.act - a.act), tiene = p.dinero ?? 0;
    const fila = (x, v, extra = '') => `<div class="objeto">${dib(x)}<div><h3>${esc(x.n)}</h3><p>${tienda === 'mios' ? resumen(x) : `${x.dado || x.mit || x.ef ? resumen(x) + '. ' : ''}${esc(x.d)}`}</p></div><div class="apila" style="flex:none;margin:0;gap:6px;width:118px"><button class="bt fuerte" style="padding:6px 10px" data-a="comprar" data-v="${v}" ${tiene < x.p ? 'disabled' : ''} aria-label="${x.p ? `Comprar ${esc(x.n)} por ${x.p}` : `Tomar ${esc(x.n)}`}">${x.p ? x.p + ' ' + p.moneda : 'Tomar'}</button>${x.p ? `<button class="bt" style="padding:4px 10px;min-height:44px" data-a="gratis" data-v="${v}" aria-label="Agregar ${esc(x.n)} sin pagar">Sin pagar</button>` : ''}${extra}</div></div>`;
    const b = norm(vista.busca || ''), hay = b && [...mios.filter(o => norm(o.n).includes(b)).map(o => fila({ ...paraMochila(o), p: o.p, d: o.d }, o.id)), ...TIENDA.map((x, i) => (norm(x.n).includes(b) ? fila(x, i) : '')).filter(Boolean)];
    abrir('Tienda', `<input class="buscar" id="busca" type="search" autocomplete="off" placeholder="Buscar un objeto" aria-label="Buscar un objeto" value="${esc(vista.busca || '')}">${b ? `<p class="suave" style="margin:10px 0 4px">Tienes <strong>${tiene} ${p.moneda}</strong></p>${hay.join('') || '<p style="margin:16px 0">No hay ningún objeto con ese nombre. Puedes crearlo tú.</p>'}<button class="bt ancho" style="margin-top:14px" data-a="crearObjeto">${ic('martillo')}Crear objeto</button>` : `<div class="cats" style="top:68px;margin-inline:-18px;padding-inline:18px">${[['mios', 'Mis objetos'], ...GRUPOS].map(([k, n]) => `<button data-a="tiendaCat" data-v="${k}" aria-pressed="${tienda === k}">${n}</button>`).join('')}</div><p class="suave" style="margin-bottom:8px">Tienes <strong>${tiene} ${p.moneda}</strong></p>
      ${tienda === 'mios' ? `${mios.length ? mios.map(o => fila({ ...paraMochila(o), p: o.p }, o.id, `<button class="bt" style="padding:4px 10px;min-height:44px" data-a="editarObjeto" data-v="${o.id}" aria-label="Editar ${esc(o.n)}">Editar</button>`)).join('') : '<p style="margin:14px 0">Aquí aparecen los objetos que creas. Solo los ves tú, y sirven para todos tus personajes.</p>'}<button class="bt fuerte ancho" style="margin-top:14px" data-a="crearObjeto">${ic('martillo')}Crear objeto</button>`
        : TIENDA.map((x, i) => { if (x.k !== tienda || (x.fam && x.niv !== (vista.niv?.[x.fam] || 1))) return ''; return x.fam ? `<div class="familia">${fila(x, i)}<div class="seg niveles" role="group" aria-label="Nivel de la poción">${[1, 2, 3, 4, 5, 6].map(n => `<button data-a="nivelPocion" data-v="${x.fam}" data-n="${n}" aria-pressed="${n === x.niv}" aria-label="Nivel ${n}">${n}</button>`).join('')}</div></div>` : fila(x, i); }).join('')}`}`);
  }

  // ---------- taller de objetos ----------
  const TIPOS = [['util', 'Objeto'], ['alquimia', 'Poción'], ['droga', 'Droga'], ['melee', 'Arma cuerpo a cuerpo'], ['rango', 'Arma a distancia'], ['armadura', 'Armadura']];
  const numero = (v, n, etiqueta, signo) => `<div class="numero"><button class="paso" data-a="tNum" data-v="${v}" data-n="-1" data-rep aria-label="Bajar ${etiqueta}">${ic('menos')}</button><b data-signo="${signo ? 1 : ''}">${signo ? con(n) : n}</b><button class="paso" data-a="tNum" data-v="${v}" data-n="1" data-rep aria-label="Subir ${etiqueta}">${ic('mas')}</button></div>`;
  const opciones = (l, x) => l.map(([v, n]) => `<option value="${v}" ${v === x ? 'selected' : ''}>${n}</option>`).join('');
  const vistaTaller = o => paraMochila({ ...o, n: o.n || 'x' });
  function hojaTaller() {
    const o = taller.o, arma = o.k === 'melee' || o.k === 'rango', eq = EQUIPABLE.includes(o.k), y = hoja.open && $('#t-n') ? hoja.scrollTop : 0, x = $('.tira-dib', hoja)?.scrollLeft || 0;
    const hayPas = o.ef.some(e => !EF[e.t].usa), hayAct = o.ef.some(e => EF[e.t].usa);
    abrir(taller.edita ? 'Editar objeto' : 'Crear objeto', `<div class="muestra-obj viva" id="t-vista">${dib(vistaTaller(o))}</div>
      <label class="campo"><span>Nombre</span><input id="t-n" data-o="n" maxlength="80" autocomplete="off" value="${esc(o.n)}" placeholder="Anillo de la mina"></label>
      <p class="grupo">Tipo</p><div class="chips">${TIPOS.map(([k, n]) => `<button data-a="tSet" data-k="k" data-v="${k}" aria-pressed="${o.k === k}">${n}</button>`).join('')}</div>
      <p class="grupo">Dibujo</p><div class="tira-dib">${arma ? FIGURAS.map(([f, n]) => `<button class="cara" data-a="tSet" data-k="fig" data-v="${f}" aria-pressed="${o.fig === f}" aria-label="${n}">${dibujoArma(f)}</button>`).join('') : Object.entries(DIBUJOS).map(([f, [n]]) => `<button class="cara" data-a="tSet" data-k="dib" data-v="${f}" aria-pressed="${o.dib === f}" aria-label="${n}">${dibujoObjeto({ dib: f, col: o.col })}</button>`).join('')}</div>
      ${arma ? '' : `<div class="muestras" style="margin-top:8px">${COLORES.map((c, i) => `<button style="--c:${c}" data-a="tSet" data-k="col" data-v="${c}" aria-pressed="${o.col === c}" aria-label="Color ${i + 1}"></button>`).join('')}</div>`}
      ${arma ? `<div class="efecto" style="margin-top:18px"><div class="fila"><label class="campo" style="flex:1"><span>Dado de daño</span><select id="t-dado" data-o="dado">${opciones(DADOS.map(d => [d, d]), o.dado)}</select></label><div><p style="font-weight:700;margin-bottom:8px">Daño extra</p>${numero('b', o.b, 'daño extra', 1)}</div></div></div>` : ''}
      ${o.k === 'armadura' ? `<div class="efecto fila" style="margin-top:18px"><h3 style="flex:1">Mitigación</h3>${numero('mit', o.mit, 'mitigación')}</div>` : ''}
      <p class="grupo">Efectos</p>
      ${o.ef.map((e, i) => { const c = EF[e.t]; return `<div class="efecto"><div class="fila"><select id="t-ef${i}" data-o="ef.${i}.t" aria-label="Tipo de efecto"><optgroup label="Mientras funciona">${opciones(EFECTOS.filter(z => !z.usa).map(z => [z.t, z.n]), e.t)}</optgroup><optgroup label="Al usarlo">${opciones(EFECTOS.filter(z => z.usa).map(z => [z.t, z.n]), e.t)}</optgroup></select><button class="paso" data-a="tQuita" data-v="${i}" aria-label="Quitar este efecto">${ic('basura')}</button></div>
        <div class="fila">${c.k ? `<select id="t-k${i}" data-o="ef.${i}.k" aria-label="${c.k === 'stat' ? 'Estadística' : 'Habilidad'}">${opciones(c.k === 'stat' ? STATS : HABILIDADES, e.k)}</select>` : c.usa ? `<select id="t-d${i}" data-o="ef.${i}.dado" aria-label="Dado">${opciones([['', 'Sin dado'], ...DADOS.map(d => [d, d])], e.dado || '')}</select>` : '<span style="flex:1"></span>'}${numero(`ef.${i}.n`, e.n, 'cantidad', !c.usa || e.dado)}</div><p class="suave" id="t-x${i}">${textoEfecto(e)}</p></div>`; }).join('')}
      <button class="bt linea ancho" data-a="tEfecto" ${o.ef.length > 11 ? 'disabled' : ''}>${ic('mas')}Agregar efecto</button>
      ${!eq && (hayPas || o.uso === 'activo') ? `<p class="grupo">¿Cuándo funciona?</p><div class="seg"><button data-a="tSet" data-k="uso" data-v="siempre" aria-pressed="${o.uso !== 'activo'}">Siempre que lo lleve</button><button data-a="tSet" data-k="uso" data-v="activo" aria-pressed="${o.uso === 'activo'}">Cuando lo active</button></div>` : ''}
      ${eq && hayPas ? '<p class="suave" style="margin-top:12px">Los bonos funcionan mientras lo tengas en uso.</p>' : ''}
      ${!eq && (hayAct || o.uso === 'activo') ? `<button class="interruptor" style="margin-top:12px" role="switch" aria-checked="${!!o.gasta}" data-a="tGasta">Se gasta al usarlo<i></i></button>` : ''}
      <label class="campo" style="margin-top:20px"><span>Descripción o efecto especial</span><textarea id="t-d" data-o="d" maxlength="600" style="min-height:104px" placeholder="Brilla cuando hay Stalamina cerca">${esc(o.d)}</textarea></label>
      <div class="efecto fila"><div style="flex:1"><h3>Espacio que ocupa</h3><p class="suave">Una vez, aunque lleves varios</p></div>${numero('esp', coma(o.esp ?? 1), 'espacio')}</div>
      <label class="campo"><span>Precio</span><input id="t-p" data-o="p" type="number" inputmode="numeric" min="0" value="${o.p || 0}"></label>
      <div class="apila">${taller.edita ? '<button class="bt fuerte" data-a="tGuardar">Guardar cambios</button><button class="bt" data-a="tBorrar">' + ic('basura') + 'Borrar de mis objetos</button>' : `<button class="bt fuerte" data-a="tGuardar" data-v="mochila">${taller.item ? 'Guardar objeto' : 'Guardar y echar a la mochila'}</button>${taller.item ? '' : '<button class="bt" data-a="tGuardar">Guardar solo en mis objetos</button>'}`}</div>
      <p class="suave" style="margin-top:14px">${taller.edita ? 'Los cambios llegan a las mochilas de tus personajes que ya lo tienen.' : 'Queda guardado solo para ti, y lo puedes usar con todos tus personajes.'}</p>`);
    hoja.scrollTop = y; const z = $('.tira-dib', hoja); if (y || x) z.scrollLeft = x; else $('[aria-pressed=true]', z)?.scrollIntoView({ inline: 'center', block: 'nearest' }); if (!y) hoja.scrollTop = 0;
  }
  // "ef.0.n" -> cambia ese dato del objeto en edición
  function ponTaller(ruta, v) { const c = ruta.split('.'), u = c.pop(), o = c.reduce((a, k) => a[k], taller.o); o[u] = v; return o; }
  const deItem = i => ({ ...objetoNuevo(), ...structuredClone(i), ef: structuredClone(i.ef || []), uso: i.uso || 'siempre', p: i.p ?? i.precio ?? 0 });
  function copiasAlDia(o) {
    const nuevo = paraMochila(o), v = P0(), figAntes = v && figura(v);
    for (const p of Object.values(DB.pj)) {
      const l = p.items.filter(i => i.mio === o.id); if (!l.length) continue;
      conEfecto(p, () => l.forEach(i => { const q = { id: i.id, cant: i.cant, ...(i.on && nuevo.uso === 'activo' && { on: true }) }, { p: precio, ...r } = nuevo; for (const k in i) delete i[k]; Object.assign(i, r, q, { precio });
        if (p.arma === i.id && !['melee', 'rango'].includes(i.k)) p.arma = null; if (p.armadura === i.id && i.k !== 'armadura') p.armadura = null; }));
      Almacen.guardar(p);
    }
    if (v && figura(v) !== figAntes) redibujar(v.asp, figura(v));
  }
  // un efecto que se apaga puede bajar los PV máximos, pero no mata a nadie
  function conEfecto(p, f) { const antes = pv(p); f(); if (antes && !pv(p)) p.dano = pvMax(p) - 1; if (p === vista.p) refrescarVida(); }
  async function hacerActivos(p, i) {
    for (const e of activos(i)) {
      const [k, c] = e.dado ? partes(e.dado) : [0, 0], dados = Array.from({ length: k }, () => ({ c, v: d(c) })), t = Math.max(0, dados.reduce((a, q) => a + q.v, 0) + e.n);
      if (k) { await lanzar({ titulo: i.n + (e.t === 'cura' ? ': curación' : ': daño'), dados, total: t, detalle: textoEfecto(e) }); if (vista.p !== p) return; }
      if (e.t === 'cura') { const x = cambiaPV(t); aviso(x ? `${i.n}: +${x} PV` : `${i.n}: ya tenías toda tu vida`); } else if (!k) aviso(`${i.n} causa ${t} de daño`);
      if (k && activos(i).length > 1) await new Promise(r => setTimeout(r, 1700));
    }
  }
  const aCodigo = p => 'LYTEROS1:' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(p))));
  const deCodigo = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.trim().replace(/^LYTEROS1:/, '').replace(/\s/g, '')), c => c.charCodeAt(0))));

  // ---------- acciones ----------
  const XP = { combate: 20, mision: 50, hito: 50, critico: 20 };
  const ir = h => { if (location.hash === '#' + h) ruta(); else location.hash = h; };
  const A = {
    cerrar, inicio: () => ir('personajes'), abrir: v => { pestana = 'ficha'; ir('pj-' + v); },
    nuevo: () => ir('nuevo'), ejemplo: () => { const p = ejemplo(); Almacen.guardar(p); Almacen.vaciar(); pestana = 'ficha'; ir('pj-' + p.id); },
    aspecto: () => { cerrar(); ir('aspecto-' + P0().id); }, editar: () => { cerrar(); pasoN = 0; ir('editar-' + P0().id); },
    salir: () => ir(vista.tipo === 'nuevo' ? 'personajes' : 'pj-' + borrador.id),
    pestana: v => { pestana = v; document.querySelectorAll('.pestanas button').forEach(b => b.setAttribute('aria-selected', b.dataset.v === v)); contenido(true); const t = $('.vida').getBoundingClientRect().top + scrollY, e = $('.escenario').offsetHeight; if (innerWidth < 900 && scrollY > e) scrollTo(0, $('.panel').offsetTop + $('.cabecera').offsetHeight + 20); else if (innerWidth >= 900 && t < scrollY) scrollTo(0, 0); },
    modo: v => { modo = +v; document.querySelectorAll('[data-a=modo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
    pv: v => cambiaPV(+v), dano: () => (pv(P0()) ? hojaDano() : A.revivir()),
    dormir: () => { const p = P0(), d0 = p.dano; if (sinVida(p)) return; if (!d0) return aviso('Ya tienes toda tu vida'); cambiaPV(d0); aviso(`${p.nombre} durmió y recuperó toda su vida`, 'Deshacer', () => { p.dano = d0; Almacen.guardar(p); if (vista.p === p) refrescarVida(); }); },
    revivir: () => abrir('Revivir', `<p>Con una resurrección o un objeto especial, si tu GM lo permite.</p><div class="apila"><button class="bt fuerte" data-a="revive" data-v="todo">Con toda su vida</button><button class="bt" data-a="revive" data-v="uno">Con 1 PV</button></div>`),
    revive: v => { const p = P0(); p.dano = v === 'todo' ? 0 : pvMax(p) - 1; cerrar(); refrescarVida(); guardar(); contenido(); reaccion('cura feliz', 1200); aviso(`${p.nombre} volvió a la vida`); },
    cant: v => { const e = $('#cant'); e.value = Math.max(0, leerCant() + +v); cuentaDano(); },
    opDano: (v, b) => { vista[v] = !vista[v]; b.setAttribute('aria-checked', vista[v]); cuentaDano(); },
    recibir: v => {
      const n = leerCant(), f = +v ? Math.max(0, n - mitigAhora()) : n; cerrar();
      if (f) { cambiaPV(-f); if (pv(P0())) aviso(`Recibes ${f} de daño`); }
      else if (n && P0().cls.mercenario >= 6) { cambiaPV(2); aviso('Mitigado por completo: recuperas 2 PV'); }
      else aviso('No recibes daño');
    },
    curar: () => { const n = leerCant(); cerrar(); if (sinVida(P0())) return; const x = cambiaPV(n); aviso(x ? `Recuperas ${x} PV` : 'Ya tienes toda tu vida'); },
    pvExtra: v => { const p = P0(); if (pvMax(p) + +v < 1) return; p.pvExtra += +v; $('#pvm').textContent = pvMax(p); refrescarVida(); guardar(); },
    gastar: () => { vista.gasta = !vista.gasta; contenido(); },
    stat: v => {
      const p = P0();
      if (vista.gasta && libres(p).pts > 0) { p.pts[v]++; if (!libres(p).pts) vista.gasta = false; reaccion('feliz', 800); guardar(); contenido(); return; }
      d20(NOMBRE_STAT[v], [[NOMBRE_STAT[v], mod(p, v)]]);
    },
    hab: v => { const p = P0(), s = statHab(p, v); d20(NOMBRE_HAB[v], [[NOMBRE_STAT[s], mod(p, s)], ...(habil(p, v) ? [['de habilidad', habil(p, v)]] : []), ...objs(p, 'hab', v)]); },
    habMas: v => { const p = P0(); if (libres(p).hab > 0 && p.hab[v] < 5) { p.hab[v]++; guardar(); contenido(); } },
    clsMas: v => { const p = P0(); if (libres(p).cls > 0 && p.cls[v] < 6) { p.cls[v]++; reaccion('feliz', 900); guardar(); contenido(); $('.cabecera p').textContent = subtitulo(p) + (trasDe(p) ? '. ' + trasDe(p).n : ''); } },
    inic: () => d20('Iniciativa', [['Agilidad', mod(P0(), 'A')], ...objs(P0(), 'inic')]),
    dist: v => { dist = Math.min(40, Math.max(0, dist + +v)); contenido(); }, impacto: () => { impacto = !impacto; contenido(); },
    atacar: () => { const p = P0(), a = armaDe(p) || puños, s = a.k === 'melee' ? 'F' : 'P'; d20(a.n, [[NOMBRE_STAT[s], mod(p, s)], ...objs(p, 'acierto')], cdArma(a), ['Tirar daño', 'danoArma']); },
    danoArma: () => {
      const p = P0(), a = armaDe(p) || puños, melee = a.k === 'melee', s = melee ? 'F' : 'P', dd = dadoArma(p, a), extra = suma(p, 'dano');
      if (impacto && melee && p.cls.berserker >= 3) return tirarDano('Impacto violento', 1, 20, { v: 1, b: a.b || 0, extra, stat: s });
      tirarDano('Daño: ' + a.n, dd.n, dd.c, { v: dd.v, b: a.b || 0, extra, tac: a.tac && (melee || DB.reglas.tactica === 'repite'), stat: s });
    },
    hechizo: v => { const [o, n, i] = v.split('-'), h = (o === 'c' ? HECHIZOS : OSCUROS)[n][i], p = P0(); if (DB.reglas.magia === 'tabla' && !cdMagia(p, +n)) return h[1] ? A.danoHechizo(v) : aviso(`${h[0]}: sale sin tirar`); d20(h[0], [['Inteligencia', mod(p, 'I')]], DB.reglas.magia === 'tabla' ? cdMagia(p, +n) : null, h[1] ? ['Tirar daño', 'danoHechizo', v] : null); },
    danoHechizo: v => { const [o, n, i] = v.split('-'), h = (o === 'c' ? HECHIZOS : OSCUROS)[n][i], [k, c] = partes(h[1]); tirarDano('Daño: ' + h[0], k, c, { stat: 'I' }); },
    fuego: () => { const x = d(10), q = P0().cls.alquimico; lanzar({ titulo: 'Poción de fuego', dados: [{ c: 10, v: x }], total: x + q, detalle: `${x} + ${q} de Alquímico` }); },
    negociar: () => { const x = d(20); lanzar({ titulo: 'Negociación agresiva', dados: [{ c: 20, v: x }], total: x, detalle: x >= 19 ? 'Un enemigo al azar se vuelve tu aliado' : 'Necesitabas 19 o 20 natural' }); },
    xp: v => { const p = P0(); p.xp += XP[v]; evento = v === 'combate' || v === 'mision' ? v : null; quitarTirada(); guardar(); if (pestana === 'ficha') contenido(); aviso(`+${XP[v]} XP`, 'Deshacer', () => { p.xp = Math.max(0, p.xp - XP[v]); evento = null; Almacen.guardar(p); if (vista.p === p && pestana === 'ficha') contenido(); }); },
    fumar: () => { const p = P0(), c = p.items.find(i => i.n === 'Cigarros'); if (!c || !evento) return; const x = evento === 'combate' ? 2 : 5; p.xp += x; if (!--c.cant) p.items = p.items.filter(i => i !== c); evento = null; guardar(); contenido(); aviso(`Fumas tranquilo: +${x} XP`); },
    subir: () => { const p = P0(), n = xpNivel(p.nivel); if (p.xp < n) return; p.xp -= n; p.nivel++; vista.gasta = true; $('#nivel').textContent = p.nivel; refrescarVida(); guardar(); contenido(); scrollTo({ top: 0, behavior: 'smooth' }); reaccion('feliz cura', 1200); vibra([40, 50, 90]); aviso(`Nivel ${p.nivel}: +1 PV y puntos nuevos`); },
    gastar1: v => { const p = P0(), i = item(p, v), n = p.items.indexOf(i); if (!i || i.cant < 1) return; if (!--i.cant) p.items.splice(n, 1); guardar(); cerrar(); contenido(); aviso(`Gastaste 1 ${i.n}`, 'Deshacer', () => { if (!i.cant++) p.items.splice(n, 0, i); Almacen.guardar(p); if (vista.p === p) contenido(); }); },
    moneda: () => { const p = P0(); [p.dinero, p.otro] = [p.otro || 0, p.dinero ?? 0]; p.moneda = p.moneda === 'BRX' ? 'TKN' : 'BRX'; guardar(); contenido(); },
    dinero: v => { const p = P0(); p.dinero = Math.max(0, (p.dinero ?? 0) + +v); $('#dinero').value = p.dinero; pintaCarga(p); guardar(); },
    item: hojaItem,
    itemCant: (v, b) => { const i = item(P0(), v); if (+b.dataset.n > 0 && !cabe(P0(), i)) return; i.cant = Math.min(99999, Math.max(0, i.cant + +b.dataset.n)); guardar(); contenido(); const y = hoja.scrollTop; hojaItem(v); hoja.scrollTop = y; },
    equipar: v => { const p = P0(), i = item(p, v), k = i.k === 'armadura' ? 'armadura' : 'arma'; conEfecto(p, () => { p[k] = p[k] === v ? null : v; }); guardar(); cerrar(); contenido(); if (k === 'arma') redibujar(p.asp, figura(p)); aviso(p[k] ? `${i.n}: en uso` : `${i.n}: en la mochila`); },
    fig: (v, b) => { const p = P0(), i = item(p, v), y = hoja.scrollTop; i.fig = b.dataset.n; guardar(); contenido(); hojaItem(v); hoja.scrollTop = y; if (p.arma === v) redibujar(p.asp, i.fig); },
    usar: v => {
      const p = P0(), i = item(p, v); if (!i || i.cant < 1) return; if (sinVida(p)) return cerrar(); if (!p.dano) { cerrar(); return aviso('Ya tienes toda tu vida'); }
      const gasta = () => { if (!--i.cant) p.items = p.items.filter(x => x !== i); };
      cerrar(); gasta();
      if (i.vend) { const x = d(4), s = habil(p, 'supervivencia'); lanzar({ titulo: 'Vendajes', dados: [{ c: 4, v: x }], total: x + s, detalle: `${x} + ${s} de Supervivencia` }); setTimeout(() => vista.p === p && cambiaPV(x + s), 1100); }
      else aviso(`${i.n}: +${cambiaPV(i.cura)} PV`);
      guardar(); contenido();
    },
    botar: v => { const p = P0(), i = item(p, v), n = p.items.indexOf(i), eq = p.arma === v ? 'arma' : p.armadura === v ? 'armadura' : null; conEfecto(p, () => { p.items.splice(n, 1); if (eq) p[eq] = null; }); guardar(); cerrar(); contenido(); if (eq === 'arma') redibujar(p.asp); aviso(`Botaste ${i.n}`, 'Deshacer', () => { p.items.splice(n, 0, i); if (eq) p[eq] = v; Almacen.guardar(p); if (vista.p === p) { refrescarVida(); contenido(); if (eq === 'arma') redibujar(p.asp, figura(p)); } }); },
    nivelPocion: (v, b) => { (vista.niv ||= {})[v] = +b.dataset.n; const y = hoja.scrollTop, x = $('.cats', hoja).scrollLeft; hojaTienda(); hoja.scrollTop = y; $('.cats', hoja).scrollLeft = x; },
    tienda: () => { vista.busca = ''; hojaTienda(); }, tiendaCat: v => { tienda = v; const x = $('.cats', hoja).scrollLeft; hojaTienda(); $('.cats', hoja).scrollLeft = x; },
    comprar: v => { const p = P0(), x = deTienda(v); if (!x || (p.dinero ?? 0) < x.p || !cabe(p, x)) return; p.dinero = (p.dinero ?? 0) - (x.p || 0); recibe(p, x); },
    gratis: v => recibe(P0(), deTienda(v)),
    crearObjeto: () => { if (!taller || taller.edita || taller.item) taller = { o: objetoNuevo() }; hojaTaller(); },
    editarObjeto: v => { taller = { o: deItem(DB.obj[v]), edita: true }; cerrar(); hojaTaller(); },
    editarItem: v => { const i = item(P0(), v), t = i.mio && DB.obj[i.mio]; taller = t ? { o: deItem(t), edita: true } : { o: { ...deItem(i), id: nuevoId() }, item: v }; if (!t && !i.fig && !i.dib) Object.assign(taller.o, { dib: i.k === 'alquimia' ? 'frasco' : 'cofre' }, i.cura && { ef: [{ t: 'cura', n: i.cura }], gasta: true }, i.vend && { ef: [{ t: 'cura', dado: '1d4', n: 0 }], gasta: true }); delete taller.o.cura; delete taller.o.vend; cerrar(); hojaTaller(); },
    tSet: (v, b) => { const o = taller.o, k = b.dataset.k; if (k === 'k' && v !== o.k) { if (v === 'alquimia' && !o.ef.length) Object.assign(o, { dib: 'frasco', gasta: true }); if (v === 'rango' && o.k !== 'rango') o.fig = 'revolver'; if (v === 'melee' && o.k !== 'melee') o.fig = 'espada'; } o[k] = v; hojaTaller(); },
    tNum: (v, b) => {
      const c = v.split('.'), u = c.at(-1), o = c.slice(0, -1).reduce((a, k) => a[k], taller.o), usa = o.t && EF[o.t].usa && !o.dado, min = u === 'mit' || u === 'esp' || usa ? 0 : -20; o[u] = Math.min(u === 'mit' || u === 'esp' ? 20 : 99, Math.max(min, Math.round(((o[u] ?? (u === 'esp' ? 1 : 0)) + +b.dataset.n * (u === 'esp' ? .5 : 1)) * 10) / 10));
      const e = $('b', b.parentNode); e.textContent = e.dataset.signo ? con(o[u]) : coma(o[u]); if (c[0] === 'ef') $('#t-x' + c[1]).textContent = textoEfecto(o);
    },
    tEfecto: () => { taller.o.ef.push(taller.o.k === 'alquimia' && !taller.o.ef.length ? { t: 'cura', dado: '1d4', n: 0 } : { t: 'stat', k: 'F', n: 1 }); hojaTaller(); $('#t-ef' + (taller.o.ef.length - 1)).scrollIntoView({ block: 'center', behavior: 'smooth' }); },
    tQuita: v => { taller.o.ef.splice(+v, 1); hojaTaller(); },
    tGasta: () => { taller.o.gasta = !taller.o.gasta; hojaTaller(); },
    tGuardar: v => {
      const o = taller.o, p = P0(); o.n = o.n.trim(); if (!o.n) { $('#t-n').focus(); return aviso('Ponle un nombre al objeto'); }
      o.ef = o.ef.filter(e => (EF[e.t].usa ? e.dado || e.n > 0 : e.n)); if (EQUIPABLE.includes(o.k)) o.uso = 'siempre';
      const t = sanearObjeto({ ...paraMochila(o), id: o.id, p: o.p }), it = taller.item && item(p, taller.item), edita = taller.edita; Almacen.guardarObjeto(t);
      if (it) it.mio = t.id;
      if (edita || it) copiasAlDia(t);
      taller = null; tienda = 'mios'; cerrar();
      if (v === 'mochila' && !it) { if (recibe(p, paraMochila(t)) === false) aviso(`${t.n}: quedó en mis objetos, no te cabe en la mochila`); } else { contenido(); aviso(edita ? `${t.n}: cambios guardados` : `${t.n}: en mis objetos`); }
      Almacen.vaciar();
    },
    tBorrar: () => { const o = DB.obj[taller.o.id]; taller = null; cerrar(); if (!o) return; Almacen.borrarObjeto(o.id); aviso(`Borraste ${o.n} de tus objetos`, 'Deshacer', () => { Almacen.guardarObjeto(o); Almacen.vaciar(); }); },
    activar: v => {
      const p = P0(), i = item(p, v); if (!i || (!i.on && i.cant < 1)) return; if (!i.on && sinVida(p)) return cerrar(); const prende = !i.on;
      conEfecto(p, () => { if (prende) { i.on = true; if (i.gasta) i.cant--; } else { delete i.on; if (!i.cant) p.items = p.items.filter(x => x !== i); } });
      cerrar(); guardar(); contenido(); if (prende) { reaccion('cura', 900); aviso(`${i.n}: activo`); hacerActivos(p, i); } else aviso(`${i.n}: terminó su efecto`);
    },
    usarObj: v => {
      const p = P0(), i = item(p, v); if (!i || i.cant < 1) return; cerrar(); if (sinVida(p)) return;
      if (!p.dano && activos(i).every(e => e.t === 'cura')) return aviso('Ya tienes toda tu vida');
      if (i.gasta) conEfecto(p, () => { if (!--i.cant) p.items = p.items.filter(x => x !== i); });
      guardar(); contenido(); hacerActivos(p, i);
    },
    guia: () => guia.empezar(),
    irClases: () => $('#clases').scrollIntoView({ block: 'start', behavior: 'smooth' }),
    menu: () => abrir(P0().nombre, `<button class="opcion" data-a="aspecto">${ic('pincel')}Cambiar aspecto</button><button class="opcion" data-a="editar">${ic('editar')}Editar raza, puntos y trasfondo</button><button class="opcion" data-a="compartir">${ic('compartir')}Compartir o respaldar</button><button class="opcion" data-a="reglas">${ic('reglas')}Reglas de la mesa</button><button class="opcion" data-a="guia">${ic('ayuda')}Ver el recorrido</button><button class="opcion" data-a="borrar">${ic('basura')}Borrar personaje</button>`),
    compartir: () => abrir('Compartir', `<p>Copia este código y envíalo. Quien lo reciba lo pega en «Traer un personaje», en la pantalla principal.</p><textarea class="codigo" id="codigo" readonly aria-label="Código del personaje" style="margin-top:12px">${aCodigo(P0())}</textarea><div class="apila"><button class="bt fuerte" data-a="copiar">Copiar código</button></div>`),
    copiar: async () => { const c = $('#codigo'); try { await navigator.clipboard.writeText(c.value); aviso('Código copiado'); } catch { c.focus(); c.select(); aviso('Mantén presionado el texto para copiarlo'); } },
    importar: () => abrir('Traer un personaje', `<p>Pega aquí el código que te compartieron.</p><textarea class="codigo" id="codigo" aria-label="Código del personaje" style="margin-top:12px" placeholder="LYTEROS1:…"></textarea><div class="apila"><button class="bt fuerte" data-a="traer">Agregar personaje</button></div>`),
    traer: () => { try { const p = sanear(deCodigo($('#codigo').value)); if (!p) throw 0; if (DB.pj[p.id]) { p.id = nuevoId(); } Almacen.guardar(p); Almacen.vaciar(); cerrar(); pestana = 'ficha'; ir('pj-' + p.id); aviso(`${p.nombre || 'Personaje'} llegó a tu lista`); } catch { aviso('Ese código no está completo. Cópialo entero e intenta de nuevo'); } },
    borrar: () => { const p = P0(); cerrar(); Almacen.vaciar(); Almacen.borrar(p.id); ir('personajes'); aviso(`Borraste a ${p.nombre}`, 'Deshacer', () => { Almacen.restaurar(p); if (vista.tipo === 'lista') ruta(); }); },
    reglas: () => abrir('Reglas de la mesa', `<p class="suave" style="margin-bottom:14px">El manual y tu guía de GM difieren en estos puntos. Elige qué usa tu mesa; vale para todos tus personajes.</p>${REGLAS.map(r => `<p class="grupo">${r.n}</p><div class="seg">${r.op.map(([v, n]) => `<button data-a="regla" data-v="${r.id}" data-n="${v}" aria-pressed="${DB.reglas[r.id] === v}">${n}</button>`).join('')}</div>`).join('')}<p class="suave" style="margin-top:20px">${Almacen.falla ? 'Este navegador no deja guardar datos. Respalda tus personajes con «Compartir».' : Almacen.enNube ? 'Tus personajes y objetos se guardan en tu cuenta.' : 'Tus personajes y objetos se guardan en este navegador. Respáldalos con «Compartir».'}</p>`),
    regla: (v, b) => { DB.reglas[v] = b.dataset.n; Almacen.local(); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (vista.tipo === 'pj') contenido(); },
    // creación
    irPaso: v => { pasoN = +v; if (pasoN !== 5) pila = []; paso(true); const e = $('.escenario'); if (innerWidth < 900 && scrollY > 0) scrollTo(0, 0); if (innerWidth >= 900) scrollTo(0, 0); e.scrollTop = 0; },
    raza: v => { const p = borrador; p.asp = { ...p.asp, raza: v, piel: pielDe(v, p.asp.piel), pelaje: pelajeDe(v) }; p.raza = v; redibujar(p.asp, figura(p)); paso(); },
    cls: (v, b) => { const p = borrador, n = +b.dataset.n; if (n > 0 ? libres(p).cls < 1 || p.cls[v] > 5 : !p.cls[v]) return; p.cls[v] += n; paso(); },
    pts: (v, b) => { const p = borrador, n = +b.dataset.n; if (n > 0 ? libres(p).pts < 1 : sinClase(p, v) <= 1) return; p.pts[v] += n; paso(); },
    habP: (v, b) => { const p = borrador, n = +b.dataset.n; if (n > 0 ? libres(p).hab < 1 || p.hab[v] > 4 : !p.hab[v]) return; p.hab[v] += n; paso(); },
    reparto: () => {
      const p = borrador, ks = STATS.map(s => s[0]), peso = { F: 1, P: 1, R: 3, C: 1, I: 1, A: 3, S: 1 };
      claseMayor(p).forEach(c => { peso[c.s] += 2 + p.cls[c.id] * 1.2; }); p.pts = ceros(ks);
      for (let i = libres(p).pts; i > 0; i--) p.pts[ks.reduce((a, b) => ((p.pts[b] + 1) / peso[b] < (p.pts[a] + 1) / peso[a] ? b : a))]++;
      paso(); reaccion('feliz', 800);
    },
    tras: v => { const p = borrador, t = TRASFONDOS.find(x => x.id === v); p.trasfondo = v; darKit(p); if (vista.tipo === 'nuevo') p.asp = { ...p.asp, ropa: t.arm[2] }; redibujar(p.asp, figura(p)); paso(); },
    cat: v => { cat = v; const x = $('.cats').scrollLeft; paso(); $('.cats').scrollLeft = x; $('.cats [aria-pressed=true]').scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); },
    asp: (v, b) => { const k = b.dataset.k, n = v === 'true' ? true : v === 'false' ? false : v; if (borrador.asp[k] !== n) cambiarAspecto({ ...borrador.asp, [k]: n }); },
    azar: () => cambiarAspecto(aspectoAzar(borrador.raza, borrador.asp.escena)),
    deshacer: () => { const a = pila.pop(); if (!a) return; if (a.escena !== borrador.asp.escena) redibujarEscena(a.escena); borrador.asp = a; redibujar(a, figura(borrador)); paso(); },
    listoAspecto: () => { const p = DB.pj[borrador.id]; p.asp = borrador.asp; Almacen.guardar(p); Almacen.vaciar(); ir('pj-' + p.id); aviso('Aspecto guardado'); },
    tirarDinero: () => { const p = borrador, x = d(20), s = mod(p, 'S'); p.dinero = Math.max(0, x + s); lanzar({ titulo: 'Dinero inicial', dados: [{ c: 20, v: x }], total: p.dinero, detalle: `${x} ${s < 0 ? '−' : '+'} ${Math.abs(s)} Suerte` }).then(() => pasoN === 6 && vista.tipo === 'nuevo' && paso()); },
    terminar: () => {
      const p = borrador; p.nombre = p.nombre.trim(); if (!p.nombre) { $('#nombre').focus(); return aviso('Ponle un nombre a tu personaje'); }
      const nuevo = vista.tipo === 'nuevo'; if (nuevo && p.dinero == null) p.dinero = Math.max(0, d(20) + mod(p, 'S'));
      if (nuevo || p.nivel === 1) p.pvBase = Math.max(1, 10 + modBase(p, 'R'));
      p.asp.raza = p.raza; Almacen.guardar(p); Almacen.vaciar(); borrador = null; if (nuevo) try { localStorage.removeItem('lyteros.borrador'); } catch { /* nada que borrar */ }
      pestana = 'ficha'; history.replaceState(null, '', '#pj-' + p.id); ruta(); reaccion('feliz', 1100); if (nuevo) aviso(`${p.nombre} entra a Lyteros con ${p.dinero} ${p.moneda}`);
    },
  };
  const deTienda = v => (DB.obj[v] ? paraMochila(DB.obj[v]) : TIENDA[v]);
  // si ya llevas ese tipo de objeto, sumar más no ocupa nada
  const pintaCarga = p => { const e = $('.carga span'); if (e) e.textContent = `Espacios ${coma(carga(p))} de ${cargaMax(p)}`; };
  const cabe = (p, x) => { const l = cargaMax(p) - carga(p); if (yaLleva(p, x) || peso(x) <= l || !peso(x)) return true; aviso(`No te cabe: ocupa ${coma(peso(x))} y te quedan ${coma(Math.max(0, l))} espacios`); return false; };
  function recibe(p, x) { if (!cabe(p, x)) return false; let i; conEfecto(p, () => { i = agregarItem(p, structuredClone(x)); }); const k = i.k === 'armadura' ? 'armadura' : ['melee', 'rango'].includes(i.k) ? 'arma' : null; if (k && !p[k]) { conEfecto(p, () => { p[k] = i.id; }); if (k === 'arma') redibujar(p.asp, figura(p)); } guardar(); contenido(); if (hoja.open) { const y = hoja.scrollTop, cx = $('.cats', hoja)?.scrollLeft || 0; hojaTienda(); hoja.scrollTop = y; if ($('.cats', hoja)) $('.cats', hoja).scrollLeft = cx; } aviso(`${i.n}: a la mochila`); }

  // campos que se guardan al escribir
  const C = {
    dinero: (v, e, p) => { p.dinero = Math.min(9999999, Math.max(0, parseInt(v, 10) || 0)); pintaCarga(p); }, historia: (v, e, p) => { p.historia = v; }, extras: (v, e, p) => { p.extras = v; }, origen: (v, e, p) => { p.origen = v; }, nombre: (v, e, p) => { p.nombre = v; },
    cantidad: (v, e, p) => { const i = item(p, e.dataset.v), n = Math.min(99999, Math.max(0, parseInt(v, 10) || 0)); if (!i) return; if (n && !i.cant && !cabe(p, i)) { e.value = 0; return; } i.cant = n; contenido(); },
    equipo: (v, e, p) => { const k = e.dataset.v; conEfecto(p, () => { p[k] = v || null; }); contenido(); if (k === 'arma') redibujar(p.asp, figura(p)); },
    alinea: (v, e, p) => { p.alinea[e.dataset.v] = v; }, habStat: (v, e, p) => { p.habStat[e.dataset.v] = v; contenido(); }, mas: (v, e, p) => { p.mas = v; paso(); }, menos: (v, e, p) => { p.menos = v; paso(); },
  };
  document.addEventListener('input', e => {
    if (e.target.id === 'cant') return cuentaDano();
    if (e.target.id === 'hechizo') { vista.hechizo = e.target.value; contenido(); const c = $('#hechizo'); c.focus({ preventScroll: true }); c.setSelectionRange(c.value.length, c.value.length); return; }
    if (e.target.id === 'busca') { vista.busca = e.target.value; hojaTienda(); const c = $('#busca'); c.focus(); c.setSelectionRange(c.value.length, c.value.length); return; }
    const o = e.target.dataset.o;
    if (o && taller) {
      const v = e.target.type === 'number' ? Math.min(999999, Math.max(0, parseInt(e.target.value, 10) || 0)) : e.target.value, x = ponTaller(o, v);
      if (o.endsWith('.t')) { const c = EF[v]; delete x.k; delete x.dado; if (c.k) x.k = c.k === 'stat' ? 'F' : 'arcanos'; if (c.usa) { x.dado = '1d6'; x.n = 0; } else x.n ||= 1; }
      if (o.endsWith('.dado') && !v) { delete x.dado; x.n = Math.max(1, x.n); }
      if (e.target.tagName === 'SELECT') { const id = e.target.id; hojaTaller(); $('#' + id)?.focus({ preventScroll: true }); }
      return;
    }
    const f = C[e.target.dataset.c]; if (!f) return; f(e.target.value, e.target, vista.tipo === 'pj' ? vista.p : borrador); guardar(); guardaBorrador();
  });

  // estos dos se aplican al terminar de escribir, para no subir de nivel ni morir a medio número
  document.addEventListener('change', e => {
    if (vista.tipo !== 'pj') return; const p = P0(), v = Math.max(0, parseInt(e.target.value, 10) || 0);
    if (e.target.id === 'xp-total') { const antes = p.nivel; conEfecto(p, () => Object.assign(p, desdeXP(Math.min(9999, v)))); evento = null; $('#nivel').textContent = p.nivel; guardar(); contenido(); if (p.nivel > antes) { reaccion('feliz cura', 1200); aviso(`Nivel ${p.nivel}: +${p.nivel - antes} PV y puntos nuevos`); } }
    if (e.target.id === 'pv-ahora') { if (sinVida(p)) return; cambiaPV(Math.min(v, pvMax(p)) - pv(p)); e.target.value = pv(p); }
  });

  // clic, más repetición al mantener presionado en los botones + y −
  let rep, repitio = false;
  const accion = b => { const f = A[b.dataset.a]; if (f && !b.disabled) f(b.dataset.v, b); };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) { if ($('#resultado').classList.contains('on') && !e.target.closest('#resultado')) quitarTirada(); return; }
    if (repitio) { repitio = false; return; } const foco = [b.dataset.a, b.dataset.v, b.dataset.n, b.dataset.k];
    accion(b);
    // si la pantalla se volvió a dibujar, el foco vuelve al mismo control
    if (!b.isConnected && document.activeElement === document.body) [...document.querySelectorAll(`[data-a="${foco[0]}"]`)].find(x => x.dataset.v === foco[1] && x.dataset.n === foco[2] && x.dataset.k === foco[3])?.focus({ preventScroll: true });
  });
  document.addEventListener('pointerdown', e => {
    repitio = false; const b = e.target.closest('[data-rep]'); if (!b) return;
    const q = `[data-a="${b.dataset.a}"][data-v="${b.dataset.v}"]${b.dataset.n ? `[data-n="${b.dataset.n}"]` : ''}`;
    rep = setTimeout(function otra() { const x = $(q); if (!x || x.disabled) return; repitio = true; accion(x); rep = setTimeout(otra, 85); }, 420);
  });
  for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, () => { clearTimeout(rep); setTimeout(() => { repitio = false; }, 60); });
  document.addEventListener('contextmenu', e => { if (e.target.closest('[data-rep]')) e.preventDefault(); });

  // la ciudad se mueve con el dedo y con el scroll
  let cuadro = 0; const mov = { x: 0, y: 0 };
  const mueve = () => { cuadro = 0; const e = $('.ficha .escenario'); if (e) { e.style.setProperty('--mx', mov.x.toFixed(3)); e.style.setProperty('--my', Math.min(300, scrollY) * .55); } };
  const pide = () => { cuadro ||= requestAnimationFrame(mueve); };
  addEventListener('pointermove', e => { mov.x = e.clientX / innerWidth * 2 - 1; pide(); }, { passive: true });
  addEventListener('scroll', pide, { passive: true });

  // ---------- recorrido ----------
  const guia = crearGuia({
    $, esc, ic, app, A, reaccion, cambiaPV, quitarTirada, cerrar, aviso, ir, hayPj: () => Object.keys(DB.pj).length > 0, volver: () => ruta(),
    verPj: (p, pes, mismo) => { clearInterval(girando); vista = { tipo: 'pj', p, demo: true }; modo = 0; dist = 1; impacto = false; if (mismo) return A.pestana(pes); pestana = pes; ficha(); },
    verLista: () => { clearInterval(girando); vista = { tipo: 'lista' }; lista(); },
  });

  // ---------- rutas ----------
  function ruta() {
    guia.cerrar(false); clearInterval(girando); cerrar(); quitarTirada(); Almacen.vaciar();
    const [, t, id] = location.hash.match(/^#(\w+)(?:-(\w+))?$/) || [], p = id && DB.pj[id];
    evento = null; impacto = false; modo = 0;
    if (t === 'pj' && p) { vista = { tipo: 'pj', p }; ficha(); }
    else if ((t === 'editar' || t === 'aspecto') && p) { vista = { tipo: t }; borrador = structuredClone(p); pila = []; crear(); }
    else if (t === 'nuevo') { vista = { tipo: 'nuevo' }; if (!borrador || DB.pj[borrador.id]) { borrador = leerBorrador() || personajeNuevo(); pasoN = 0; } pila = []; crear(); }
    else { vista = { tipo: 'lista' }; if (borrador && DB.pj[borrador.id]) borrador = null; borrador ||= leerBorrador(); lista(); }
    scrollTo(0, 0);
  }
  function leerBorrador() { try { return sanear(JSON.parse(localStorage.getItem('lyteros.borrador'))); } catch { return null; } }

  Almacen.leer();
  Almacen.alCambiar = cambio => { if (!cambio || guia.activa) return; if (vista.tipo === 'lista') ruta(); else if (vista.tipo === 'pj' && DB.pj[vista.p.id] !== vista.p) ruta(); };
  addEventListener('hashchange', ruta); ruta(); Almacen.nube(); if (vista.tipo === 'lista') guia.ofrecer();
  if ('serviceWorker' in navigator && !window.claude && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
