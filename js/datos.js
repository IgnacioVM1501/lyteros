// Todo lo que viene del manual de Lyteros: tablas, textos y precios.
// Para cambiar una regla o un precio, este es el archivo.

const STATS = [
  ['F', 'Fuerza', 'Potencia física y daño cuerpo a cuerpo'],
  ['P', 'Percepción', 'Agudeza visual y precisión en disparos'],
  ['R', 'Resistencia', 'Aguante físico y mitigación de daño'],
  ['C', 'Carisma', 'Influencia social y comercio'],
  ['I', 'Inteligencia', 'Técnica, alquimia y magia'],
  ['A', 'Agilidad', 'Reflejos y orden de turno'],
  ['S', 'Suerte', 'Lo que no depende de ti'],
];
const NOMBRE_STAT = Object.fromEntries(STATS.map(s => [s[0], s[1]]));

// mas / menos: '*' = lo elige el jugador (humano)
const RAZAS = [
  { id: 'humano', n: 'Humano', mas: '*', menos: '*', d: 'La raza principal del mundo. Elige dónde va su bono y su penalizador.' },
  { id: 'sucubo', n: 'Súcubo', mas: 'R', menos: 'S', d: 'Descendiente de dragones: piel escamosa, cuernos y vidas de hasta 190 años.' },
  { id: 'elfo', n: 'Elfo', mas: 'R', menos: 'S', d: 'Orejas largas y porte fino. Aguanta mucho más de lo que aparenta.' },
  { id: 'nosferatu', n: 'Nosferatu', mas: 'A', menos: 'R', d: 'Piel pálida y colmillos. Puede comer de todo, pero necesita sangre.' },
  { id: 'cabra', n: 'Dawag cabra', mas: 'I', menos: 'P', d: 'Híbrido de cuernos curvos y mente rápida.' },
  { id: 'capibara', n: 'Dawag capibara', mas: 'C', menos: 'R', d: 'Híbrido tranquilo. Le cae bien a todo el mundo.' },
  { id: 'caballo', n: 'Dawag caballo', mas: 'F', menos: 'I', d: 'Híbrido de crin larga y mucha potencia.' },
  { id: 'ciervo', n: 'Dawag ciervo', mas: 'I', menos: 'F', d: 'Híbrido de astas finas, más sabio que fuerte.' },
  { id: 'gato', n: 'Dawag gato', mas: 'S', menos: 'F', d: 'Híbrido que siempre cae de pie.' },
  { id: 'vaca', n: 'Dawag vaca', mas: 'R', menos: 'I', d: 'Híbrido macizo, difícil de mover.' },
  { id: 'tejon', n: 'Dawag tejón', mas: 'F', menos: 'C', d: 'Híbrido rayado de pocas pulgas.' },
  { id: 'topo', n: 'Dawag topo', mas: 'P', menos: 'A', d: 'Híbrido de nariz enorme: percibe lo que otros no.' },
  { id: 'rata', n: 'Dawag rata', mas: 'A', menos: 'S', d: 'Híbrido escurridizo, hecho para los callejones.' },
  { id: 'zorro', n: 'Dawag zorro', mas: 'C', menos: 'R', d: 'Híbrido encantador. Quizás demasiado.' },
  { id: 'murcielago', n: 'Dawag murciélago', mas: 'P', menos: 'C', d: 'Híbrido de orejas inmensas y pocas palabras.' },
  { id: 'polilla', n: 'Dawag polilla', mas: 'I', menos: 'F', d: 'Híbrido de antenas suaves, atraído por la luz.' },
  { id: 'conejo', n: 'Dawag conejo', mas: 'A', menos: 'R', d: 'Híbrido de orejas largas: cuando lo ves, ya se movió.' },
  { id: 'pixie', n: 'Pixie', mas: 'A', menos: 'F', d: 'Alas de insecto y poca fuerza. Difícil de alcanzar.' },
];

