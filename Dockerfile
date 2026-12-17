ARG BASE_IMAGE=httpd:2.4

# stage 1: build image
FROM node:26-alpine AS builder

RUN apk add --no-cache git \
  && npm i -g corepack \
  && corepack enable

WORKDIR /usr/src/app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json tsconfig.node.json index.html vite.config.mts ./
COPY src src
COPY public public
COPY .env .

ARG VITE_GIT_COMMIT
ARG VITE_BUILD_ID
RUN pnpm install --frozen-lockfile --trust-lockfile
RUN pnpm run build

FROM ${BASE_IMAGE}
COPY --from=builder /usr/src/app/build /usr/local/apache2/htdocs
CMD ["httpd-foreground"]
