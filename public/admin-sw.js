/*
 * App dell'admin. Non conserva nulla: pagine, prezzi e menu arrivano sempre dal server.
 * Serve solo a mostrare un avviso chiaro quando si apre l'app senza rete.
 */
const offlinePage = `<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sei senza rete</title>
<style>body{margin:0;min-height:100dvh;display:grid;place-content:center;gap:12px;padding:24px;background:#f5f4f1;color:#15120e;font:1rem/1.5 system-ui,sans-serif}
h1{margin:0;font-size:1.625rem;line-height:1.15}p{margin:0;max-width:34ch}
button{justify-self:start;min-height:46px;margin-top:8px;padding:0 20px;border:0;border-radius:8px;background:#15120e;color:#ffcd12;font:inherit;font-weight:600}</style>
<h1>Sei senza rete</h1><p>Per vedere e modificare il menu serve internet. Il menu dei clienti resta online così com’è.</p>
<button onclick="location.reload()">Riprova</button><script>addEventListener('online',()=>location.reload())</script></html>`

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return
  event.respondWith(fetch(event.request).catch(() =>
    new Response(offlinePage, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })))
})
