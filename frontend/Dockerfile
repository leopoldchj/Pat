FROM node:22-slim AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG REACT_APP_RELEASE_TAG
ENV REACT_APP_RELEASE_TAG=$REACT_APP_RELEASE_TAG
# The previous site is kept under /old, next to the new one (see world/)
ENV PUBLIC_URL=/old
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/build /usr/share/nginx/html
EXPOSE 3000