const HABILIDADES = [
  ['arcanos', 'Arcanos', 'I'], ['religion', 'Religión', 'I'], ['atletismo', 'Atletismo', 'F'],
  ['sigilo', 'Sigilo', 'A'], ['empatico', 'Empático', 'C'], ['engano', 'Engaño', 'C'], ['supervivencia', 'Supervivencia', 'P'],
  ['intimidacion', 'Intimidación', 'C'], ['animales', 'Animales', 'C'], ['investigacion', 'Investigación', 'I'],
  ['hackeo', 'Hackeo', 'I'], ['manos', 'Juego de manos', 'A'], ['interpretacion', 'Interpretación', 'C'],
  ['persuasion', 'Persuasión', 'C'],
];
const NOMBRE_HAB = Object.fromEntries(HABILIDADES.map(h => [h[0], h[1]]));

const CLASES = [
  { id: 'soldado', n: 'Soldado', s: 'P', d: 'Especialista en precisión.',
    h3: ['Ojo clínico', 'Ignora penalizadores por armadura y baja las tiradas difíciles (20) a 15. Solo disparos.'],
    h6: ['Precisión quirúrgica', 'Con un 18-20 natural ignora por completo la armadura y la resistencia enemiga. Solo disparos.'] },
  { id: 'berserker', n: 'Berserker', s: 'F', d: 'Potencia de daño físico.',
    h3: ['Impacto violento', 'El dado de daño pasa a ser un d20 con ventaja durante el turno. Solo cuerpo a cuerpo.'],
    h6: ['Arrollar', 'Si haces 10 o más de daño cuerpo a cuerpo, el próximo aliado tiene +2 al acierto contra ese enemigo.'] },
  { id: 'mercenario', n: 'Mercenario', s: 'R', d: 'Tanque y protección.',
    h3: ['Blindaje humano', 'Duplica tu bonificador de Resistencia ante un ataque específico.'],
    h6: ['Ciclo de resiliencia', 'Cada vez que mitigas un ataque hasta 0, recuperas 2 PV.'] },
  { id: 'hechicero', n: 'Hechicero', s: 'I', d: 'Magia y defensa mental.',
    h3: ['Canalización inestable', 'Ataca con d20 y ventaja, pero arriesga daño por retroceso arcano (d10). Solo hechizos.'],
    h6: ['Mente sobre cuerpo', 'Usa Inteligencia en vez de Resistencia para mitigar daño mágico.'] },
  { id: 'alquimico', n: 'Alquímico', s: 'I', d: 'Soporte táctico con viales.',
    h3: ['Estimulantes de combate', 'Da a un aliado +2 al acierto o al daño.'],
    h6: ['Reacción química', 'Tus aliados tienen +2 al acierto contra cualquier enemigo ya herido en el combate.'] },
  { id: 'comerciante', n: 'Comerciante', s: 'C', d: 'Recursos e iniciativa.',
    h3: ['Negociación agresiva', 'Lanza un d20: con 19-20 natural, un enemigo al azar se vuelve aliado.'],
    h6: ['Mercado negro', 'Tus suministros permiten repetir dados de precisión bajos (1-3).'] },
];

