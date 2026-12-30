import { toast } from 'sonner'

export interface AdminToggleProps {
  id?: string
  checked: boolean
  onChange: (nextChecked: boolean) => void
  ariaLabel?: string
  onLabel?: string
  offLabel?: string
  toastLabel?: string
  showStateText?: boolean
}

export function AdminToggle({
  id,
  checked,
  onChange,
  ariaLabel,
  onLabel = 'YES',
  offLabel = 'NO',
  toastLabel,
  showStateText = true,
}: AdminToggleProps) {
  const handleChange = () => {
    const next = !checked
    onChange(next)
    if (toastLabel) {
      toast.success(`${toastLabel} — ${next ? onLabel : offLabel} applied`)
    }
  }

  return (
    <label className="relative inline-flex cursor-pointer items-center gap-2.5 text-gray-900 select-none">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        aria-label={ariaLabel ?? toastLabel}
        className="peer sr-only"
      />
      <div className="peer h-7 w-12 rounded-full bg-slate-300 ring-offset-1 transition-colors duration-200 peer-checked:bg-indigo-600 peer-focus:ring-2 peer-focus:ring-indigo-500" />
      <span className="dot absolute top-1 left-1 h-5 w-5 rounded-full bg-white transition-transform duration-200 ease-in-out peer-checked:translate-x-5" />
      {showStateText && (
        <span
          className={`min-w-[26px] text-[11px] font-bold tracking-wide ${
            checked ? 'text-indigo-700' : 'text-slate-500'
          }`}
        >
          {checked ? onLabel : offLabel}
        </span>
      )}
    </label>
  )
}
