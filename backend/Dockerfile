# Ustad AI app: the Express API plus the frontend it serves. Build from the repository root:
#   docker build -f backend/Dockerfile -t ustad-ai .
FROM node:22-alpine
WORKDIR /srv
COPY backend/package.json backend/package-lock.json backend/
RUN cd backend && npm ci --omit=dev && npm cache clean --force
COPY backend backend
COPY frontend frontend
WORKDIR /srv/backend
ENV NODE_ENV=production SERVE_FRONTEND=1 PORT=4000
EXPOSE 4000
USER node
CMD ["node", "server.js"]
