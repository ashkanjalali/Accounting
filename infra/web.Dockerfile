# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS build
WORKDIR /src
COPY package*.json nx.json ./
COPY libs/ui/package.json libs/ui/package.json
RUN npm ci --no-audit --no-fund
COPY libs libs
COPY apps/web apps/web
COPY tools/require-build.mjs tools/
COPY deploy deploy
ENV NX_DAEMON=false
RUN --mount=type=secret,id=build_grant,target=/src/owner-local/build-grant.json,required=true npm run build:web
FROM node:22-alpine
WORKDIR /app
COPY --from=build /src/dist/web html
COPY deploy/gateway gateway
COPY deploy/public/ajf-license.json html/
ENV AJF_BIND=0.0.0.0
USER node
CMD ["node","gateway/server.mjs"]
