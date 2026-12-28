# VPS, tunnel Cloudflare e aggiornamenti

GitHub costruisce l'immagine a ogni modifica unita in `main`. La VPS la scarica. Non si aprono porte e non si toccano gli altri servizi: si entra solo dal tunnel dedicato.

La VPS deve essere x86 a 64 bit: `uname -m` deve rispondere `x86_64`.

## Prima installazione

**1. Tunnel.** Il dominio deve essere già su Cloudflare. Nel pannello: **Networking → Tunnels → Create Tunnel**, nome `chemangiamo`. Dal comando di installazione mostrato copia solo il token, la stringa lunga. Il comando non va lanciato.

**2. Accesso alle immagini.** Su GitHub: **Settings → Developer settings → Personal access tokens → Tokens (classic)**, nuovo token con il solo permesso `read:packages`. Poi sulla VPS, incollandolo quando chiede la password:

```sh
docker login ghcr.io -u grecomatteo
```

**3. File di configurazione.**

```sh
mkdir -p ~/chemangiamo && cd ~/chemangiamo
docker run --rm ghcr.io/grecomatteo/chemangiamo.menu:latest tar -C /app/deploy -cf - . | tar -xf -
cp .env.example .env && chmod 600 .env
sed -i "s/^DB_PASSWORD=.*/DB_PASSWORD=$(openssl rand -hex 24)/" .env
nano .env
```

In `.env` incolla il token del tunnel dopo `TUNNEL_TOKEN=`.

**4. Avvio.**

```sh
docker compose up -d --wait
```

**5. Indirizzi.** In Cloudflare apri il tunnel, **Routes → Add route → Published application**, e aggiungi due indirizzi, entrambi con servizio `http://app:3000`:

- `chemangiamo.menu`
- `*.chemangiamo.menu`

Per il jolly Cloudflare di solito non crea il DNS da solo. In **DNS → Records** controlla che ci sia, altrimenti aggiungi: tipo `CNAME`, nome `*`, destinazione `<ID del tunnel>.cfargotunnel.com`, proxy attivo. In **SSL/TLS → Edge Certificates** attiva **Always Use HTTPS**.

Il certificato gratuito copre un solo livello: `pizzeria.chemangiamo.menu` sì, `sala.pizzeria.chemangiamo.menu` no.

**6. Primo cliente.** Vedi [Aggiungere un cliente](nuovo-cliente.md). Da qui in poi ogni cliente nuovo è online appena creato, senza toccare Cloudflare.

## Aggiornare

```sh
cd ~/chemangiamo && ./aggiorna.sh
```

Fa una copia di sicurezza, scarica l'ultima versione, aggiorna il database se serve e riavvia. Menu, foto e accessi restano: stanno nei volumi `database` e `dati`, separati dall'app. **Non usare mai `docker compose down -v`**: cancella i volumi.

Per tornare a una versione precedente, in `compose.yaml` sostituisci `latest` con il codice del commit e lancia `docker compose up -d --wait`.

## Copie di sicurezza

Ogni giorno, in `~/chemangiamo/backup`: il database degli ultimi 14 giorni, quello di prima degli ultimi 5 aggiornamenti e tutte le foto. Sono sulla stessa VPS: prima del primo cliente vero vanno copiate anche altrove.

Per ripristinare un database:

```sh
docker compose stop app
docker compose exec -T backup pg_restore --clean --if-exists -d menu /backup/<file>.dump
docker compose start app
```

Per le foto:

```sh
tar -C backup/dati -cf - . | docker compose exec -T app tar -C /dati -xf -
```

## Se qualcosa non va

- `docker compose ps`: `app` e `db` devono essere `healthy`.
- `docker compose logs --tail 50 app`, oppure `tunnel`.
- Il sito generale si apre e i clienti no: manca il record DNS `*`.
