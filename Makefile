#.PHONY: init build up down restart reset clean-reset logs ps network imgs zombie
#
#init:
#	./scripts/init.sh
#
#build:
#	docker compose build
#
#up:
#	docker compose up -d
#
#down:
#	docker compose down
#
#restart:
#	docker compose down
#	docker compose up -d
#
#reset:
#	docker compose down --remove-orphans
#	docker compose up -d --force-recreate
#
#clean-reset:
#	@echo "This removes the project's containers, images, and volumes."
#	@printf "Continue? [y/N] " && read answer && [ "$$answer" = "y" ]
#	docker compose down --rmi all --volumes --remove-orphans
#	docker compose up -d --build
#
#logs:
#	docker compose logs -f
#
#ps:
#	docker compose ps
#
#network:
#	docker network ls
#
#imgs:
#	docker images
#
#zombie:
#	@echo "--- Docker mapped ports ---"
#	@docker ps --format "table {{.Names}}\t{{.Ports}}"
#	@echo ""
#	@echo "--- Host OS listening ports ---"
#	@if command -v ss >/dev/null 2>&1; then \
#		ss -ltn; \
#	else \
#		echo "ss is not installed"; \
#	fi


#all:
#	@echo "Building and starting containers"
#	$(MAKE) build && $(MAKE) up

init:
	./scripts/init.sh

build:
	docker-compose build --no-cache

up:
	docker-compose up -d

down:
	docker-compose down

restart: down up

ifeq (rebuild,$(firstword $(MAKECMDGOALS)))
REBUILD_SERVICES := $(wordlist 2,$(words $(MAKECMDGOALS)),$(MAKECMDGOALS))
$(eval $(REBUILD_SERVICES):;@:)
endif

rebuild:
	@test -n "$(REBUILD_SERVICES)" || { echo "Usage: make rebuild <service> [service...]"; exit 1; }
	docker-compose build --no-cache $(REBUILD_SERVICES)
	docker-compose rm -sf $(REBUILD_SERVICES)
	docker-compose up -d $(REBUILD_SERVICES)
	
rebuild-frontend:
	@echo "Rebuilding frontend container"
	docker-compose build --no-cache frontend
	docker-compose rm -sf frontend
	docker-compose up -d frontend


cleannet:
	@echo "Docker networks pruned"
##docker-network prune -f
	docker-network rm $$(docker network ls -q)
	@echo "All Docker networks removed"
network:
	docker network ls

imgs:
	docker images

clean: cleanimgs cleannet

cleanimgs:
	docker rmi -f $$(docker images -q)
	@echo "All Docker images removed"

zombie: ## Check for non-Docker processes squatting on your ports
	@echo "--- Docker mapped ports ---"
	@docker ps --format "table {{.Names}}\t{{.Ports}}"
	@echo ""
	@echo "--- Host OS listening ports ---"

git:
	@/bin/bash -c 'read -p "Commit message: " msg; \
	git add . ; \
	if ! git diff --cached --quiet ; then \
		git commit -m "$$msg" ; \
		git push ; \
	else \
		echo "No changes to commit." ; \
	fi'

.PHONY: all build up down restart rebuild cleannet network imgs cleanimgs git clean cleanimgs zombie
