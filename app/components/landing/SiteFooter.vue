<template>
  <footer>
    <LandingBlockText :lines="['CHEMANGIAMO']" :height=".119" scroll />
    <p>Menu digitali per ristoranti</p>
  </footer>
</template>

<style scoped>
footer { display: grid; gap: 24px; padding: 56px var(--edge) max(32px, env(safe-area-inset-bottom)); background: var(--ink); color: var(--brand); }
footer p { color: var(--on-ink); font-weight: 350; }
</style>
