import { useEffect, useState } from 'react'

/** Captura o evento de instalação do PWA (Chrome, Edge, Android). */
export function useInstallPrompt() {
  const [evento, setEvento] = useState(null)
  const [instalado, setInstalado] = useState(() => window.matchMedia('(display-mode: standalone)').matches)

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault()
      setEvento(e)
    }
    const onInstalled = () => {
      setInstalado(true)
      setEvento(null)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const instalar = async () => {
    if (!evento) return
    evento.prompt()
    await evento.userChoice
    setEvento(null)
  }

  return { podeInstalar: !!evento && !instalado, instalar }
}
