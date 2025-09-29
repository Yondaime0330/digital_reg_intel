'use client';
import { cva, VariantProps } from 'class-variance-authority';
import { twMerge } from 'tailwind-merge';
import { ReactNode, CSSProperties } from 'react';

const chipItemClasses = cva(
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
      shape: 'pill',
    },
  }
);

interface ChipItemProps extends VariantProps<typeof chipItemClasses> {
  // Required parameters with defaults
  text?: string;
  text_font_size?: string;
  text_font_family?: string;
  text_font_weight?: string;
  text_line_height?: string;
  text_text_align?: string;
  text_color?: string;
  fill_background_color?: string;
  border_border?: string;
  border_border_radius?: string;
  
  // Optional parameters
  layout_gap?: string;
  layout_width?: string;
  padding?: string;
  position?: string;
  
  // Chip specific props
  children?: ReactNode;
  onRemove?: () => void;
  removable?: boolean;
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
  selected?: boolean;
  rightImage?: {
    src: string;
    width: number;
    height: number;
  };
}

const ChipItem = ({
  // Required parameters with defaults
  text = "AI",
  text_font_size = "text-xs",
  text_font_family = "DM Sans",
  text_font_weight = "font-semibold",
  text_line_height = "leading-xs",
  text_text_align = "left",
  text_color = "text-primary-dark",
  fill_background_color = "bg-primary-foreground",
  border_border = "1px solid #e2eaf0",
  border_border_radius = "rounded-xl",
  
  // Optional parameters (no defaults)
  layout_gap,
  layout_width,
  padding,
  position,
  
  // Standard React props
  variant,
  size,
  shape,
  children,
  onRemove,
  removable = false,
  disabled = false,
  className,
  onClick,
  selected = false,
  rightImage,
}: ChipItemProps) => {
  // Safe validation for optional parameters
  const hasValidGap = layout_gap && typeof layout_gap === 'string' && layout_gap.trim() !== ''
  const hasValidWidth = layout_width && typeof layout_width === 'string' && layout_width.trim() !== ''
  const hasValidPadding = padding && typeof padding === 'string' && padding.trim() !== ''
  const hasValidPosition = position && typeof position === 'string' && position.trim() !== ''

  const optionalClasses = [
    hasValidGap ? `gap-[${layout_gap}]` : '',
    hasValidWidth ? (layout_width === 'auto' ? 'w-auto' : `w-[${layout_width}]`) : '',
    hasValidPadding ? `p-[${padding}]` : '',
    hasValidPosition ? position : '',
    disabled ? 'opacity-50 cursor-not-allowed' : onClick ? 'cursor-pointer hover:opacity-80' : '',
    selected ? 'ring-2 ring-primary-background ring-offset-2' : '',
  ].filter(Boolean).join(' ')

  // Build custom styles for non-Tailwind properties
  const customStyles: CSSProperties = {
    ...(text_font_family && !text_font_family.startsWith('font-') && { fontFamily: text_font_family }),
  }

  // Build Tailwind classes for styling
  const styleClasses = [
    text_font_size,
    text_font_family.startsWith('font-') ? text_font_family : '',
    text_font_weight,
    text_line_height,
    text_text_align === 'left' ? 'text-left' : text_text_align === 'center' ? 'text-center' : text_text_align === 'right' ? 'text-right' : '',
    text_color,
    fill_background_color,
    border_border ? 'border border-solid border-secondary-light' : '',
    border_border_radius,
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
      style={customStyles}
      className={twMerge(
        chipItemClasses({ variant, size, shape }),
        styleClasses,
        optionalClasses,
        className
      )}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick && !disabled ? 0 : undefined}
      aria-disabled={disabled}
    >
      <span className="truncate">
        {children || text}
      </span>
      
      {rightImage && (
        <button
          type="button"
          onClick={handleRemove}
          className="ml-2 flex-shrink-0 hover:bg-black hover:bg-opacity-10 rounded-full p-0.5 transition-colors"
          disabled={disabled}
          aria-label="Remove"
        >
          <img 
            src={rightImage.src} 
            alt="" 
            width={rightImage.width} 
            height={rightImage.height}
          />
        </button>
      )}
    </div>
  )
}

export default ChipItem