# **************************************************************************** #
#                                                                              #
#                                                         :::      ::::::::    #
#    Makefile                                           :+:      :+:    :+:    #
#                                                     +:+ +:+         +:+      #
#    By: gongarci <gongarci@student.42madrid.com    +#+  +:+       +#+         #
#                                                 +#+#+#+#+#+   +#+            #
#    Created: 2026/10/30 19:51:14 by gongarci          #+#    #+#              #
#    Updated: 2026/10/30 19:51:14 by gongarci         ###   ########.fr        #
#                                                                              #
# **************************************************************************** #

CONTAINER_NAME: 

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
		git push origin main ; \
	else \
		echo "No changes to commit." ; \
	fi'

.PHONY: all build up down restart cleannet network imgs cleanimgs git clean cleanimgs zombie
