'use client';
import { cva, VariantProps } from 'class-variance-authority';
import { twMerge } from 'tailwind-merge';
import { ReactNode } from 'react';

const chipClasses = cva(
  'inline-flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-background',
  {
    variants: {
      variant: {
        default: 'bg-chip-background border border-chip-border text-chip-text',
        primary: 'bg-primary-background text-primary-foreground',
        secondary: 'bg-secondary-background text-secondary-foreground',
        outline: 'bg-transparent border-2 border-primary-background text-primary-background',
        filled: 'bg-primary-light text-primary-dark',
      },
      size: {
        small: 'px-2 py-1 text-xs',
        medium: 'px-3 py-1.5 text-sm',
        large: 'px-4 py-2 text-base',
      },
      shape: {
        rounded: 'rounded-full',
        square: 'rounded-sm',
        pill: 'rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'medium',
      shape: 'rounded',
    },
  }
);

interface ChipViewProps extends VariantProps<typeof chipClasses> {
  // Optional parameters
  layout_width?: string;
  padding?: string;
  position?: string;
  
  // Chip specific props
  children?: ReactNode;
  text?: string;
  onRemove?: () => void;
  removable?: boolean;
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
  selected?: boolean;
  icon?: ReactNode;
  avatar?: string;
}

const ChipView = ({
  // Optional parameters (no defaults)
  layout_width,
  padding,
  position,
  
  // Standard React props
  variant,
  size,
  shape,
  children,
  text,
  onRemove,
  removable = false,
  disabled = false,
  className,
  onClick,
  selected = false,
  icon,
  avatar,
}: ChipViewProps) => {
  // Safe validation for optional parameters
  const hasValidWidth = layout_width && typeof layout_width === 'string' && layout_width.trim() !== ''
  const hasValidPadding = padding && typeof padding === 'string' && padding.trim() !== ''
  const hasValidPosition = position && typeof position === 'string' && position.trim() !== ''

  const optionalClasses = [
    hasValidWidth ? (layout_width === 'full' ? 'w-full' : `w-[${layout_width}]`) : '',
    hasValidPadding ? `p-[${padding}]` : '',
    hasValidPosition ? position : '',
    disabled ? 'opacity-50 cursor-not-allowed' : onClick ? 'cursor-pointer hover:opacity-80' : '',
    selected ? 'ring-2 ring-primary-background ring-offset-2' : '',
  ].filter(Boolean).join(' ')

  const handleClick = () => {
    if (!disabled && onClick) {
      onClick()
    }
  }

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!disabled && onRemove) {
      onRemove()
    }
  }

  return (
    <div
      onClick={handleClick}
      className={twMerge(
        chipClasses({ variant, size, shape }),
        optionalClasses,
        className
      )}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick && !disabled ? 0 : undefined}
      aria-disabled={disabled}
    >
      {avatar && (
        <img 
          src={avatar} 
          alt="" 
          className="w-5 h-5 rounded-full mr-2 flex-shrink-0"
        />
      )}
      
      {icon && (
        <span className="mr-2 flex-shrink-0">
          {icon}
        </span>
      )}
      
      <span className="truncate">
        {children || text}
      </span>
      
      {removable && (
        <button
          type="button"
          onClick={handleRemove}
          className="ml-2 flex-shrink-0 hover:bg-black hover:bg-opacity-10 rounded-full p-0.5 transition-colors"
          disabled={disabled}
          aria-label="Remove"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}

export default ChipView