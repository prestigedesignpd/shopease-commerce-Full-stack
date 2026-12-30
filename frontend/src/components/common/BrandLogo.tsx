import { brandAssets } from '../../assets'

interface BrandLogoProps {
  variant?: 'light' | 'dark'
  tagline?: string
  collapsed?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const iconSizes = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-10 w-10',
}

const titleSizes = {
  sm: 'text-base',
  md: 'text-xl',
  lg: 'text-2xl',
}

export function BrandLogo({
  variant = 'light',
  tagline = 'Shop More. Pay Less.',
  collapsed = false,
  size = 'md',
}: BrandLogoProps) {
  const isDark = variant === 'dark'

  return (
    <span className="inline-flex items-center gap-2 select-none">
      <img
        src={brandAssets.logoIcon}
        alt="ShopEase"
        className={`${iconSizes[size]} shrink-0 object-contain`}
      />
      {!collapsed && (
        <span className="flex flex-col leading-none">
          <span
            className={`${titleSizes[size]} font-extrabold tracking-tight ${
              isDark ? 'text-white' : 'text-[#151B26]'
            }`}
          >
            Shop<span className="text-[#FF6B1A]">Ease</span>
          </span>
          {tagline && (
            <span
              className={`mt-0.5 text-[9.5px] font-medium ${
                isDark ? 'text-white/65' : 'text-[#6B7280]'
              }`}
            >
              {tagline}
            </span>
          )}
        </span>
      )}
    </span>
  )
}
