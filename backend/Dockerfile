# Imaginea API-ului (Node.js + Express + Prisma).
FROM node:22-bookworm-slim

# Prisma are nevoie de OpenSSL ca sa-si gaseasca motorul potrivit.
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Dependentele se instaleaza separat, ca sa fie refolosite cat timp package*.json nu se schimba.
# Se instaleaza si cele de dezvoltare: Prisma CLI trebuie sa ramana pentru migrari si seed.
COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY src ./src

# Folderul pozelor de profil (se monteaza ca volum, ca pozele sa ramana la repornire).
RUN mkdir -p uploads/profile && chown -R node:node /app/uploads

ENV NODE_ENV=production
USER node
EXPOSE 3000

# La pornire: aplica migrarile, (optional) incarca datele demo, apoi porneste API-ul.
CMD ["sh", "-c", "npx prisma migrate deploy && if [ \"$SEED_DEMO_DATA\" = \"true\" ]; then npx prisma db seed; fi && node src/server.js"]
