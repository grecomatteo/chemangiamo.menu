import type { Component } from 'vue'
import type { TemplateKey } from '#shared/theme'

type Load = () => Promise<{ default: Component }>
const template = (cover: Load, menu: Load) => ({
  Cover: defineAsyncComponent(cover),
  Menu: defineAsyncComponent(menu),
  /** Scarica il menu mentre si guarda la copertina: così si apre subito. */
  loadMenu: menu,
})

/**
 * Registro dei template. Ogni template ha due schermate che ricevono `menu: PublicMenu`.
 * Il codice di ognuno si scarica solo sui siti che lo usano. Guida: docs/nuovo-template.md
 */
export const templates: Record<TemplateKey, ReturnType<typeof template>> = {
  base: template(() => import('./base/Cover.vue'), () => import('./base/Menu.vue')),
  vetrina: template(() => import('./vetrina/Cover.vue'), () => import('./vetrina/Menu.vue')),
  storie: template(() => import('./storie/Cover.vue'), () => import('./storie/Menu.vue')),
  tinte: template(() => import('./tinte/Cover.vue'), () => import('./tinte/Menu.vue')),
  giostra: template(() => import('./giostra/Cover.vue'), () => import('./giostra/Menu.vue')),
  divisori: template(() => import('./divisori/Cover.vue'), () => import('./divisori/Menu.vue')),
  manifesto: template(() => import('./manifesto/Cover.vue'), () => import('./manifesto/Menu.vue')),
}
