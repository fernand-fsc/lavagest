import logo from '../assets/logo.svg'

export function Logo({ light }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className={`flex size-9 items-center justify-center rounded-xl ${light ? 'bg-brand-500/15 ring-1 ring-brand-400/30' : 'bg-brand-950'}`}>
        <img src={logo} alt="" className="size-6" />
      </div>
      <span className={`text-lg font-semibold tracking-tight ${light ? 'text-white' : 'text-brand-900'}`}>
        Lava<span className={light ? 'text-brand-400' : 'text-brand-600'}>Gest</span>
      </span>
    </div>
  )
}
