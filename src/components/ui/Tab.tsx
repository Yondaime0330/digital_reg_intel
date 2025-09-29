'use client';
import { cva, VariantProps } from 'class-variance-authority';
import { twMerge } from 'tailwind-merge';
import React, { ReactNode, CSSProperties } from 'react';

const tabClasses = cva(
  'inline-flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-background cursor-pointer',
  {
    variants: {
      variant: {
        default: 'border-b-2 border-transparent hover:border-primary-background',
        underline: 'border-b-2 border-transparent data-[active=true]:border-primary-background',
        pill: 'rounded-full border border-transparent data-[active=true]:bg-primary-background data-[active=true]:text-primary-foreground',
        card: 'rounded-lg border border-transparent data-[active=true]:bg-secondary-background data-[active=true]:border-primary-background',
      },
      size: {
        small: 'px-2 py-1 text-xs',
        medium: 'px-4 py-2 text-sm',
        large: 'px-6 py-3 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'medium',
    },
  }
);

interface TabProps extends VariantProps<typeof tabClasses> {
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
  
  // Tab specific props
  children?: ReactNode;
  isActive?: boolean;
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
  value?: string;
  icon?: ReactNode;
  badge?: string | number;
}

const Tab = ({
  // Required parameters with defaults
  text = "All",
  text_font_size = "text-sm",
  text_font_family = "DM Sans",
  text_font_weight = "font-medium",
  text_line_height = "leading-md",
  text_text_align = "center",
  text_color = "text-primary-dark",
  fill_background_color = "bg-transparent",
  border_border = "none",
  border_border_radius = "rounded-none",
  
  // Optional parameters (no defaults)
  layout_gap,
  layout_width,
  padding,
  position,
  
  // Standard React props
  variant,
  size,
  children,
  isActive = false,
  disabled = false,
  className,
  onClick,
  value,
  icon,
  badge,
}: TabProps) => {
  // Safe validation for optional parameters
  const hasValidGap = layout_gap && typeof layout_gap === 'string' && layout_gap.trim() !== ''
  const hasValidWidth = layout_width && typeof layout_width === 'string' && layout_width.trim() !== ''
  const hasValidPadding = padding && typeof padding === 'string' && padding.trim() !== ''
  const hasValidPosition = position && typeof position === 'string' && position.trim() !== ''

  const optionalClasses = [
    hasValidGap ? `gap-[${layout_gap}]` : '',
    hasValidWidth ? (layout_width === 'full' ? 'w-full' : `w-[${layout_width}]`) : '',
    hasValidPadding ? `p-[${padding}]` : '',
    hasValidPosition ? position : '',
    disabled ? 'opacity-50 cursor-not-allowed' : '',
    isActive ? 'text-primary-background border-primary-background' : 'text-text-muted hover:text-primary-background',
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
    !isActive ? text_color : '',
    fill_background_color,
    border_border_radius,
  ].filter(Boolean).join(' ')

  const handleClick = () => {
    if (!disabled && onClick) {
      onClick()
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      data-active={isActive}
      style={customStyles}
      className={twMerge(
        tabClasses({ variant, size }),
        styleClasses,
        optionalClasses,
        className
      )}
      role="tab"
      aria-selected={isActive}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
    >
      {icon && (
        <span className="mr-2 flex-shrink-0">
          {icon}
        </span>
      )}
      
      <span className="truncate">
        {children || text}
      </span>
      
      {badge && (
        <span className="ml-2 px-1.5 py-0.5 text-xs bg-primary-background text-primary-foreground rounded-full min-w-[16px] h-4 flex items-center justify-center">
          {badge}
        </span>
      )}
    </button>
  )
}

export default Tab