#!/usr/bin/env bash
# Backend for the prototype: local SQLite database with two demo accounts.
# It never reads the production settings and cannot send mail or reach S3:
# pictures stay in world/.demo-photos.
set -euo pipefail
cd "$(dirname "$0")/../.."

export DEBUG=True USE_LOCAL_DB=True SECRET_KEY=local-prototype-only-secret-key-0123456789
export ALLOWED_HOSTS=127.0.0.1,localhost
export MAIL_HOST=127.0.0.1 MAIL_PORT=9 MAIL_USERNAME=demo MAIL_PASSWORD=demo
export AWS_ACCESS_KEY=demo AWS_ACCESS_SECRET=demo AWS_REGION=eu-west-3 AWS_BUCKET_NAME=demo
export AWS_ENDPOINT_URL=http://127.0.0.1:9100 AWS_REQUEST_CHECKSUM_CALCULATION=when_required AWS_RESPONSE_CHECKSUM_VALIDATION=when_required

uv run python world/scripts/local_storage.py &
storage=$!
trap 'kill $storage' EXIT

uv run python manage.py migrate --verbosity 0
uv run python manage.py shell --verbosity 0 <<'PYTHON'
from django.contrib.auth.models import User
from core.models import Album, Message

User.objects.filter(username="elle").update(username="aurianne", email="aurianne@example.invalid")
for username in ("leo", "aurianne"):
    if not User.objects.filter(username=username).exists():
        User.objects.create_user(username, f"{username}@example.invalid", "demo")
if not Message.objects.exists():
    leo, aurianne = User.objects.get(username="leo"), User.objects.get(username="aurianne")
    for user, text in ((leo, "Coucou ! Tu as vu l'agneau près de la Maison Fournaise ?"), (aurianne, "Ouiii, il est trop mignon"), (aurianne, "On va patiner à Montréal après ?")):
        Message.objects.create(user=user, message=text)
if not Album.objects.exists():
    for title in ("Chatou", "Montréal sous la neige", "Vacances à Menton"):
        Album.objects.create(title=title, description="")
PYTHON
uv run python manage.py runserver 127.0.0.1:8000 --noreload
