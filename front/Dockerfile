FROM node:22-alpine

ARG USER

RUN apk add openssl

COPY ./ /app/

WORKDIR /app

RUN openssl req -x509 -nodes -days 365 -out ./cert.crt -keyout ./cert.key -subj "/C=FR/ST=IDF/L=Paris/O=42/OU=42/CN=ft_casino.fr/UID=${USER}" -addext "subjectAltName=DNS:frontend"

RUN yarn config set registry https://registry.npmjs.org/
RUN yarn install

EXPOSE 5173

CMD ["yarn", "dev", "--host", "0.0.0.0"]
