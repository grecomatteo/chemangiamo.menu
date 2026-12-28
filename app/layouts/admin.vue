<script setup lang="ts">
import { PhForkKnife, PhWifiSlash, PhQrCode, PhStorefront, PhUser } from '@phosphor-icons/vue'
import '~/assets/admin.css'

const { data, unreachable, refresh } = useAdmin()
const route = useRoute()
const { message, failed } = useToast()
// Sopra tutto, anche alle finestre aperte: ogni volta va rimesso in cima.
const toast = useTemplateRef('toast')
watch(message, (text) => {
  toast.value?.hidePopover?.()
  if (text) toast.value?.showPopover?.()
}, { flush: 'post' })
const tabs = [
  { to: '/admin', label: 'Menu', icon: PhForkKnife },
  { to: '/admin/locale', label: 'Locale', icon: PhStorefront },
  { to: '/admin/qr', label: 'QR code', icon: PhQrCode },
  { to: '/admin/account', label: 'Account', icon: PhUser },
]
const isActive = (to: string) => to === '/admin' ? route.path === to || /^\/admin\/(piatto|importa)/.test(route.path) : route.path === to
useAdminHead(() => data.value ? `Gestione · ${data.value.restaurant.name}` : 'Gestione')

// Sul telefono la pagina resta aperta per giorni: quando si torna, i dati si rileggono. Nella scheda di un piatto no, si sta scrivendo.
const visible = () => document.visibilityState === 'visible' && !route.meta.focus && refresh()
const lost = () => unreachable.value = true
const retry = () => unreachable.value && document.visibilityState === 'visible' && refresh()
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  if (!navigator.onLine) lost()
  document.addEventListener('visibilitychange', visible)
  window.addEventListener('online', refresh)
  window.addEventListener('offline', lost)
  timer = setInterval(retry, 10_000)
})
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', visible)
  window.removeEventListener('online', refresh)
  window.removeEventListener('offline', lost)
  clearInterval(timer)
})
</script>

<template>
  <div class="admin" :class="{ 'has-tabs': !route.meta.focus }">
    <NuxtLoadingIndicator color="var(--ink)" />
    <nav class="tabs" :class="{ focus: route.meta.focus }" aria-label="Gestione">
      <p class="who"><img :src="'/icona/180.png'" alt="" width="36" height="36">{{ data?.restaurant.name }}</p>
      <NuxtLink v-for="tab in tabs" :key="tab.to" :to="tab.to" :aria-current="isActive(tab.to) ? 'page' : undefined">
        <span class="icon"><component :is="tab.icon" :size="22" :weight="isActive(tab.to) ? 'fill' : 'regular'" aria-hidden="true" /></span>{{ tab.label }}
      </NuxtLink>
    </nav>
    <main :class="{ wide: route.meta.wide }">
      <p class="offline" role="status"><span v-if="unreachable"><PhWifiSlash :size="20" aria-hidden="true" />Connessione assente: le modifiche non si salvano.</span></p>
      <slot />
    </main>
    <p ref="toast" class="toast" role="status" popover="manual" :class="{ show: message, failed }">{{ message }}</p>
  </div>
</template>

<style scoped>
main { max-width: 760px; margin: 0 auto; padding: 20px 16px 24px; }
main:has(.savebar) { padding-bottom: 0; }
.has-tabs main { padding-bottom: calc(var(--tabs) + 24px); }
.tabs { position: fixed; inset: auto 0 0; z-index: 3; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; height: var(--tabs); padding-bottom: env(safe-area-inset-bottom); background: var(--surface); border-top: 1px solid var(--line); }
.tabs.focus { display: none; }
.tabs a { display: grid; justify-items: center; align-content: center; gap: 2px; font-size: .75rem; font-weight: 600; text-decoration: none; color: var(--muted); }
.tabs a:focus-visible { outline-offset: -2px; }
.tabs a[aria-current] { color: var(--ink); }
.icon { padding: 3px 14px; border-radius: var(--radius-s); }
[aria-current] .icon { background: var(--brand); }
.who { display: none; }
.toast { position: fixed; z-index: 5; inset: auto auto calc(var(--tabs) + 16px) 50%; translate: -50%; margin: 0; padding: 10px 16px; border: 0; border-radius: var(--radius-s); background: var(--ink); color: var(--on-ink); font-weight: 600; font-size: .9375rem; opacity: 0; pointer-events: none; width: max-content; max-width: calc(100vw - 32px); }
.toast.show { opacity: 1; }
.toast.failed { background: var(--danger); }
/* Resta in vista e fa scendere la barra di ricerca del menu, che altrimenti finirebbe sotto. */
.offline { position: sticky; top: 0; z-index: 3; }
.admin:has(.offline span) { --banner: 64px; }
.offline span { display: flex; align-items: center; gap: 10px; min-height: var(--banner); margin: 0 -16px 16px; padding: 8px 16px; background: var(--ink); color: var(--on-ink); font-weight: 600; font-size: .9375rem; }
.offline svg { flex: none; }
@media (prefers-reduced-motion: no-preference) {
  .toast.show { animation: enter .2s var(--ease); }
  @keyframes enter { from { opacity: 0; transform: translateY(8px); } }
}
@media (min-width: 900px) {
  .admin { display: grid; grid-template-columns: 232px minmax(0, 1fr); align-items: start; }
  .tabs, .tabs.focus { position: sticky; top: 0; display: flex; flex-direction: column; gap: 4px; height: 100dvh; padding: 20px 12px; border: 0; border-right: 1px solid var(--line); }
  .who { display: flex; align-items: center; gap: 10px; padding: 0 8px 16px; font-weight: 700; line-height: 1.25; overflow-wrap: anywhere; }
  .who img { flex: none; border-radius: var(--radius-s); }
  .tabs a { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 12px; border-radius: var(--radius-s); font-size: .9375rem; }
  .tabs a:hover { background: var(--hover); }
  .tabs a[aria-current] { background: var(--brand); }
  .icon { padding: 0; }
  main, .has-tabs main { width: 100%; padding: 32px 32px 40px; }
  main:has(.savebar) { padding-bottom: 0; }
  main.wide { max-width: 1160px; }
  .toast { bottom: 24px; }
  .admin:has(.savebar) .toast { bottom: 88px; }
}
@media print { .tabs, .toast { display: none; } }
</style>
