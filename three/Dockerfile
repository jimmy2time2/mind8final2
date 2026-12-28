FROM node:22-slim
ENV NODE_ENV=production DATA_DIR=/data
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
# no install scripts: the pure JavaScript paths are used, and nothing downloaded gets to run at build time
RUN npm ci --omit=dev --ignore-scripts
COPY index.html app.js wallet.js clips.js coin.js words.js daily.js season.js shop.js game.js sound.js packs.js parts.js /app/
COPY server/*.js ./
EXPOSE 8080
CMD ["node","--no-warnings","server.js"]
