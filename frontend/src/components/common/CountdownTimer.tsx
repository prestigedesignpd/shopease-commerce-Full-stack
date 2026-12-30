import { useEffect, useState } from 'react'

interface CountdownTimerProps {
  initialSeconds?: number
}

export function CountdownTimer({ initialSeconds = 45932 }: CountdownTimerProps) {
  const [remaining, setRemaining] = useState(initialSeconds)

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining((prev) => (prev > 0 ? prev - 1 : initialSeconds))
    }, 1000)
    return () => window.clearInterval(id)
  }, [initialSeconds])

  const days = Math.floor(remaining / 86400)
  const hours = Math.floor((remaining % 86400) / 3600)
  const minutes = Math.floor((remaining % 3600) / 60)
  const seconds = remaining % 60

  const segments = [
    String(days).padStart(2, '0'),
    String(hours).padStart(2, '0'),
    String(minutes).padStart(2, '0'),
    String(seconds).padStart(2, '0'),
  ]

  return (
    <div
      className="flex items-center gap-1"
      aria-label={`Offer ends in ${segments[0]} days ${segments[1]} hours ${segments[2]} minutes ${segments[3]} seconds`}
    >
      {segments.map((value, idx) => (
        <div key={idx} className="flex items-center gap-1">
          <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded bg-[#E53935] px-1.5 text-xs font-bold tabular-nums text-white shadow-xs">
            {value}
          </span>
          {idx < segments.length - 1 && (
            <span className="text-xs font-bold text-[#E53935]">:</span>
          )}
        </div>
      ))}
    </div>
  )
}