// kit: arma [nombre, tipo, figura], armadura [nombre, mitigación, ropa], objetos [[nombre, cantidad]]
const TRASFONDOS = [
  { id: 'barbaro', n: 'Bárbaro', h: 'atletismo', r: ['Supervivencia extrema', 'Identifica comida y agua segura en la naturaleza sin tirar dados.'], arma: ['Hacha de mano', 'melee', 'hacha'], arm: ['Pieles endurecidas', 1, 'pieles'], obj: [['Trampa de caza', 1]] },
  { id: 'bardo', n: 'Bardo', h: 'interpretacion', r: ['Voz conocida', 'Consigue alojamiento y comida básica en posadas a cambio de una actuación.'], arma: ['Daga larga', 'melee', 'daga'], arm: ['Ropa reforzada', 1, 'camisa'], obj: [['Botella de licor', 1]] },
  { id: 'clerigo', n: 'Clérigo', h: 'religion', r: ['Derecho de asilo', 'Recibe refugio y auxilios básicos en instituciones de su misma fe.'], arma: ['Maza de armas', 'melee', 'maza'], arm: ['Cota de malla ligera', 2, 'malla'], obj: [['Vendajes', 5]] },
  { id: 'paladin', n: 'Paladín', h: 'intimidacion', r: ['Autoridad respetada', 'Los guardias lo tratan con respeto inicial; puede pedir paso en retenes.'], arma: ['Espada larga', 'melee', 'espada'], arm: ['Cota de malla', 2, 'coraza'], obj: [['Esposas de acero', 1]] },
  { id: 'picaro', n: 'Pícaro', h: 'sigilo', r: ['Lenguaje de sombras', 'Reconoce marcas callejeras que indican mercados negros o refugios.'], arma: ['Daga oculta', 'melee', 'daga'], arm: ['Armadura de cuero flexible', 2, 'camisa'], obj: [['Kit de ganzúas', 1]] },
  { id: 'mago', n: 'Mago', h: 'arcanos', r: ['Erudito', 'Lee dialectos antiguos o técnicos y reconoce la función de reliquias extrañas.'], arma: ['Bastón de combate', 'melee', 'baston'], arm: ['Túnica con placas', 1, 'tunica'], obj: [['Farol de aceite', 1]] },
  { id: 'militar', n: 'Soldado', h: 'supervivencia', r: ['Rango militar', 'Identifica jerarquías enemigas y puntos débiles en fortificaciones.'], arma: ['Lanza de guerra', 'melee', 'lanza'], arm: ['Cuero reforzado', 2, 'uniforme'], obj: [['Piedra de afilar', 1]] },
  { id: 'alquimista', n: 'Alquimista', h: 'investigacion', r: ['Herborista', 'Reconoce plantas y químicos a simple vista; puede crear kits de alquimia al acampar.'], arma: ['Ballesta ligera', 'rango', 'ballesta'], arm: ['Delantal de cuero tratado', 2, 'delantal'], obj: [['Kit de alquimia', 1]] },
  { id: 'mercader', n: 'Mercader', h: 'persuasion', r: ['Ojo para el valor', 'Conoce el precio real de cualquier objeto y detecta estafas.'], arma: ['Revólver simple', 'rango', 'revolver'], arm: ['Ropa de seda gruesa', 1, 'vestido'], obj: [['Cigarros', 5]] },
  { id: 'cazarrecompensas', n: 'Cazarrecompensas', h: 'investigacion', r: ['Rastreador de presas', 'Encuentra pistas físicas de un objetivo en entornos urbanos o industriales.'], arma: ['Ballesta pesada', 'rango', 'ballesta'], arm: ['Cuero tachonado', 2, 'gabardina'], obj: [['Esposas de acero', 1]] },
  { id: 'nomada', n: 'Nómada', h: 'supervivencia', r: ['Sentido de orientación', 'Nunca se pierde en exteriores y siempre sabe dónde está el norte.'], arma: ['Arco corto', 'rango', 'arco'], arm: ['Capa de viaje reforzada', 1, 'poncho'], obj: [['Cuerda (15 m)', 1]] },
  { id: 'detective', n: 'Detective', h: 'investigacion', r: ['Instinto de sabueso', 'Detecta contradicciones o detalles fuera de lugar.'], arma: ['Revólver', 'rango', 'revolver'], arm: ['Gabardina', 1, 'gabardina'], obj: [['Lupa de detective', 1]] },
];

