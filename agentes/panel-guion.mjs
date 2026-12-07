// El PANEL DE 8 ESPECTADORES fue ELIMINADO por decision del usuario (diciembre 2026): ya no juzga guiones ni gasta llamadas de IA.
// Queda este stub solo para que el codigo antiguo (oficina, serie) siga cargando sin errores. Siempre aprueba y no inventa numeros.
// La unica revision que frena un video es la TECNICA (imagen/sonido rotos, coherencia): agentes/fabrica.mjs -> revisarVideo y agentes/panel.mjs.
export const CRITICOS = [];
export const RETENCION_MINIMA = 0;
export const retencionEstimada = () => null;
export const decidir = () => ({aprobado: true, gustos: 0, pasan: 0, retencion: null, rechazoPorRetencion: false});
export const evaluarGuionConPanel = async () => ({aprobado: true, sinPanel: true, resumen: 'Sin panel de espectadores (eliminado): solo cuenta la revisión técnica.', mejora: '', votos: [], gustos: 0, pasan: 0, retencion: null});
