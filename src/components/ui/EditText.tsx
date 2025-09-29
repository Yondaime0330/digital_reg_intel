'use client';
import { cva, VariantProps } from 'class-variance-authority';
import { twMerge } from 'tailwind-merge';
import { InputHTMLAttributes, CSSProperties } from 'react';

const editTextClasses = cva(
  'transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-background',
  {
    variants: {
      variant: {
        default: 'bg-input-background border border-input-border',
        outline: 'bg-transparent border-2 border-primary-background',
        filled: 'bg-secondary-background border border-transparent',
        underline: 'bg-transparent border-0 border-b-2 border-input-border rounded-none',
      },
      size: {
        small: 'px-2 py-1 text-xs',
        medium: 'px-3 py-2 text-sm',
        large: 'px-4 py-3 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'medium',
    },
  }
);

interface EditTextProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, VariantProps<typeof editTextClasses> {
  // Required parameters with defaults
  placeholder?: string;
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
  layout_align_self?: string;
  layout_width?: string;
  padding?: string;
  margin?: string;
  position?: string;
  layout_gap?: string;
  
  // Additional props
  label?: string;
  error?: string;
  helperText?: string;
}

const EditText = ({
  // Required parameters with defaults
  placeholder = "irvanwibowo",
  text_font_size = "text-xs",
  text_font_family = "DM Sans",
  text_font_weight = "font-medium",
  text_line_height = "leading-xs",
  text_text_align = "left",
  text_color = "text-primary-dark",
  fill_background_color = "bg-secondary-background",
  border_border = "1px solid #e2eaf0",
  border_border_radius = "rounded-sm",
  
  // Optional parameters (no defaults)
  layout_align_self,
  layout_width,
  padding,
  margin,
  position,
  layout_gap,
  
  // Standard React props
  variant,
  size,
  className,
  label,
  error,
  helperText,
  disabled = false,
  ...props
}: EditTextProps) => {
  // Safe validation for optional parameters
  const hasValidAlignSelf = layout_align_self && typeof layout_align_self === 'string' && layout_align_self.trim() !== ''
  const hasValidWidth = layout_width && typeof layout_width === 'string' && layout_width.trim() !== ''
  const hasValidPadding = padding && typeof padding === 'string' && padding.trim() !== ''
  const hasValidMargin = margin && typeof margin === 'string' && margin.trim() !== ''
  const hasValidPosition = position && typeof position === 'string' && position.trim() !== ''
  const hasValidGap = layout_gap && typeof layout_gap === 'string' && layout_gap.trim() !== ''

  const optionalClasses = [
    hasValidAlignSelf ? `self-${layout_align_self}` : '',
    hasValidWidth ? (layout_width === 'full' ? 'w-full' : `w-[${layout_width}]`) : '',
    hasValidPadding ? `p-[${padding}]` : '',
    hasValidMargin ? `m-[${margin}]` : '',
    hasValidPosition ? position : '',
    hasValidGap ? `gap-[${layout_gap}]` : '',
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
    error ? 'border-red-500 focus:ring-red-500' : '',
    disabled ? 'opacity-50 cursor-not-allowed' : '',
  ].filter(Boolean).join(' ')

  return (
    <div className="flex flex-col space-y-1">
      {label && (
        <label className="text-sm font-medium text-text-primary">
          {label}
        </label>
      )}
      
      <input
        type="text"
        placeholder={placeholder}
        disabled={disabled}
        style={customStyles}
        className={twMerge(
          editTextClasses({ variant, size }),
          styleClasses,
          optionalClasses,
          className
        )}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? 'error-message' : helperText ? 'helper-text' : undefined}
        {...props}
      />
      
      {error && (
        <span id="error-message" className="text-xs text-red-500">
          {error}
        </span>
      )}
      
      {helperText && !error && (
        <span id="helper-text" className="text-xs text-text-muted">
          {helperText}
        </span>
      )}
    </div>
  )
}

export default EditText