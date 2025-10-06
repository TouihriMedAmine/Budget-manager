from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path
from django.conf import settings
from django.conf.urls.static import static


def health(_request):
	return JsonResponse({'status': 'ok'})


urlpatterns = [
	path('admin/', admin.site.urls),
	path('api/', include('budget.urls')),
	path('health/', health),
]
# Serve uploaded media files (avatars) from Django in all environments
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

