let timer: ReturnType<typeof setTimeout> | undefined

/** Un messaggio breve in basso, per esempio "Salvato". Gli errori restano più a lungo. */
export function useToast() {
  const message = useState('toast', () => '')
  const failed = useState('toast-failed', () => false)
  function show(text: string, error = false) {
    message.value = text
    failed.value = error
    clearTimeout(timer)
    timer = setTimeout(() => message.value = '', error ? 6000 : 2600)
  }
  return { message, failed, show }
}
