# 05 — Integración con Meta

## Enfoque

Usar exclusivamente productos, endpoints, scopes y flujos OAuth oficiales que correspondan a la cuenta y al tipo de perfil. La disponibilidad de insights y comentarios depende de la plataforma, tipo de cuenta, permisos aprobados, revisión de aplicación y versión de API.

Antes de implementar:
1. Identificar si la cuenta es Facebook Page, Instagram Professional u otra.
2. Crear/configurar una app en Meta for Developers.
3. Confirmar los permisos exactos y el proceso de revisión aplicable.
4. Consultar documentación vigente del endpoint requerido.
5. Probar con una cuenta de desarrollo autorizada y datos mínimos.

## Diseño del conector

Interfaz interna sugerida:
- `authorize()`: inicia OAuth oficial.
- `refresh_credentials()`: renueva cuando el flujo lo permita.
- `list_media(cursor)`: lista publicaciones disponibles.
- `get_insights(media_id, period)`: obtiene métricas permitidas.
- `list_comments(media_id, cursor)`: lee comentarios autorizados.
- `healthcheck()`: valida conexión y scopes.

Los nombres anteriores son contratos internos, no promesas de que todos los endpoints estén disponibles para todas las cuentas.

## Reglas

- Solicitar solo scopes necesarios.
- Mostrar estado de permisos y fecha de última sincronización.
- Respetar límites, paginación, expiración y políticas de retención.
- No scraping, no automatización de navegador para sustituir APIs, no almacenamiento de contraseñas.
- No escribir respuestas ni moderar automáticamente en la primera versión.
- Si un permiso falta, mostrar “no autorizado”; nunca inferir datos.

## Credenciales

Guardar tokens en un gestor de secretos o variables protegidas del entorno. Nunca en commits, issues, logs, capturas ni archivos `.env` versionados. El archivo `.env.example` solo contiene nombres y valores ficticios.
