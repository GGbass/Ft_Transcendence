.PHONY: init build up down restart reset clean-reset backup restore drop-db logs ps network imgs zombie

init:
	./scripts/init.sh

build:
	docker compose build

up:
	docker compose up -d

down:
	docker compose down

restart:
	docker compose down
	docker compose up -d

rebuild-frontend:
	@echo "Rebuilding frontend container"
	docker compose build --no-cache frontend
	docker compose rm -sf frontend
	docker compose up -d frontend

reset:
	docker compose down --remove-orphans
	docker compose up -d --force-recreate

clean-reset:
	@echo "This removes the project's containers, images, and volumes."
	@printf "Continue? [y/N] " && read answer && [ "$$answer" = "y" ]
	docker compose down --rmi all --volumes --remove-orphans
	docker compose up -d --build

backup:
	./infrastructure/scripts/backup.sh

restore:
	@if [ -n "$(FILE)" ]; then \
		./infrastructure/scripts/restore.sh "$(FILE)"; \
	else \
		./infrastructure/scripts/restore.sh; \
	fi

delete-db:
	@printf "This permanently deletes the 'transcendence' database. Continue? [y/N] " && read answer && [ "$$answer" = "y" ]
	docker compose exec -T mysql sh -c \
		'MYSQL_PWD="$$MYSQL_ROOT_PASSWORD" mysql -u root -e "DROP DATABASE IF EXISTS \`$$MYSQL_DATABASE\`;"'

logs:
	docker compose logs -f

ps:
	docker compose ps

network:
	docker network ls

imgs:
	docker images

zombie:
	@echo "--- Docker mapped ports ---"
	@docker ps --format "table {{.Names}}\t{{.Ports}}"
	@echo ""
	@echo "--- Host OS listening ports ---"
	@if command -v ss >/dev/null 2>&1; then \
		ss -ltn; \
	else \
		echo "ss is not installed"; \
	fi
