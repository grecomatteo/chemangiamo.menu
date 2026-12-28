import type { Component } from 'vue'
import type { TemplateKey } from '#shared/theme'

/**
 * Registro dei template. Ogni template ha due schermate che ricevono `menu: PublicMenu`.
 * Il codice di ognuno si scarica solo sui siti che lo usano. Guida: docs/nuovo-template.md
 */
export const templates: Record<TemplateKey, { Cover: Component, Menu: Component }> = {
  base: {
    Cover: defineAsyncComponent(() => import('./base/Cover.vue')),
    Menu: defineAsyncComponent(() => import('./base/Menu.vue')),
  },
  vetrina: {
    Cover: defineAsyncComponent(() => import('./vetrina/Cover.vue')),
    Menu: defineAsyncComponent(() => import('./vetrina/Menu.vue')),
  },
  storie: {
    Cover: defineAsyncComponent(() => import('./storie/Cover.vue')),
    Menu: defineAsyncComponent(() => import('./storie/Menu.vue')),
  },
}
