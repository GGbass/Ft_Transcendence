#!/bin/bash
set -eo pipefail

BACKUP_DIR="$(pwd)/backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/transcendence_backup_${TIMESTAMP}.sql.gz"
RETENTION_DAYS=7

mkdir -p "${BACKUP_DIR}"

docker compose exec -T mysql sh -c \
    'MYSQL_PWD="$MYSQL_PASSWORD" mysqldump --no-tablespaces --single-transaction --routines --triggers -u"$MYSQL_USER" "$MYSQL_DATABASE"' \
    | gzip > "${BACKUP_FILE}"

if [ -s "${BACKUP_FILE}" ]; then
    echo "Backup created: ${BACKUP_FILE} ($(du -h "${BACKUP_FILE}" | cut -f1))"
else
    echo "Error: Backup failed"
    exit 1
fi

find "${BACKUP_DIR}" -name "transcendence_backup_*.sql.gz" -mtime +${RETENTION_DAYS} -exec rm -f {} \;
