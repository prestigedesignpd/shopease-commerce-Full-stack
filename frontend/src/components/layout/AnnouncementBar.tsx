import { ChevronDown, Globe, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../common/Container'
import { homepageService } from '../../services/homepage.service'

export function AnnouncementBar() {
  const announcement = homepageService.getAnnouncement()

  return (
    <div className="bg-[#151B26] text-white">
      <Container className="flex h-9 items-center justify-between gap-4 text-[11px] sm:text-xs">
        <div className="flex min-w-0 items-center gap-2 truncate">
          <Truck className="h-3.5 w-3.5 shrink-0 text-[#FF6B1A]" aria-hidden="true" />
          <p className="truncate">
            <span className="font-semibold">{announcement.highlight}</span>
            <span className="mx-2 hidden text-white/30 sm:inline">|</span>
            <span className="hidden text-white/80 sm:inline">{announcement.secondary}</span>
          </p>
        </div>

        <nav
          aria-label="Utility links"
          className="hidden shrink-0 items-center gap-3 text-white/80 md:flex"
        >
          <Link to="/track-order" className="transition-colors hover:text-white">
            Track Order
          </Link>
          <span className="text-white/25">|</span>
          <Link to="/help" className="transition-colors hover:text-white">
            Help
          </Link>
          <span className="text-white/25">|</span>
          <button
            type="button"
            className="inline-flex items-center gap-1 transition-colors hover:text-white"
            aria-label="Select language"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>English</span>
            <ChevronDown className="h-3 w-3" aria-hidden="true" />
          </button>
        </nav>
      </Container>
    </div>
  )
}
