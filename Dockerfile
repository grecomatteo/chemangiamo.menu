FROM node:24-slim AS build
WORKDIR /app
ENV NUXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npx nuxt prepare && npm run build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000 NUXT_DATA_DIR=/dati MIGRATIONS_DIR=/app/migrations
COPY --from=build /app/.output ./.output
COPY --from=build /app/server/db/migrations ./migrations
COPY clienti ./clienti
# La VPS prende da qui i file di configurazione, sempre allineati alla versione dell'app.
COPY deploy ./deploy
# "docker compose exec app cliente crea pizzeria"
RUN printf '#!/bin/sh\nexec node /app/.output/server/cliente.mjs "$@"\n' > /usr/local/bin/cliente \
  && chmod +x /usr/local/bin/cliente && mkdir /dati && chown node:node /dati
USER node
VOLUME /dati
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s \
  CMD node -e "fetch('http://127.0.0.1:3000/api/stato').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["sh", "-c", "cliente migra && exec node .output/server/index.mjs"]