// Pociones por nivel (precios y efectos de LyManager): [familia, color, precios nv. 1-6, datos según nivel]
const POCIONES = [
  ['Vida', '#d5344c', [3, 5, 7, 9, 11, 13], l => ({ cura: l * 2 + 2, d: `Cura ${l * 2 + 2} PV.` })],
  ...[['Fuerza', 'F', '#e2873b'], ['Agilidad', 'A', '#e8c445'], ['Inteligencia', 'I', '#3a7fc4']].map(([n, s, c]) => [n, c, [15, 25, 40, 60, 90, 130], l => ({ uso: 'activo', gasta: true, ef: [{ t: 'stat', k: s, n: l }], d: 'Dura hasta que termines su efecto.' })]),
  ['Veneno', '#58a55c', [10, 20, 35, 55, 80, 110], l => ({ uso: 'activo', gasta: true, d: `El objetivo pierde ${l} PV por ronda.` })],
  ['Ácido', '#b4cf3c', [10, 20, 35, 55, 80, 110], l => ({ uso: 'activo', gasta: true, d: `Quita ${l} a la armadura del objetivo.` })],
  ['Fuego', '#ff7a2f', [10, 20, 35, 55, 80, 110], l => ({ gasta: true, ef: [{ t: 'hiere', dado: '1d10', n: l }], d: 'Se lanza y estalla.' })],
];

