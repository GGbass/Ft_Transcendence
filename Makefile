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

all:
	@echo "Building and starting containers"
	$(MAKE) build 
	$(MAKE) up

build:
	docker-compose build --no-cache

up:
	docker-compose up -d

down:
	docker-compose down

restart:
	docker-compose down
	docker-compose up -d

delnet:
	@echo "Docker networks pruned"
##docker-network prune -f
	docker-network rm $$(docker network ls -q)
	@echo "All Docker networks removed"
network:
	docker network ls

imgs:
	docker images

cleanimgs:
	docker rmi -f $$(docker images -q)
	@echo "All Docker images removed"
