# OPCIONAL: Solo para VPS o entornos Docker propios.
# NO se utiliza en Dinahosting (el hosting compartido con Node.js/Passenger ejecuta app.js directamente).

FROM node:22-alpine

WORKDIR /app
COPY package.json app.js ./
COPY lib ./lib
COPY public ./public
COPY scripts ./scripts

RUN mkdir -p /data && chown -R node:node /app /data
USER node

ENV PORT=3000
ENV DATA_DIR=/data
ENV TRUST_PROXY=1

EXPOSE 3000
CMD ["node", "app.js"]
