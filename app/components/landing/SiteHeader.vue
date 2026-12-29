<template>
  <header>
    <NuxtLink to="/" class="logo"><img src="/marchio/scritta.svg" alt="Che Mangiamo, pagina iniziale" width="1090" height="130"></NuxtLink>
    <nav aria-label="Sito">
      <NuxtLink to="/clienti">Clienti</NuxtLink>
      <NuxtLink to="/template" class="wide">Template</NuxtLink>
      <NuxtLink to="/#prezzi">Prezzi</NuxtLink>
      <NuxtLink to="/#contatto" class="wide">Consulenza gratuita</NuxtLink>
    </nav>
  </header>
</template>

<style scoped>
header { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px var(--edge); background: var(--brand); }
.logo { display: block; flex: none; padding: 12px 0; }
.logo img { width: auto; height: clamp(15px, 4.6vw, 24px); }
nav { display: flex; gap: clamp(16px, 2.5vw, 32px); }
nav a { padding: 12px 0; font-weight: 600; text-decoration: none; white-space: nowrap; }
nav a:hover, nav a[aria-current="page"]:not([href*="#"]) { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }
@media (max-width: 699px) { .wide { display: none; } }
</style>
