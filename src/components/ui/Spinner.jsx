import { Loader2 } from 'lucide-react'

export function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <Loader2 className="size-6 animate-spin text-brand-600" />
    </div>
  )
}
