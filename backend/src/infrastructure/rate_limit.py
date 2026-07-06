from time import monotonic

from fastapi import HTTPException, Request, status

from src.infrastructure.settings import get_settings

hits: dict[str, list[float]] = {}


async def rate_limit(request: Request) -> None:
    settings = get_settings()
    now = monotonic()
    key = request.client.host if request.client else "unknown"
    window_start = now - settings.rate_limit_window_seconds
    recent = [item for item in hits.get(key, []) if item > window_start]
    if len(recent) >= settings.rate_limit_requests:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Muitas requisicoes")
    recent.append(now)
    hits[key] = recent
