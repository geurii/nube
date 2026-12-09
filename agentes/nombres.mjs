// REGLA DEL DUENO: sin nombres de personas reales. Cuando el verificador los encuentra, se cambian solos por "el protagonista"
// (y "otra persona" para los demas) en vez de tirar la historia entera, que era la causa de que el largo se quedara en 2 de 5 secretos.
const ESCAPE = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const MINUSCULAS = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'von', 'van', 'da', 'di', 'y', 'jr', 'sr']);
const ETIQUETAS = ['el protagonista', 'otra persona', 'un tercero', 'alguien mas'];
const enPalabra = (p) => new RegExp(`(?<![\\p{L}])${ESCAPE(p)}(?![\\p{L}])`, 'gu');

export const quitarNombres = (texto, nombres) => {
  let t = String(texto);
  const piezas = new Map();
  for (const [k, n] of (nombres ?? []).entries()) {
    const completo = String(n).replace(/\s+/g, ' ').trim();
    if (completo.length < 3) continue;
    const etiqueta = ETIQUETAS[Math.min(k, 3)];
    if (!piezas.has(completo)) piezas.set(completo, etiqueta);
    for (const p of completo.split(' ')) {
      const limpia = p.replace(/[.,]/g, '');
      if (limpia.length >= 3 && !MINUSCULAS.has(limpia.toLowerCase()) && /^\p{Lu}/u.test(limpia) && !piezas.has(limpia)) piezas.set(limpia, etiqueta);
    }
  }
  for (const [p, etiqueta] of [...piezas].sort((a, b) => b[0].length - a[0].length)) t = t.replace(enPalabra(p), etiqueta);
  t = t.replace(/\b(Jr|Sr)\.?/g, '').replace(/(el protagonista[\s,]+){2,}/gi, 'el protagonista ')
    .replace(/\bde el protagonista/gi, 'del protagonista').replace(/\ba el protagonista/gi, 'al protagonista')
    .replace(/(^|[.!?¿¡]\s+)el protagonista/g, (m, a) => a + 'El protagonista')
    .replace(/(^|[.!?¿¡]\s+)otra persona/g, (m, a) => a + 'Otra persona')
    .replace(/\s{2,}/g, ' ').replace(/\s+([.,;:!?])/g, '$1');
  return t.trim();
};
export const quedaAlgunNombre = (texto, nombres) =>
  (nombres ?? []).some((n) => String(n).split(/\s+/).some((p) => { const l = p.replace(/[.,]/g, ''); return l.length >= 4 && /^\p{Lu}/u.test(l) && enPalabra(l).test(String(texto)); }));
