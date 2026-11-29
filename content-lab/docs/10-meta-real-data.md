# Conexión real a Instagram Insights

Este conector consulta datos reales de una cuenta profesional autorizada. Es de solo lectura: no reproduce, visita, comenta ni modifica publicaciones.

## Requisitos de Meta

- Una cuenta de Instagram profesional (Business o Creator).
- Una app registrada en Meta for Developers y un token concedido por el titular de la cuenta.
- El ID de la cuenta profesional de Instagram.
- Permisos aplicables al tipo de inicio de sesión:
  - Instagram Login: \`instagram_business_basic\` y \`instagram_business_manage_insights\`.
  - Facebook Login: \`instagram_basic\`, \`instagram_manage_insights\` y \`pages_read_engagement\`; pueden aplicar permisos adicionales según los roles y la configuración empresarial.
- La persona que autoriza debe tener acceso suficiente a la cuenta conectada.

Consulta la documentación oficial vigente antes de solicitar permisos: https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media/insights

## Secrets que debe añadir el propietario del repositorio

En GitHub: Settings → Secrets and variables → Actions → New repository secret.

| Secret | Valor |
|---|---|
| \`META_ACCESS_TOKEN\` | Token autorizado del titular, nunca escrito en el código |
| \`META_IG_USER_ID\` | ID de la cuenta profesional que se consultará |

No pegues tokens en Issues, commits, chats públicos ni archivos del repositorio.

## Ejecución

Después de integrar el PR a \`main\`:

1. Abre Actions.
2. Selecciona **Content Lab — Real Instagram Insights Sync**.
3. Pulsa **Run workflow**.
4. Elige el host correspondiente al login usado: \`graph.facebook.com\` para Facebook Login o \`graph.instagram.com\` para Instagram Login.
5. Descarga los artefactos \`instagram_metrics\` e \`instagram_ranking\`.

La sincronización usa Graph API v27.0 por defecto. Puedes cambiar la versión desde el workflow si Meta publica una nueva versión compatible.

## Datos y límites de interpretación

- Solo consulta vídeos propios accesibles desde la cuenta profesional autorizada.
- Solicita \`views,reach,likes,comments,shares,saved,total_interactions\`. Meta puede omitir métricas que no estén disponibles para un medio concreto.
- Los datos ausentes se guardan como ausentes; nunca se convierten automáticamente en cero.
- La API puede tardar hasta 48 horas en reflejar métricas.
- La disponibilidad cambia por tipo de medio, permisos y tipo de inicio de sesión.
- El ranking compara métricas observadas y no predice visualizaciones futuras.

## Facebook Pages

Facebook Video Insights es un conector distinto: requiere Page access token y los permisos/tareas que Meta exige para la Page, incluidos \`read_insights\`, \`pages_manage_engagement\` y tarea \`ANALYZE\` según la documentación de Video Insights. No reutilices automáticamente el token de Instagram; primero verifica el login flow y los permisos de la Page.

Documentación oficial: https://developers.facebook.com/docs/graph-api/reference/video/video_insights/
