#!/bin/bash
set -eo pipefail

if [ -n "${1:-}" ]; then
    BACKUP_FILE="$1"
else
    BACKUP_FILE="$(find backups -maxdepth 1 -type f -name 'transcendence_backup_*.sql.gz' -printf '%T@ %p\n' 2>/dev/null | sort -nr | head -1 | cut -d' ' -f2-)"
    if [ -z "${BACKUP_FILE}" ]; then
        echo "Error: No backup files found in backups/" >&2
        echo "Usage: $0 [path_to_backup_file.sql.gz]" >&2
        exit 1
    fi
    echo "No backup specified. Using latest backup: ${BACKUP_FILE}"
fi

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
    'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -u root -e "DROP DATABASE IF EXISTS \`$MYSQL_DATABASE\`; CREATE DATABASE \`$MYSQL_DATABASE\`;"'

gunzip -c "${BACKUP_FILE}" | docker compose exec -T mysql sh -c \
    'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -u root "$MYSQL_DATABASE"' > /dev/null

echo "Database restored from ${BACKUP_FILE}"
