<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { data } = useAdmin()
const url = useRequestURL().origin
const svg = ref('')
const png = ref('')
const svgUrl = computed(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.value)}`)

// Nell'app installata su iPhone un file scaricato non si trova: meglio condividerlo.
const shareable = shallowRef<File>()

onMounted(async () => {
  const { default: QRCode } = await import('qrcode')
  const options = { errorCorrectionLevel: 'M', margin: 4 } as const
  svg.value = await QRCode.toString(url, { ...options, type: 'svg' })
  png.value = await QRCode.toDataURL(url, { ...options, width: 1600 })
  if (!window.matchMedia('(display-mode: standalone)').matches) return
  const file = new File([await (await fetch(png.value)).blob()], 'qr-menu.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) shareable.value = file
})
const share = () => navigator.share({ files: [shareable.value!] }).catch(() => {})
const print = () => window.print()
</script>

<template>
  <div class="page">
    <h1>QR code</h1>
    <p class="intro">Mettilo sui tavoli. Porta sempre al menu aggiornato: se cambi piatti o prezzi non serve ristamparlo.</p>
    <div class="sheet">
      <p class="name">{{ data?.restaurant.name }}</p>
      <!-- eslint-disable-next-line vue/no-v-html -- SVG generato qui dalla libreria, senza dati dell'utente -->
      <div class="code" role="img" :aria-label="`QR code per ${url}`" v-html="svg" />
      <p>{{ url.replace(/^https?:\/\//, '') }}</p>
    </div>
    <div v-if="png" class="actions">
      <button type="button" class="btn primary" @click="print">Stampa</button>
      <button v-if="shareable" type="button" class="btn" @click="share">Condividi</button>
      <a class="btn" :href="png" download="qr-menu.png">Scarica immagine</a>
      <a class="btn" :href="svgUrl" download="qr-menu.svg">Scarica per il tipografo</a>
    </div>
    <p class="hint">Il file per il tipografo resta nitido anche in grande.</p>
  </div>
</template>

<style scoped>
.page { display: grid; gap: 16px; justify-items: start; }
.intro { max-width: 52ch; }
.sheet { width: 100%; max-width: 320px; padding: 20px; background: #fff; border: 1px solid var(--line); border-radius: var(--radius-m); text-align: center; overflow-wrap: anywhere; }
.name { font-size: var(--text-l); font-weight: 700; }
.code { aspect-ratio: 1; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; }
@media print {
  h1, .intro, .actions, .hint { display: none; }
  .sheet { margin: 0 auto; border: 0; }
}
</style>
