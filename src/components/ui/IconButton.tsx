'use client';
import { cva, VariantProps } from 'class-variance-authority';
import { twMerge } from 'tailwind-merge';
import { ButtonHTMLAttributes } from 'react';

const iconButtonClasses = cva(
  'inline-flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary: 'bg-button-primary-background text-button-primary-text hover:bg-primary-dark focus:ring-primary-background',
        secondary: 'bg-button-secondary-background text-button-secondary-text hover:bg-secondary-light focus:ring-secondary-background',
        outline: 'border-2 border-primary-background text-primary-background bg-transparent hover:bg-primary-light hover:bg-opacity-10 focus:ring-primary-background',
        ghost: 'bg-transparent text-text-primary hover:bg-secondary-background focus:ring-secondary-background',
      },
      size: {
        small: 'p-1',
        medium: 'p-2',
        large: 'p-3',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'medium',
    },
  }
);

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof iconButtonClasses> {
  // Required parameters with defaults
  src?: string;
  fill_background_color?: string;
  border_border?: string;
  border_border_radius?: string;
  
  // Optional parameters
  layout_width?: string;
  padding?: string;
  margin?: string;
  position?: string;
  
  // Icon specific props
  iconSize?: number;
  alt?: string;
}

const IconButton = ({
  // Required parameters with defaults
  src = "/images/img_icon_outline_pencil.svg",
  fill_background_color = "bg-primary-foreground",
  border_border = "1px solid #e2eaf0",
  border_border_radius = "rounded-base",
  
  // Optional parameters (no defaults)
  layout_width,
  padding,
  margin,
  position,
  
  // Standard React props
  variant,
  size,
  disabled = false,
  className,
  onClick,
  type = 'button',
  iconSize = 24,
  alt = "Icon",
  ...props
}: IconButtonProps) => {
  // Safe validation for optional parameters
  const hasValidWidth = layout_width && typeof layout_width === 'string' && layout_width.trim() !== ''
  const hasValidPadding = padding && typeof padding === 'string' && padding.trim() !== ''
  const hasValidMargin = margin && typeof margin === 'string' && margin.trim() !== ''
  const hasValidPosition = position && typeof position === 'string' && position.trim() !== ''

  const optionalClasses = [
    hasValidWidth ? (layout_width === 'auto' ? 'w-auto' : `w-[${layout_width}]`) : '',
    hasValidPadding ? `p-[${padding}]` : '',
    hasValidMargin ? `m-[${margin}]` : '',
    hasValidPosition ? position : '',
  ].filter(Boolean).join(' ')

  // Build Tailwind classes for styling
  const styleClasses = [
    fill_background_color,
    border_border ? 'border border-solid border-secondary-light' : '',
    border_border_radius,
  ].filter(Boolean).join(' ')

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) {
      event.preventDefault()
      return
    }
    
    if (typeof onClick === 'function') {
      onClick(event)
    }
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={handleClick}
      className={twMerge(
        iconButtonClasses({ variant, size }),
        styleClasses,
        optionalClasses,
        className
      )}
      aria-disabled={disabled}
      {...props}
    >
      <img 
        src={src} 
        alt={alt} 
        width={iconSize} 
        height={iconSize}
        className="flex-shrink-0"
      />
    </button>
  )
}

export default IconButton