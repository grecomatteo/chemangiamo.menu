<script setup lang="ts">
import { PhEnvelopeSimple, PhWhatsappLogo } from '@phosphor-icons/vue'
import { contact } from '~/landing/content'

defineProps<{ mainOnly?: boolean }>()
const whatsapp = contact.whatsapp && `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`
</script>

<template>
  <a v-if="whatsapp" :href="whatsapp" class="button"><PhWhatsappLogo :size="22" aria-hidden="true" />Scrivici su WhatsApp</a>
  <a v-if="contact.email && !(mainOnly && whatsapp)" :href="`mailto:${contact.email}`" class="button" :class="{ light: whatsapp }"><PhEnvelopeSimple :size="22" aria-hidden="true" />Scrivici un’email</a>
</template>
