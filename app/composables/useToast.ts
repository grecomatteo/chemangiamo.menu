let timer: ReturnType<typeof setTimeout> | undefined

/** Un messaggio breve in basso, per esempio "Salvato". */
export function useToast() {
  const message = useState('toast', () => '')
  function show(text: string) {
    message.value = text
    clearTimeout(timer)
    timer = setTimeout(() => message.value = '', 2600)
  }
  return { message, show }
}
