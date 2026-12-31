FROM node:20-alpine

WORKDIR /app

# Zero npm dependencies — only copy runtime files for fast, minimal builds
COPY package.json server.js ./
COPY public ./public

RUN mkdir -p /app/data/accounts && chown -R node:node /app

ENV NODE_ENV=production \
    PORT=8080

EXPOSE 8080

USER node

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 8080) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
