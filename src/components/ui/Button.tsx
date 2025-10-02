'use client';
import { cva, type VariantProps } from 'class-variance-authority';
import { twMerge } from 'tailwind-merge';
import { ButtonHTMLAttributes, ReactNode, CSSProperties } from 'react';

const buttonClasses = cva(
  'inline-flex items-center justify-center font-medium transition-all duration-200  disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary: 'bg-button-primary-background text-button-primary-text hover:bg-blue-500/100 focus:ring-primary-background',
        secondary: 'bg-button-secondary-background text-button-secondary-text hover:bg-secondary-light focus:ring-secondary-background',
        outline: 'border-2 border-primary-background bg-transparent hover:bg-primary-light hover:bg-opacity-10 focus:ring-primary-background',
        danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
      },
      size: {
        small: 'px-[16px] py-[6px]',
        medium: ' px-[16px] py-[8px]',
        large: 'px-[32px] py-[12px]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'medium',
    },
  }
)

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonClasses> {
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
  text_text_transform?: string;
  
  // Optional parameters
  layout_align_self?: string;
  layout_gap?: string;
  layout_width?: string;
  padding?: string;
  position?: string;
  
  // Standard React props
  children?: ReactNode;
  leftImage?: {
    src: string;
    width: number;
    height: number;
  };
  rightImage?: {
    src: string;
    width: number;
    height: number;
  };
}

const Button = ({
  // Required parameters with defaults
  text = "New Chat",
  text_font_size = "text-[16px]",
  text_font_family = "DM Sans",
  text_font_weight = "font-medium",
  text_line_height = "leading-sm",
  text_text_align = "left",
  text_color = "text-primary-foreground",
  fill_background_color = "bg-primary-background",
  border_border = "1px solid #ffffff51",
  border_border_radius = "rounded-xl",
  
  // Optional parameters (no defaults)
  text_text_transform,
  layout_align_self,
  layout_gap,
  layout_width,
  padding,
  position,
  
  // Standard React props
  variant,
  size,
  disabled = false,
  className,
  children,
  onClick,
  type = 'button',
  leftImage,
  rightImage,
  ...props
}: ButtonProps) => {
  // Safe validation for optional parameters
  const hasValidTextTransform = text_text_transform && typeof text_text_transform === 'string' && text_text_transform.trim() !== ''
  const hasValidAlignSelf = layout_align_self && typeof layout_align_self === 'string' && layout_align_self.trim() !== ''
  const hasValidGap = layout_gap && typeof layout_gap === 'string' && layout_gap.trim() !== ''
  const hasValidWidth = layout_width && typeof layout_width === 'string' && layout_width.trim() !== ''
  const hasValidPadding = padding && typeof padding === 'string' && padding.trim() !== ''
  const hasValidPosition = position && typeof position === 'string' && position.trim() !== ''

  const optionalClasses = [
    hasValidTextTransform ? `${text_text_transform}` : '',
    hasValidAlignSelf ? `self-${layout_align_self}` : '',
    hasValidGap ? `gap-[${layout_gap}]` : '',
    hasValidWidth ? (layout_width === 'full' ? 'w-full' : `w-[${layout_width}]`) : '',
    hasValidPadding ? `p-[${padding}]` : '',
    hasValidPosition ? position : '',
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
    // Only apply these if not using variant system
    !variant ? fill_background_color : '',
    !variant && border_border ? 'border border-solid border-[#ffffff51]' : '',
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
      style={customStyles}
      className={twMerge(
        buttonClasses({ variant, size }),
        styleClasses,
        optionalClasses,
        className
      )}
      aria-disabled={disabled}
      {...props}
    >
      {leftImage && (
        <img 
          src={leftImage.src} 
          alt="" 
          width={leftImage.width} 
          height={leftImage.height}
          className={`h-auto w-[${leftImage.width}]`}
        />
      )}
      {children || text}
      {rightImage && (
        <img 
          src={rightImage.src} 
          alt="" 
          width={rightImage.width} 
          height={rightImage.height}
          className="ml-2"
        />
      )}
    </button>
  )
}

export default Button