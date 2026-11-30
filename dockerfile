
FROM  node:22-alpine

 WORKDIR /app

COPY package*.json ./

RUN npm run ci

COPY . .

EXPOSE 8000

ENV NODE_ENV=production

CMD ["npm", "start"]