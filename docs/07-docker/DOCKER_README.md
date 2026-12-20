# Docker Documentation for DineFlow (Laravel 13 + React)

This setup provides a fully dockerized environment for DineFlow. It is designed to work identically across Windows, Linux, and macOS.

The environment automatically detects if it's in `local` or `production` mode based on `APP_ENV`. In `local` mode (default), it automatically runs `composer run dev`, which starts the Laravel development server, Vite, and other necessary services.

## Prerequisites

- **Docker Desktop** (Windows/macOS) or **Docker Engine** (Linux)
- **Compose V2** (included with Docker Desktop, or install separately on Linux)

## Quick Start

1. **Prepare Environment File:**
   ```bash
   cp .env.docker .env
   ```

2. **Build and Start Containers:**
   ```bash
   docker compose up -d --build
   ```

3. **Install Dependencies (if not already in vendor/node_modules):**
   ```bash
   docker compose exec app composer install
   docker compose exec app npm install
   ```

4. **Generate App Key:**
   ```bash
   docker compose exec app php artisan key:generate
   ```

5. **Set up the database, roles, users and menu, and link the storage folder** (uploaded photos only show once the link exists):
   ```bash
   docker compose exec app php artisan migrate --seed
   docker compose exec app php artisan storage:link
   ```

6. **Access the Application:**
   - Web App (Production Mode): [http://localhost:8080](http://localhost:8080)
   - Web App (Dev Mode): [http://localhost:8002](http://localhost:8002)
   - phpMyAdmin: [http://localhost:8081](http://localhost:8081)
   - Vite HMR: `localhost:5174` (mapped to `5173` in container)
   - MySQL (Host): `localhost:3308` (mapped to `3306` in container)
   - Containers: `website_app`, `website_db`, `website_redis`, `website_phpmyadmin` (names set in `docker-compose.yml`)
   - Database: **website** (`DB_DATABASE` in `.env.docker`)
   - Network: **website**

---

## Platform-Specific Instructions

### Windows (WSL2)
- Ensure you have **Docker Desktop** installed with the **WSL2 backend** enabled.
- It is highly recommended to clone the project into your WSL2 filesystem (e.g., `\\wsl$\Ubuntu\home\user\project`) rather than the Windows filesystem (`C:\Users\...`) for optimal performance and to avoid permission issues.
- The entrypoint script automatically handles CRLF line ending conversions for the `.env` file.

### Linux
- Ensure your user is part of the `docker` group to run commands without `sudo`.
- The `www-data` user inside the container is mapped to the files. On Linux, if you encounter permission issues with host-mounted volumes, ensure the `storage` and `bootstrap/cache` directories are writable by the docker daemon.

### macOS (ARM64 & x86_64)
- Docker Desktop handles the architecture differences automatically.
- Performance on macOS is optimized using the `:delegated` flag on volume mounts.

---

## Common Commands

### Running Artisan Commands
You can run artisan commands directly through docker compose:
```bash
docker compose exec app php artisan migrate
docker compose exec app php artisan tinker
```

### Running NPM Commands
For development with Vite HMR:
```bash
docker compose exec app npm run dev
```
For production build:
```bash
docker compose exec app npm run build
```

### Database Management

**Backup:**
```bash
docker compose exec db mysqldump -u website -ppassword website > backup.sql
```

**Restore:**
```bash
docker compose exec -T db mysql -u website -ppassword website < backup.sql
```

---

## Key Features of this Setup

- **Multi-stage Build:** The `Dockerfile` uses a separate stage for Node.js to keep the final production image small and clean.
- **Supervisor:** Manages `php-fpm`, `nginx`, Laravel Queue Worker, and the Laravel Scheduler all within a single container.
- **Persistent Storage:** MySQL data, Redis data, and Laravel storage are persisted via Docker volumes.
- **Healthchecks:** Ensures the application, database, and redis are fully operational before considering the stack "healthy".
- **Cross-Platform:** Uses `entrypoint.sh` to normalize permissions and environment settings regardless of the host OS.

If you encounter database connection issues or want to start with a fresh database:
```bash
docker-compose down -v
docker-compose up -d --build
```
*Warning: This will delete all data in your database and redis.*

## Troubleshooting

### MySQL Container Crashing (The privilege system failed to initialize)
If you see `[ERROR] [MY-010952] [Server] The privilege system failed to initialize correctly`, this is because MySQL 8.4 is sensitive to interrupted initializations or leftover data from previous attempts with different settings.

**You MUST perform a full volume reset:**
```bash
docker-compose down -v
docker-compose up -d --build
```
*Note: The `-v` flag is critical as it removes the corrupted database volume.*

### Permission Issues on Linux
If you face permission issues with the `storage` or `bootstrap/cache` directories on Linux, run:
```bash
sudo chown -R $USER:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache
```

## Production Deployment Notes

1. Set `APP_ENV=production`, `APP_DEBUG=false`, and `APP_NAME=DineFlow` in your `.env`.
2. Ensure `RUN_MIGRATIONS=false` in production to avoid accidental data loss; run migrations manually during deployment.
3. Use a strong password for `DB_PASSWORD` and `MYSQL_ROOT_PASSWORD`.
4. For production, you might want to use a dedicated Nginx container instead of running it via Supervisor inside the app container, but this setup works well for small to medium deployments.
