# 08 — Seguridad y privacidad

## Principios

- Mínimo privilegio y scopes mínimos.
- Separar desarrollo, staging y producción.
- Cifrar tráfico y secretos en reposo.
- No subir tokens, cookies, contraseñas ni datos personales al repositorio.
- Retención limitada y borrado documentado.
- Auditoría de acciones administrativas.
- Acceso por roles y sesiones protegidas.

## GitHub

- Proteger `main` y requerir revisión antes de integrar cambios.
- Usar GitHub Actions secrets para CI cuando sea necesario.
- Fijar versiones de actions por SHA en workflows de producción.
- Activar escaneo de secretos y dependencias.
- No imprimir variables de entorno en logs.
- Revisar permisos de `GITHUB_TOKEN`; usar permisos mínimos.

## Datos personales

Los comentarios pueden contener datos personales. Guardar solo lo necesario, limitar quién puede verlos, definir una política de retención y atender solicitudes de eliminación conforme a obligaciones aplicables.

## Incidentes

1. Revocar/rotar credencial afectada.
2. Deshabilitar integración comprometida.
3. Identificar alcance y ventana temporal.
4. Preservar logs sin exponer secretos.
5. Corregir causa y documentar medidas.
6. Notificar según requisitos legales y contractuales aplicables.
