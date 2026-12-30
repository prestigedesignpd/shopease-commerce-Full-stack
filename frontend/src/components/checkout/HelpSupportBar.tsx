import { Headset, MessageSquare } from 'lucide-react'
import { toast } from 'sonner'

export function HelpSupportBar() {
  return (
    <div className="mx-auto mt-4 flex w-full max-w-3xl flex-col items-center justify-between gap-3 rounded-xl border border-[#DBEAFE] bg-[#F0F5FF] px-5 py-3.5 sm:flex-row">
      <div className="flex items-center gap-3">
        <Headset className="h-5 w-5 shrink-0 text-[#152C5B]" aria-hidden="true" />
        <div>
          <p className="text-xs font-bold text-[#1F242D] sm:text-sm">Need Help?</p>
          <p className="text-[11px] text-[#4B5563]">
            Our support team is available 24/7 to assist you.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          toast.info('Support chat will connect when the backend helpdesk is enabled.')
        }
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-white px-4 text-xs font-semibold text-[#1F242D] transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
      >
        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Contact Support</span>
      </button>
    </div>
  )
}