// Tienda: catálogo de LyManager, más lo que solo está en el manual (mesa de alquimia, disfraces y armazón) y las drogas.
// k: melee | rango | armadura | alquimia | util
const TIENDA = [
  { n: 'Arma básica', k: 'melee', dado: '1d10', p: 0, fig: 'daga', d: 'Equipo estándar. Sin bonos.' },
  { n: 'Arma avanzada', k: 'melee', dado: '1d10', b: 1, p: 15, fig: 'espada', d: 'Acero templado: +1 fijo al daño.' },
  { n: 'Arma táctica', k: 'melee', dado: '1d10', tac: 1, p: 25, fig: 'maza', d: 'Repite el daño si sacas 1 o 2.' },
  { n: 'Arma de guerra', k: 'melee', dado: '1d12', p: 45, fig: 'hacha', d: 'Pesada. Daño mayor sin necesitar nivel 4.' },
  { n: 'Hoja de Stalamina', k: 'melee', dado: '2d8', p: 90, fig: 'stalamina', d: 'Legendaria. Daño muy estable.' },
  { n: 'Arco o ballesta', k: 'rango', dado: '1d10', p: 10, fig: 'arco', d: 'Atacar seguro desde lejos.' },
  { n: 'Rango avanzado', k: 'rango', dado: '1d10', b: 1, p: 30, fig: 'ballesta', d: '+1 fijo al daño, a distancia.' },
  { n: 'Rango táctico', k: 'rango', dado: '1d10', tac: 1, p: 40, fig: 'revolver', d: 'Repite el daño si sacas 1 o 2.' },
  { n: 'Rango de guerra', k: 'rango', dado: '1d12', p: 65, fig: 'rifle', d: 'Gran calibre.' },
  { n: 'La escopeta', k: 'rango', dado: '2d8', p: 120, fig: 'escopeta', d: 'Devastadora, ruidosa y única.' },
  { n: 'Revólver de cuarzo', k: 'rango', dado: '2d8', p: 125, fig: 'revolver', d: 'Pieza rara, con cristal en el tambor.' },
  { n: 'Revólver Cisne Negro', k: 'rango', dado: '2d8', p: 200, fig: 'revolver', d: 'Arma única.' },
  { n: 'Ropas o pieles', k: 'armadura', mit: 1, p: 10, d: 'Protección mínima.' },
  { n: 'Cota de malla', k: 'armadura', mit: 2, p: 35, d: 'Protección media.' },
  { n: 'Armadura de placas', k: 'armadura', mit: 3, p: 100, d: 'Protección pesada, de élite.' },
  { n: 'Armadura dragónica', k: 'armadura', mit: 4, p: 600, d: 'Legendaria. Casi indestructible.' },
  { n: 'Kit de alquimia', k: 'alquimia', p: 2, d: 'Materiales para fabricar 1 poción. Requiere mesa.' },
  { n: 'Mesa de alquimia', k: 'alquimia', p: 70, d: 'Laboratorio necesario para fabricar pociones.' },
  ...POCIONES.flatMap(([n, col, ps, f]) => ps.map((p, i) => ({ n: `Poción de ${n.toLowerCase()} nv. ${i + 1}`, k: 'alquimia', fam: n, niv: i + 1, dib: 'frasco', col, p, ...f(i + 1) }))),
  // El precio de las drogas no está definido: lo pone el GM
  { n: 'Sik', k: 'droga', p: 0, dib: 'gema', col: '#58a55c', uso: 'activo', gasta: true, ef: [{ t: 'stat', k: 'A', n: 2 }, { t: 'stat', k: 'I', n: -2 }], d: 'Mineral verde en polvo. Estimulante. En dosis altas provoca alucinaciones y puede matar.' },
  { n: 'Viter', k: 'droga', p: 0, dib: 'frasco', col: '#d9739b', uso: 'activo', gasta: true, ef: [{ t: 'stat', k: 'R', n: 2 }, { t: 'stat', k: 'A', n: -2 }], d: 'Té de una flor rosada de cinco pétalos. Relaja los músculos.' },
  { n: 'Phantom', k: 'droga', p: 0, dib: 'frasco', col: '#35b5b0', uso: 'activo', gasta: true, ef: [{ t: 'stat', k: 'C', n: 2 }, { t: 'stat', k: 'P', n: -2 }], d: 'Gas turquesa que se inhala al instante. Alucinógeno, adictivo desde la primera vez.' },
  { n: 'Vendajes', k: 'util', p: 1, vend: 1, d: 'Cura 1d4 + Supervivencia fuera de combate.' },
  { n: 'Cigarros', k: 'util', p: 2, d: 'Fumar tras un evento da +10% de XP. Máximo uno por evento.' },
  { n: 'Cuerda (15 m)', k: 'util', p: 2, d: 'Para escalar, atar o asegurar carga.' },
  { n: 'Yesca eterna', k: 'util', p: 5, d: 'Enciende fuego en 1 turno bajo lluvia o viento.' },
  { n: 'Botella de licor', k: 'util', p: 5, d: 'Desinfectante, soborno o combustible.' },
  { n: 'Piedra de afilar', k: 'util', p: 5, d: 'En un descanso: +1 de daño al primer ataque del siguiente combate.' },
  { n: 'Pico', k: 'util', p: 3, dib: 'pico', col: '#8d8f9c', d: 'Herramienta para romper roca.' },
  { n: 'Bomba de humo', k: 'util', p: 7, dib: 'bomba', col: '#6f7885', uso: 'activo', gasta: true, d: 'Distracción o cobertura.' },
  { n: 'Disfraz básico', k: 'util', p: 5, d: 'Ropa común, sin bonos.' },
  { n: 'Farol de aceite', k: 'util', p: 8, d: 'Ilumina 10 m. Sirve de molotov improvisado.' },
  { n: 'Kit de ganzúas', k: 'util', p: 12, d: 'Abre cerraduras. Se rompe si fallas por 5 o más.' },
  { n: 'Lupa de detective', k: 'util', p: 15, d: 'Ventaja en Investigación visual.' },
  { n: 'Esposas de acero', k: 'util', p: 20, d: 'Inmoviliza. Requiere Fuerza 18 para romperlas.' },
  { n: 'Instrumento fino', k: 'util', p: 20, d: '+2 a Carisma o actuación en posadas.' },
  { n: 'Disfraz bueno', k: 'util', p: 25, d: '+2 a Interpretación. Pasa inspecciones rápidas.' },
  { n: 'Trampa de caza', k: 'util', p: 25, d: '1d6 de daño e inmoviliza (Fuerza 12 para soltarse).' },
  { n: 'Caballo', k: 'util', p: 30, d: 'Duplica la velocidad de viaje y carga equipo.' },
  { n: 'Catalejo', k: 'util', p: 50, d: 'Ver a 1 km. +2 a Percepción en espacios abiertos.' },
  { n: 'Disfraz perfecto', k: 'util', p: 100, d: 'Identidad falsa completa: desventaja para descubrirte.' },
  { n: 'Armazón maestro', k: 'util', p: 150, d: 'Chasis para fusionar dos mejoras con un Maestro Armero.' },
];
const GRUPOS = [['melee', 'Cuerpo a cuerpo'], ['rango', 'A distancia'], ['armadura', 'Armaduras'], ['alquimia', 'Alquimia'], ['droga', 'Drogas'], ['util', 'Utilidad']];

