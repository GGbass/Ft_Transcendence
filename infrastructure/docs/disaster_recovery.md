# Disaster Recovery (DR) Plan — Transcendence

## 1. Objectives & Metrics
- RPO (Recovery Point Objective): depends on the frequency of manually executed backups / On-demand before major updates.
- RTO (Recovery Time Objective): < 5 minutes to restore database service.

## 2. Backup Strategy
- Format: Gzip-compressed MySQL SQL dumps (.sql.gz) created with `mysqldump`.
- Location: ./backups/
- Retention: 7-day rolling window handled by infrastructure/scripts/backup.sh.
- Execution: manual; run `./infrastructure/scripts/backup.sh` from the project root when a backup is required.

## 3. Recovery Procedures

### Scenario A: Database Corruption or Accidental Data Deletion
1. List available backups:
   ls -lt backups/
2. Restore the latest backup automatically:
   make restore
   To restore a specific backup instead, use `make restore FILE=backups/<backup_file>.sql.gz`.
3. Verify database health:
   curl -k -i https://localhost/up

### Scenario B: Complete Container/Host Failure
1. Re-deploy containers:
   docker compose up -d --build
2. Restore database state:
   make restore
