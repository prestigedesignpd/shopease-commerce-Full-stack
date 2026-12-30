import {
  FileText,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const supportLinks = [
  { label: 'Help Centre', to: '/help', icon: HelpCircle },
  { label: 'FAQs', to: '/faqs', icon: HelpCircle },
  { label: 'Shipping & Delivery', to: '/shipping', icon: Truck },
  { label: 'Return Policy', to: '/returns', icon: RotateCcw },
  { label: 'Contact Us', to: '/contact', icon: MessageSquare },
  { label: 'Terms & Conditions', to: '/terms', icon: FileText },
  { label: 'Privacy Policy', to: '/privacy', icon: ShieldCheck },
] as const

export function SupportSubNav() {
  return (
    <div className="border-b border-[#EAECF0] bg-white">
      <div className="no-scrollbar mx-auto flex max-w-[1340px] items-center gap-1.5 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-8">
        {supportLinks.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#FF6B1A] text-white'
                  : 'text-[#4B5563] hover:bg-[#FFF4EC] hover:text-[#FF6B1A]'
              }`
            }
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  )
}