// Grimorio de LyManager: [nombre, dados de daño o null, descripción tal como está allá]
const HECHIZOS = {
  1: [
    ['Dardo de plasma', '1d6', 'Proyectil rápido de energía. Daño: 1d6.'],
    ['Chispa estática', '1d4', 'Daño: 1d4. Efecto: El objetivo sufre una leve parálisis (-1 Agilidad 1 turno).'],
    ['Brisa cortante', '1d6', 'Ráfaga de aire afilado. Daño: 1d6. Efecto: Empuja 1 metro.'],
  ],
  2: [
    ['Látigo elemental', '1d8', 'Arma de plasma sostenida. Daño: 1d8. Mayor alcance que melé.'],
    ['Muro menor', null, 'Crea una barrera de tierra/hielo con 10 PV para cubrirse.'],
    ['Onda de choque', '1d6', 'Daño: 1d6 en un radio de 3 metros alrededor del lanzador.'],
  ],
  3: [
    ['Esfera ígnea', '1d12', 'Bola de fuego básica. Daño: 1d12.'],
    ['Atadura terrestre', null, 'Lodo o raíces atrapan al objetivo. Inmoviliza hasta superar tirada de Fuerza.'],
    ['Niebla densa', null, 'Crea un área donde todos tienen desventaja para atacar a distancia.'],
  ],
  4: [
    ['Lanza concentrada', '2d10', 'Daño masivo a 1 objetivo: 2d10.'],
    ['Tormenta eléctrica', '3d8', '3 rayos que caen donde elijas. Cada uno hace 1d8.'],
    ['Cúpula de estasis', null, 'Protege a 1 aliado; no puede moverse, pero es invulnerable por 1 turno.'],
  ],
  5: [
    ['Fisura volcánica', '4d6', 'Rompe el suelo en línea recta. Daño: 4d6 a todos en la línea.'],
    ['Inversión gravitatoria', null, 'Lanza a enemigos al aire y los deja caer. Daño de caída y los derriba.'],
    ['Armadura de plasma', null, 'Da -4 Mitigación al lanzador y daña a quien lo ataque cuerpo a cuerpo.'],
  ],
  6: [
    ['Infierno', '6d6', 'Tormenta de fuego en área enorme. Daño: 6d6. Quema todo el terreno.'],
    ['Cero absoluto', '4d8', 'Congela el ambiente. Daño: 4d8 y todos los enemigos pierden su próximo turno.'],
    ['Singularidad', '5d10', 'Agujero negro temporal. Atrae a todos al centro y aplasta por 5d10.'],
  ],
};
const OSCUROS = {
  1: [
    ['Drenar sangre menor', '1d6', 'Daño: 1d6. El hechicero se cura la mitad del daño infligido.'],
    ['Susurro de terror', null, 'Sin daño. El objetivo siente pánico y tiene Desventaja en su próximo ataque.'],
    ['Toque de necrosis', '1d4', 'Daño: 1d4. La herida no se puede curar con magia ni pociones durante ese combate.'],
  ],
  2: [
    ['Mal de ojo', null, 'Mirada maldita. El enemigo pierde -2 a todas sus tiradas de defensa/mitigación por 2 turnos.'],
    ['Aguja vudú', '1d8', 'Daño: 1d8. Afecta el interior del cuerpo; ignora cualquier armadura o mitigación física.'],
    ['Cegar', null, 'Sombras cubren los ojos del objetivo. Falla automáticamente ataques a más de 2 metros de distancia.'],
  ],
  3: [
    ['Levantar cadáver', '1d6', 'Anima 1 cuerpo fresco. Tiene 5 PV, ataca por 1d6 en tu turno y muere de un solo golpe.'],
    ['Enjambre de moscas', '1d6', 'Daño: 1d6 por turno al objetivo. Lo persigue constantemente e impide su concentración.'],
    ['Hervir la sangre', '2d6', 'Daño: 2d6. Daño interno masivo. Solo funciona en criaturas vivas.'],
  ],
  4: [
    ['Posesión menor', null, 'Control mental rápido. Obligas a un enemigo a realizar 1 ataque contra un aliado suyo en su turno.'],
    ['Explosión de cadáver', '3d6', 'Detonas un cuerpo sin vida en el suelo. Daño: 3d6 a todos en el radio de la explosión.'],
    ['Maldición del eco', null, 'Vínculo de dolor. El objetivo sufre exactamente el mismo daño que reciba el hechicero por 2 turnos.'],
  ],
  5: [
    ['Robar alma', '4d8', 'Daño: 4d8. Si el ataque mata al objetivo, su alma otorga un aumento de poder temporal al hechicero.'],
    ['Marioneta de carne', null, 'Tomas el control completo de los movimientos de un enemigo de mente débil por todo el combate.'],
    ['Banquete oscuro', '3d6', 'Daño en área: 3d6. Te curas el 50% de TODO el daño sumado que hagas a los múltiples objetivos.'],
  ],
  6: [
    ['Avatar de la muerte', null, 'Inmune a daño físico por 2 turnos. Tus ataques matan automáticamente si el enemigo tiene menos de 20 PV.'],
    ['Resurrección impía', null, 'Revive a un aliado caído con 100% de PV. Costo: El revivido pierde 1 punto permanente en una estadística.'],
    ['Palabra de poder: morir', null, 'Si el objetivo tiene 20 PV o menos, su corazón se detiene al instante.'],
  ],
};

