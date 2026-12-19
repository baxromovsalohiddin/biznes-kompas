"""Django settings for the Biznes Kompas API.

No database: the API only serves files that are already in data/.
"""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = BASE_DIR.parent

# Dev-only default; set DJANGO_SECRET_KEY in any shared environment.
SECRET_KEY = os.environ.get(
    "DJANGO_SECRET_KEY", "dev-only-insecure-biznes-kompas-secret-key"
)
DEBUG = os.environ.get("DJANGO_DEBUG", "1") == "1"
ALLOWED_HOSTS = os.environ.get(
    "DJANGO_ALLOWED_HOSTS", "127.0.0.1,localhost,testserver"
).split(",")

# Folder with snapshot CSVs, catalog.json, definition-log.json, reported-figures.json.
DATA_DIR = Path(os.environ.get("BIZNES_KOMPAS_DATA_DIR", REPO_ROOT / "data"))

INSTALLED_APPS = [
    "api.apps.ApiConfig",
]

MIDDLEWARE = [
    "biznes_kompas.cors.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
]

# Production (PythonAnywhere): set DJANGO_DEBUG=0, DJANGO_SECRET_KEY,
# DJANGO_ALLOWED_HOSTS=tonibey.pythonanywhere.com and
# DJANGO_CORS_ORIGINS=https://*.pages.dev (see backend/DEPLOY.md).
if not DEBUG:
    if SECRET_KEY.startswith("dev-only"):
        raise RuntimeError("Set DJANGO_SECRET_KEY when DJANGO_DEBUG=0")
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_CONTENT_TYPE_NOSNIFF = True

# API only: no admin, no templates, so no static files to collect.

ROOT_URLCONF = "biznes_kompas.urls"
WSGI_APPLICATION = "biznes_kompas.wsgi.application"

# The backend has no models; it loads data/ into memory at startup.
DATABASES = {}

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = False
USE_TZ = True

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

TEST_RUNNER = "biznes_kompas.test_runner.Runner"
