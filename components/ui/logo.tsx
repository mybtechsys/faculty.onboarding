import Image from 'next/image'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  showText?: boolean
  textClassName?: string
}

const sizeMap = {
  xs: { width: 24, height: 24, text: 'text-sm' },
  sm: { width: 32, height: 32, text: 'text-base' },
  md: { width: 40, height: 40, text: 'text-lg' },
  lg: { width: 48, height: 48, text: 'text-xl' },
  xl: { width: 64, height: 64, text: 'text-2xl' }
}

export function Logo({ 
  className, 
  size = 'md', 
  showText = true,
  textClassName 
}: LogoProps) {
  const { width, height, text } = sizeMap[size]

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Image
        src="/logo.png"
        alt="Faculty Portal Logo"
        width={width}
        height={height}
        className="object-contain"
        priority
      />
      {showText && (
        <span className={cn('font-semibold', text, textClassName)}>
          Faculty Portal
        </span>
      )}
    </div>
  )
}