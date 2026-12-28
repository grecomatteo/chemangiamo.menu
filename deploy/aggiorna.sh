#!/bin/sh
# Porta la piattaforma all'ultima versione. Database e foto restano dove sono; prima ne fa una copia.
set -eu
cd "$(dirname "$0")"
docker compose exec -T backup sh /backup.sh
docker compose pull
docker compose up -d --wait
echo "Aggiornamento finito."
