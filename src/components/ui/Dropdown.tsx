'use client';
import { cva, type VariantProps } from 'class-variance-authority';
import { twMerge } from 'tailwind-merge';
import { useState, useRef, useEffect, CSSProperties } from 'react';

const dropdownClasses = cva(
  'relative transition-all duration-200',
  {
    variants: {
      variant: {
        default: 'bg-input-background border border-input-border',
        outline: 'bg-transparent border-2 border-primary-background',
        filled: 'bg-secondary-background border border-transparent',
      },
      size: {
        small: 'text-xs',
        medium: 'text-sm',
        large: 'text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'medium',
    },
  }
);

const triggerClasses = cva(
  'w-full flex items-center justify-between cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-background',
  {
    variants: {
      size: {
        small: 'px-2 py-1',
        medium: 'px-3 py-2',
        large: 'px-4 py-3',
      },
    },
    defaultVariants: {
      size: 'medium',
    },
  }
);

interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface DropdownProps extends VariantProps<typeof dropdownClasses> {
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
  layout_gap?: string;
  layout_width?: string;
  padding?: string;
  margin?: string;
  position?: string;
  
  // Dropdown specific props
  options?: DropdownOption[];
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  label?: string;
  error?: string;
  helperText?: string;
}

const Dropdown = ({
  // Required parameters with defaults
  placeholder = "Founder/CEO",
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
  layout_gap,
  layout_width,
  padding,
  margin,
  position,
  
  // Standard React props
  variant,
  size,
  options = [
    { value: 'founder', label: 'Founder/CEO' },
    { value: 'cto', label: 'CTO' },
    { value: 'developer', label: 'Developer' },
    { value: 'manager', label: 'Manager' },
    { value: 'analyst', label: 'Analyst' },
  ],
  value,
  onChange,
  disabled = false,
  className,
  label,
  error,
  helperText,
}: DropdownProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedValue, setSelectedValue] = useState(value || '')
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Safe validation for optional parameters
  const hasValidGap = layout_gap && typeof layout_gap === 'string' && layout_gap.trim() !== ''
  const hasValidWidth = layout_width && typeof layout_width === 'string' && layout_width.trim() !== ''
  const hasValidPadding = padding && typeof padding === 'string' && padding.trim() !== ''
  const hasValidMargin = margin && typeof margin === 'string' && margin.trim() !== ''
  const hasValidPosition = position && typeof position === 'string' && position.trim() !== ''

  const optionalClasses = [
    hasValidGap ? `gap-[${layout_gap}]` : '',
    hasValidWidth ? (layout_width === 'full' ? 'w-full' : `w-[${layout_width}]`) : '',
    hasValidPadding ? `p-[${padding}]` : '',
    hasValidMargin ? `m-[${margin}]` : '',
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
    fill_background_color,
    border_border ? 'border border-solid border-secondary-light' : '',
    border_border_radius,
    error ? 'border-red-500' : '',
    disabled ? 'opacity-50 cursor-not-allowed' : '',
  ].filter(Boolean).join(' ')

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (optionValue: string) => {
    setSelectedValue(optionValue)
    setIsOpen(false)
    if (onChange) {
      onChange(optionValue)
    }
  }

  const selectedOption = options.find(option => option.value === selectedValue)
  const displayText = selectedOption ? selectedOption.label : placeholder

  return (
    <div className="flex flex-col space-y-1">
      {label && (
        <label className="text-sm font-medium text-text-primary">
          {label}
        </label>
      )}
      
      <div 
        ref={dropdownRef}
        className={twMerge(
          dropdownClasses({ variant, size }),
          styleClasses,
          optionalClasses,
          className
        )}
        style={customStyles}
      >
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={twMerge(
            triggerClasses({ size }),
            disabled ? 'cursor-not-allowed' : ''
          )}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          disabled={disabled}
        >
          <span className={selectedOption ? '' : 'text-text-muted'}>
            {displayText}
          </span>
          <svg 
            className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-background-main border border-secondary-light rounded-sm shadow-lg max-h-60 overflow-auto">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => !option.disabled && handleSelect(option.value)}
                className={twMerge(
                  'w-full px-3 py-2 text-left hover:bg-secondary-background transition-colors',
                  option.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
                  selectedValue === option.value ? 'bg-primary-background text-primary-foreground' : 'text-text-primary'
                )}
                disabled={option.disabled}
                role="option"
                aria-selected={selectedValue === option.value}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
      
      {error && (
        <span className="text-xs text-red-500">
          {error}
        </span>
      )}
      
      {helperText && !error && (
        <span className="text-xs text-text-muted">
          {helperText}
        </span>
      )}
    </div>
  )
}

export default Dropdown