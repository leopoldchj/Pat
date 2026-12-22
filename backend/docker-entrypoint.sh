#!/bin/sh
set -eu

for name in DEBUG SECRET_KEY \
    DATABASE_NAME DATABASE_USERNAME DATABASE_PASSWORD DATABASE_HOST DATABASE_PORT \
    MAIL_HOST MAIL_PORT MAIL_USERNAME MAIL_PASSWORD \
    ALLOWED_HOSTS ALLOWED_CORS \
    AWS_ACCESS_KEY AWS_ACCESS_SECRET AWS_REGION AWS_BUCKET_NAME; do
    if [ -z "$(printenv "$name")" ]; then
        echo "Missing $name" >&2
        exit 1
    fi
done

# The static volume outlives the image, and Docker only fills it when empty.
# --clear: collectstatic compares dates and could skip files on a rollback.
python manage.py collectstatic --noinput --clear

# exec: daphne must receive the stop signal to close its connections cleanly
exec daphne -b 0.0.0.0 -p 8000 backend.asgi:application
