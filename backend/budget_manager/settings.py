import os
from pathlib import Path
from dotenv import load_dotenv
from corsheaders.defaults import default_headers, default_methods

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.getenv('DJANGO_SECRET_KEY', 'dev-secret-key-change-me')
DEBUG = os.getenv('DEBUG', '1') == '1'

# ✅ Updated to include Render domain
ALLOWED_HOSTS = os.getenv(
    'ALLOWED_HOSTS',
    '127.0.0.1,localhost,budget-manager-dy4k.onrender.com'
).split(',')

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'rest_framework.authtoken',
    'corsheaders',
    'django_filters',
    'cloudinary',
    'cloudinary_storage',
    'budget',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'budget_manager.simple_cors.SimpleCORSAlwaysMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'budget_manager.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'budget_manager.wsgi.application'
ASGI_APPLICATION = 'budget_manager.asgi.application'

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
STATICFILES_DIRS = [BASE_DIR / 'static']

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

REST_FRAMEWORK = {
    'DEFAULT_FILTER_BACKENDS': ['django_filters.rest_framework.DjangoFilterBackend'],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework.authentication.TokenAuthentication',
    ],
}

# Email configuration (override via env to send real emails even in DEBUG)
EMAIL_BACKEND = os.getenv('EMAIL_BACKEND', 'django.core.mail.backends.console.EmailBackend' if DEBUG else 'django.core.mail.backends.smtp.EmailBackend')
EMAIL_HOST = os.getenv('EMAIL_HOST', '')
EMAIL_PORT = int(os.getenv('EMAIL_PORT', '587'))
EMAIL_HOST_USER = os.getenv('EMAIL_HOST_USER', '')
EMAIL_HOST_PASSWORD = os.getenv('EMAIL_HOST_PASSWORD', '')
EMAIL_USE_TLS = os.getenv('EMAIL_USE_TLS', '1') == '1'
EMAIL_USE_SSL = os.getenv('EMAIL_USE_SSL', '0') == '1'
# Timeout for SMTP operations to avoid upstream 502s on slow networks
EMAIL_TIMEOUT = int(os.getenv('EMAIL_TIMEOUT', '15'))
# Prefer using the authenticated SMTP user as the default from to avoid provider rejections (e.g., Gmail)
DEFAULT_FROM_EMAIL = os.getenv(
    'DEFAULT_FROM_EMAIL',
    (EMAIL_HOST_USER or ('dev@localhost' if DEBUG else 'no-reply@example.com'))
)
# Optional: HTTP email provider (e.g., Resend). If set, we'll use HTTP API instead of SMTP.
EMAIL_HTTP_PROVIDER = os.getenv('EMAIL_HTTP_PROVIDER', '')  # 'resend'
EMAIL_HTTP_API_KEY = os.getenv('EMAIL_HTTP_API_KEY', '')
EMAIL_HTTP_FROM = os.getenv('EMAIL_HTTP_FROM', DEFAULT_FROM_EMAIL)

# Auto-detect common provider keys from .env if explicit settings are not provided
if not EMAIL_HTTP_PROVIDER and not EMAIL_HTTP_API_KEY:
    RESEND_API_KEY = os.getenv('RESEND_API_KEY', '')
    if RESEND_API_KEY:
        EMAIL_HTTP_PROVIDER = 'resend'
        EMAIL_HTTP_API_KEY = RESEND_API_KEY
        # Allow optional override for from address
        EMAIL_HTTP_FROM = os.getenv('RESEND_FROM', EMAIL_HTTP_FROM)
    else:
        SENDGRID_API_KEY = os.getenv('SENDGRID_API_KEY', '')
        if SENDGRID_API_KEY:
            EMAIL_HTTP_PROVIDER = 'sendgrid'
            EMAIL_HTTP_API_KEY = SENDGRID_API_KEY
            EMAIL_HTTP_FROM = os.getenv('SENDGRID_FROM', EMAIL_HTTP_FROM)
CORS_ALLOW_ALL_ORIGINS = os.getenv('CORS_ALLOW_ALL_ORIGINS', '0') == '1' or DEBUG
default_cors = 'http://localhost:5173,http://127.0.0.1:5173,https://budget-manager-dy4k.onrender.com,https://touihrimedamine.github.io'
cors_from_env = os.getenv('CORS_ALLOWED_ORIGINS')
if not cors_from_env or not cors_from_env.strip():
    cors_from_env = default_cors
CORS_ALLOWED_ORIGINS = [origin for origin in cors_from_env.split(',') if origin]

# ✅ Added your Render domain to CSRF trusted origins
csrf_default = 'http://localhost:5173,http://127.0.0.1:5173,https://budget-manager-dy4k.onrender.com,https://touihrimedamine.github.io'
csrf_from_env = os.getenv('CSRF_TRUSTED_ORIGINS')
if not csrf_from_env or not csrf_from_env.strip():
    csrf_from_env = csrf_default
CSRF_TRUSTED_ORIGINS = [origin for origin in csrf_from_env.split(',') if origin]

# Be explicit about headers/methods commonly used by the SPA
CORS_ALLOW_HEADERS = list(default_headers) + [
    'authorization',
    'content-type',
]
CORS_ALLOW_METHODS = list(default_methods)
# Only enable credentials if explicitly requested via env (default off for static hosting frontends)
CORS_ALLOW_CREDENTIALS = os.getenv('CORS_ALLOW_CREDENTIALS', '0') == '1'

MEDIA_URL = os.getenv('MEDIA_URL', '/media/')
MEDIA_ROOT = Path(os.getenv('MEDIA_ROOT', str(BASE_DIR / 'media')))

# Frontend base URL used in emails (login links)
FRONTEND_BASE_URL = os.getenv('FRONTEND_BASE_URL', (CORS_ALLOWED_ORIGINS[0] if CORS_ALLOWED_ORIGINS else 'http://localhost:5173'))
# Explicit login URL (useful for GitHub Pages). Defaults to FRONTEND_BASE_URL.
FRONTEND_LOGIN_URL = os.getenv('FRONTEND_LOGIN_URL', FRONTEND_BASE_URL)

# Cloudinary configuration (optional; used when env vars provided)
CLOUDINARY_URL = os.getenv('CLOUDINARY_URL', '')
if CLOUDINARY_URL:
    DEFAULT_FILE_STORAGE = 'cloudinary_storage.storage.MediaCloudinaryStorage'
    # Optional: set a folder to namespace uploads
    CLOUDINARY_STORAGE = {
        'CLOUD_NAME': os.getenv('CLOUDINARY_CLOUD_NAME', ''),
        'API_KEY': os.getenv('CLOUDINARY_API_KEY', ''),
        'API_SECRET': os.getenv('CLOUDINARY_API_SECRET', ''),
        'SECURE': True,
    }
