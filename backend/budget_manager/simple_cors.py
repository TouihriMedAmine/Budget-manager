from django.http import HttpResponse
from django.conf import settings


class SimpleCORSAlwaysMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Short-circuit preflight
        if request.method == 'OPTIONS':
            response = HttpResponse()
        else:
            response = self.get_response(request)
        self._attach_cors_headers(response, request)
        return response

    def _allowed_origin(self, request) -> str:
        origin = request.headers.get('Origin') or ''
        allow_all = getattr(settings, 'CORS_ALLOW_ALL_ORIGINS', False)
        allowed = set(getattr(settings, 'CORS_ALLOWED_ORIGINS', []) or [])
        if allow_all:
            return origin or '*'
        if origin and origin in allowed:
            return origin
        return ''

    def _attach_cors_headers(self, response, request) -> None:
        origin = self._allowed_origin(request)
        if not origin:
            return
        response.headers['Access-Control-Allow-Origin'] = origin
        # Avoid clobbering an existing Vary
        existing_vary = response.headers.get('Vary')
        response.headers['Vary'] = f"{existing_vary}, Origin" if existing_vary else 'Origin'
        response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
        response.headers['Access-Control-Allow-Headers'] = 'Authorization, Content-Type'
        if getattr(settings, 'CORS_ALLOW_CREDENTIALS', False):
            response.headers['Access-Control-Allow-Credentials'] = 'true'

