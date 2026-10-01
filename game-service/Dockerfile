FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 8080 3000

CMD ["sh", "-c", "npm run server & npm run dev -- --host 0.0.0.0"]
