#!/bin/bash
set -eo pipefail

if [ -z "$1" ]; then
    echo "Usage: $0 <path_to_backup_file.sql.gz>"
    ls -lh backups/*.sql.gz 2>/dev/null || true
    exit 1
fi

BACKUP_FILE="$1"

if [ ! -f "${BACKUP_FILE}" ]; then
    echo "Error: File not found: ${BACKUP_FILE}"
    exit 1
fi

read -p "Overwrite database 'transcendence'? (y/N): " CONFIRM
if [[ "${CONFIRM}" != "y" && "${CONFIRM}" != "Y" ]]; then
    echo "Restore aborted"
    exit 0
fi

docker compose exec -T mysql sh -c \
    'mysql -u root -p"$MYSQL_ROOT_PASSWORD" -e "DROP DATABASE IF EXISTS \`$MYSQL_DATABASE\`; CREATE DATABASE \`$MYSQL_DATABASE\`;"'

gunzip -c "${BACKUP_FILE}" | docker compose exec -T mysql sh -c \
    'mysql -u root -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' > /dev/null

echo "Database restored from ${BACKUP_FILE}"
