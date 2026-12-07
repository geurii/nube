// FILTRO DE TEMAS: la fabrica publica sola, asi que NO debe tocar temas violentos, sexuales o muy sensibles (ni apto para anunciantes ni para el canal).
// Dos capas: 1) el titulo del articulo; 2) cuantas palabras violentas trae el texto fuente. Devuelve {ok, motivo}.
const TITULO_NO = /ripper|murder|massacre|genocide|holocaust|\brape|serial killer|assassinat|suicide|terroris|terror attack|abuse|tortur|lynch|slavery|\bnazi|hitler|isis\b|9\/11|september 11|shooting|bombing|execution|mass grave|cannibal|child|pedophil|incest|porn|escort|prostitut|sex\b|sexual/i;
const TEXTO_NO = /\b(murder(?:ed|s|er|ers)?|kill(?:ed|ing|er|ers)|stabb(?:ed|ing)|rap(?:e|ed|es|ist)|mutilat\w*|massacr\w*|tortur\w*|corpse|genocide|suicide|behead\w*|dismember\w*|victims?|homicides?|bodies)\b/gi;
export const temaApto = (titulo, texto = '') => {
  if (TITULO_NO.test(String(titulo))) return {ok: false, motivo: 'el título trae un tema violento o sensible'};
  const n = (String(texto).slice(0, 7000).match(TEXTO_NO) ?? []).length;
  if (n >= 7) return {ok: false, motivo: `el texto fuente es muy violento (${n} menciones de muerte o violencia)`};
  return {ok: true, motivo: ''};
};