const LUGARES = ['Megapoli', 'Luthum', 'Capstalia', 'Kastedely', 'Viflos', 'Brilam', 'Gehema', 'Ferbass', 'Stellium', 'Ubszor', 'Dawar', 'Debhor', 'Devise', 'Insule', 'Polux', 'Shvine', 'Siklain', 'Vogen', 'Krieger', 'Phada Norte', 'Phada Sur', 'Phada Este', 'Phada Oeste'];
const ALINEA = [['Legal', 'Neutral', 'Ilegal', 'Caótico'], ['Empático', 'Neutral', 'Egoísta', 'Malo']]; // las opciones de LyManager

// Reglas donde el manual y el system prompt no coinciden: cada mesa elige.
const REGLAS = [
  { id: 'inic', n: 'Iniciativa', op: [['tirada', '1d20 + Agilidad'], ['fija', 'Agilidad fija']] },
  { id: 'dano', n: 'Daño', op: [['minimo', 'El bono es el mínimo'], ['suma', 'El bono se suma']] },
  { id: 'magia', n: 'Dificultad de la magia', op: [['tabla', 'Según nivel'], ['gm', 'La decide el GM']] },
  { id: 'tactica', n: 'Arma táctica a distancia', op: [['repite', 'Repite 1 y 2'], ['dif', '-2 a la dificultad']] },
];
const REGLAS_BASE = { inic: 'tirada', dano: 'minimo', magia: 'tabla', tactica: 'repite' };
