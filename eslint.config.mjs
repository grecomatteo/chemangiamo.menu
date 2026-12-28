import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }] },
}, {
  // Ogni template ha sempre gli stessi due file: Cover.vue e Menu.vue.
  files: ['app/templates/**'],
  rules: { 'vue/multi-word-component-names': 'off' },
})
