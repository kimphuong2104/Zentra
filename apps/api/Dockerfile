# NestJS image. Bootstrap (main.ts) is intentionally absent,
# so this container typechecks the scaffold and does not listen on HTTP yet.
FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

EXPOSE 3001

CMD ["npm", "run", "start:dev"]
