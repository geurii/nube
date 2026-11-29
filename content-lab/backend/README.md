# Backend MVP

API mínima para calcular prioridades de revisión editorial con métricas importadas/autorizadas. No integra Meta todavía y no reproduce publicaciones.

## Requisitos

- Python 3.11+
- Instalar dependencias: `python -m pip install -e ".[dev]"`

## Ejecutar

Desde `content-lab/backend`:

```bash
uvicorn app.main:app --reload
```

- Health: `GET /health`
- Ranking: `POST /v1/rank`
- OpenAPI local: `/docs`

## Pruebas

```bash
pytest
```

## Ejemplo de petición

```json
{
  "videos": [
    {
      "video_id": "reel-001",
      "platform": "instagram",
      "format": "reel",
      "published_at": "2026-11-28T12:00:00Z",
      "captured_at": "2026-11-29T12:00:00Z",
      "reach": 1000,
      "likes": 2,
      "comments": 0,
      "shares": 0
    },
    {
      "video_id": "reel-002",
      "platform": "instagram",
      "format": "reel",
      "published_at": "2026-11-28T10:00:00Z",
      "captured_at": "2026-11-29T12:00:00Z",
      "reach": 1200,
      "likes": 18,
      "comments": 2,
      "shares": 1
    },
    {
      "video_id": "reel-003",
      "platform": "instagram",
      "format": "reel",
      "published_at": "2026-11-28T08:00:00Z",
      "captured_at": "2026-11-29T12:00:00Z",
      "reach": 900,
      "likes": 10,
      "comments": 1,
      "shares": 0
    }
  ]
}
```

El motor compara cada vídeo con pares de la misma plataforma, formato y antigüedad aproximada. Requiere al menos tres vídeos con datos válidos por cohorte. Los datos ausentes nunca se convierten en cero.
