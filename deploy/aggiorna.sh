#!/bin/sh
# Porta la piattaforma all'ultima versione. Database e foto restano dove sono; prima ne fa una copia.
set -eu
cd "$(dirname "$0")"
docker compose exec -T backup sh /backup.sh
docker compose pull
docker run --rm ghcr.io/grecomatteo/chemangiamo.menu:latest tar -C /app/deploy -cf - compose.yaml backup.sh | tar -xf -
docker compose up -d --wait
echo "Aggiornamento finito."
