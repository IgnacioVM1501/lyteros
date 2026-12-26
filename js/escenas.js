// Ciudades de Lyteros: acuarelas en escenas/*.webp con algo de movimiento encima. Cada una trae los colores de la interfaz.
// Dibujo de 400 x 640 con 20 de margen a los lados; el suelo empieza en y≈560.

const ESCENAS = {
  megapoli: { n: 'Megapoli', c: { panel: '#4d1d33', alto: '#6b2b45', linea: '#8f4860', acento: '#ffb765', tinta: '#fff3ea', suave: '#f0c3c4' } },
  capstalia: { n: 'Capstalia', c: { panel: '#0b4450', alto: '#125d6a', linea: '#2f8490', acento: '#ffa673', tinta: '#eefcfb', suave: '#a9dcdc' } },
  kastedely: { n: 'Kastedely', c: { panel: '#343a7c', alto: '#474e9a', linea: '#6b72bf', acento: '#ffc3d3', tinta: '#f7f5ff', suave: '#c7caf2' } },
  viflos: { n: 'Viflos', c: { panel: '#74204f', alto: '#91305f', linea: '#b8557f', acento: '#ffd3a1', tinta: '#fff2f5', suave: '#f7bfd2' } },
  dawar: { n: 'Dawar', c: { panel: '#184230', alto: '#22593f', linea: '#417d5c', acento: '#f7d65f', tinta: '#f3fbee', suave: '#b5dcbd' } },
  devise: { n: 'Devise', c: { panel: '#372d42', alto: '#4a3e58', linea: '#6e5f7e', acento: '#ff8772', tinta: '#fbf3f3', suave: '#d0c1d3' } },
  siklain: { n: 'Siklain', c: { panel: '#51331f', alto: '#6b472d', linea: '#92694a', acento: '#a5f08f', tinta: '#fff6ea', suave: '#e6c7a5' } },
  phada: { n: 'Phada', c: { panel: '#7a2718', alto: '#983722', linea: '#c05c3e', acento: '#ffdc7d', tinta: '#fff5ea', suave: '#f9c7ac' } },
};

let _uid = 0;
function escena(id) {
  if (!ESCENAS[id]) id = 'megapoli';
  const u = 'es' + (++_uid); let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647, ri = (a, b) => a + rnd() * (b - a);
  const flota = (n, cl, dib) => Array.from({ length: n }, () => `<g class="${cl}" style="animation-delay:${-ri(0, 9).toFixed(1)}s;--x:${ri(-40, 40).toFixed(0)}px"><g transform="translate(${ri(10, 390).toFixed(0)} ${ri(180, 540).toFixed(0)})">${dib}</g></g>`).join('');
  const humo = (x, y, f) => `<radialGradient id="${u}${x}"><stop offset="0" stop-color="${f}" stop-opacity=".6"/><stop offset="1" stop-color="${f}" stop-opacity="0"/></radialGradient>` + [0, 1, 2].map(i => `<circle class="humo" style="animation-delay:${-i * 2.1}s" cx="${x}" cy="${y}" r="18" fill="url(#${u}${x})"/>`).join('');
  const vida = {
    megapoli: () => humo(92, 296, '#ffe0c4') + humo(300, 280, '#ffe0c4'),
    capstalia: () => humo(160, 400, '#d8f3f0') + Array.from({ length: 26 }, () => `<path class="lluvia" style="animation-delay:${-ri(0, 1.2).toFixed(2)}s" d="M${ri(-10, 430).toFixed(0)} -30 l-6 30" stroke="#e6fbf8" stroke-width="1.3" opacity=".45"/>`).join(''),
    kastedely: () => flota(14, 'cae', '<circle r="2.8" fill="#fff" opacity=".85"/>'),
    viflos: () => flota(12, 'cae', '<path d="M-5 0 C-3 -4 3 -4 5 0 C2 3 -2 3 -5 0Z" fill="#f3a9c2" opacity=".85"/>'),
    dawar: () => flota(16, 'luciernaga', '<circle r="6" fill="#fff6a8" opacity=".3"/><circle r="2.4" fill="#fffbd6"/>'),
    devise: () => humo(87, 236, '#6b5f74') + humo(347, 236, '#6b5f74') + flota(12, 'sube', '<circle r="2" fill="#ff9b73" opacity=".8"/>'),
    siklain: () => flota(12, 'sube', '<path d="M0 -4 L3 0 L0 4 L-3 0Z" fill="#b6f0ac" opacity=".85"/>'),
    phada: () => '',
  }[id]();
  return `<svg class="escena-svg" viewBox="0 0 400 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="plx" style="--k:.5"><image href="escenas/${id}.webp" x="-20" y="-10" width="440" height="660" preserveAspectRatio="none"/></g>${vida}</svg>`;
}
