#!/bin/sh
set -e

# Fix line endings if .env was created on Windows
if [ -f .env ]; then
    sed -i 's/\r$//' .env
fi

# Ensure storage directories exist and are writable
mkdir -p \
    storage/app/public \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    bootstrap/cache
touch storage/logs/laravel.log
chmod -R 777 storage bootstrap/cache

# Install dependencies in local development
if [ "$APP_ENV" = "local" ]; then
    echo "Local environment: checking dependencies..."

    if [ ! -d "vendor" ]; then
        echo "Installing PHP dependencies..."
        composer install --no-interaction --prefer-dist
    fi

    if [ ! -d "node_modules" ]; then
        echo "Installing Node dependencies..."
        npm ci
    fi
fi

# Generate app key if missing
if [ -f .env ] && ! grep -q "APP_KEY=base64:" .env; then
    echo "Generating application key..."
    php artisan key:generate --ansi
fi

# Wait for MySQL to be ready
if [ "$DB_CONNECTION" = "mysql" ]; then
    echo "Waiting for MySQL at ${DB_HOST:-db}:${DB_PORT:-3306}..."
    counter=0
    until php -r "try { new PDO('mysql:host=${DB_HOST:-db};port=${DB_PORT:-3306};dbname=${DB_DATABASE:-website}', '$DB_USERNAME', '$DB_PASSWORD'); exit(0); } catch (Exception \$e) { exit(1); }"; do
        counter=$((counter + 1))
        if [ $counter -gt 30 ]; then
            echo "MySQL still unavailable after 60s. Check your DB volume or run: docker compose down -v && docker compose up"
        fi
        echo "Waiting for MySQL..."
        sleep 2
    done
    echo "MySQL is ready."
fi

# Run migrations
if [ "$RUN_MIGRATIONS" = "true" ]; then
    echo "Running migrations..."
    php artisan migrate --force
fi

# Production optimizations
if [ "$APP_ENV" = "production" ]; then
    echo "Caching config, routes, views..."
    php artisan config:cache
    php artisan route:cache
    php artisan view:cache
    php artisan event:cache
fi

echo "Starting Supervisor (APP_ENV=${APP_ENV})..."
exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf