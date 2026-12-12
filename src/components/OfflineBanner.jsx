import { WifiOff } from 'lucide-react'
import { useOnlineStatus } from '../hooks/useOnlineStatus'

/** Orientação ao usuário quando o dispositivo está sem conexão. */
export function OfflineBanner() {
  const online = useOnlineStatus()
  if (online) return null
  return (
    <div role="status" className="flex items-start gap-3 bg-amber-50 px-4 py-2.5 text-sm text-amber-900 ring-1 ring-amber-200 sm:items-center lg:px-8">
      <WifiOff className="mt-0.5 size-4 shrink-0 sm:mt-0" />
      <p>
        <b className="font-semibold">Você está sem conexão.</b> O aplicativo continua abrindo, mas verifique a internet
        antes de registrar ordens e pagamentos.
      </p>
    </div>
  )
}
