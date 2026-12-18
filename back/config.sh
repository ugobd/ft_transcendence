#!/bin/sh

npm install

echo "Waiting for PostgreSQL..."

until node ace migration:run
do
    echo "PostgreSQL is not ready, retrying..."
    sleep 2
done

echo "PostgreSQL is ready and migrations are done."

node ace build
cd build

npm ci --omit="dev"

node bin/server.js
