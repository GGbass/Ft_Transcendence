FROM node:20-alpine AS build

WORKDIR /app

COPY game_module/package*.json ./
RUN npm ci

COPY game_module ./
RUN npm run build

FROM nginx:alpine

COPY infrastructure/game-client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
