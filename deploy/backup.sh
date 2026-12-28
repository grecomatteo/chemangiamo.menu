#!/bin/sh
# Copia database e foto in /backup. Gira nel servizio "backup": ogni giorno e prima di ogni aggiornamento.
set -eu
file="/backup/menu-$(date +%Y-%m-%d-%H%M%S).dump"
pg_dump -Fc -f "$file.parziale"
mv "$file.parziale" "$file"
mkdir -p /backup/dati
cp -Ru /dati/. /backup/dati/
ls -1t /backup/menu-*.dump | tail -n +15 | xargs -r rm --
echo "Backup salvato: $file"
