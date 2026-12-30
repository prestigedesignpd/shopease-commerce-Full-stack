import { useState } from 'react'

export function CurrencyFlag({
  countryCode,
  label,
  className = 'h-3.5 w-5',
}: {
  countryCode: string
  label?: string
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  const cc = countryCode.toLowerCase()

  if (failed) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center border border-slate-300 bg-slate-100 text-[8px] font-extrabold text-slate-700 uppercase ${className}`}
      >
        {cc}
      </span>
    )
  }

  return (
    <img
      src={`https://flagcdn.com/24x18/${cc}.png`}
      srcSet={`https://flagcdn.com/48x36/${cc}.png 2x`}
      alt={label ?? `${cc.toUpperCase()} flag`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`shrink-0 border border-black/15 object-cover ${className}`}
    />
  )
}
