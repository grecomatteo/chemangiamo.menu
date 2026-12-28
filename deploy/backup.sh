#!/bin/sh
# Copia database e foto in /backup. Gira nel servizio "backup": una copia al giorno, più una prima di ogni aggiornamento.
set -eu
save() {
  pg_dump -Fc -f "/backup/$1.parziale"
  mv "/backup/$1.parziale" "/backup/$1"
  echo "Backup salvato: $1"
}
# Tiene i file più recenti: prefisso, quanti.
keep() { ls -1t /backup/"$1"-*.dump | tail -n +"$(($2 + 1))" | xargs -r rm --; }

if [ "${1:-}" = aggiornamento ]; then
  save "aggiornamento-$(date +%Y-%m-%d-%H%M%S).dump"
  keep aggiornamento 5
else
  today="giorno-$(date +%Y-%m-%d).dump"
  [ -e "/backup/$today" ] || save "$today"
  keep giorno 14
fi

mkdir -p /backup/dati
cp -Ru /dati/. /backup/dati/
# Una foto eliminata dal menu resta nella copia per 30 giorni.
cd /backup/dati
find . -type f -mtime +30 | while read -r file; do [ -e "/dati/$file" ] || rm -- "$file"; done
