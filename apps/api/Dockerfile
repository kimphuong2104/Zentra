# NestJS API. start:dev compiles TypeScript (keeps decorator metadata) and listens on 3001.
FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

EXPOSE 3001

CMD ["npm", "run", "start:dev"]
