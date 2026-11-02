# **************************************************************************** #
#                                                                              #
#                                                         :::      ::::::::    #
#    Makefile                                           :+:      :+:    :+:    #
#                                                     +:+ +:+         +:+      #
#    By: gongarci <gongarci@student.42madrid.com    +#+  +:+       +#+         #
#                                                 +#+#+#+#+#+   +#+            #
#    Created: 2026/10/30 19:51:14 by gongarci          #+#    #+#              #
#    Updated: 2026/11/01 23:16:41 by gongarci         ###   ########.fr        #
#                                                                              #
# **************************************************************************** #

all:
	@echo "Building and starting containers"
	$(MAKE) build && $(MAKE) up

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
