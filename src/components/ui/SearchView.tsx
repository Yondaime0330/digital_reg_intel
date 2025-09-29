'use client';
import { cva, VariantProps } from 'class-variance-authority';
import { twMerge } from 'tailwind-merge';
import { InputHTMLAttributes, useState, CSSProperties } from 'react';
import React from 'react';

const searchClasses = cva(
  'flex items-center transition-all duration-200 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-background',
  {
    variants: {
      variant: {
        default: 'bg-input-background border border-input-border',
        outline: 'bg-transparent border-2 border-primary-background',
        filled: 'bg-secondary-background border border-transparent',
      },
      size: {
        small: 'px-2 py-1',
        medium: 'px-3 py-2',
        large: 'px-4 py-3',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'medium',
    },
  }
)

interface SearchViewProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, VariantProps<typeof searchClasses> {
  // Required parameters with defaults
  placeholder?: string;
  text_font_size?: string;
  text_font_family?: string;
  text_font_weight?: string;
  text_line_height?: string;
  text_text_align?: string;
  text_color?: string;
  fill_background_color?: string;
  border_border_radius?: string;
  
  // Optional parameters
  layout_gap?: string;
  layout_width?: string;
  padding?: string;
  position?: string;
  
  // Search specific props
  onSearch?: (value: string) => void;
  searchIcon?: boolean;
  clearIcon?: boolean;
}

const SearchView = ({
  // Required parameters with defaults
  placeholder = "Profile",
  text_font_size = "text-xs",
  text_font_family = "DM Sans",
  text_font_weight = "font-semibold",
  text_line_height = "leading-xs",
  text_text_align = "left",
  text_color = "text-primary-dark",
  fill_background_color = "bg-primary-foreground",
  border_border_radius = "rounded-base",
  
  // Optional parameters (no defaults)
  layout_gap,
  layout_width,
  padding,
  position,
  
  // Standard React props
  variant,
  size,
  className,
  value,
  onChange,
  onSearch,
  searchIcon = true,
  clearIcon = true,
  ...props
}: SearchViewProps) => {
  const [searchValue, setSearchValue] = useState(value || '')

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
    border_border_radius,
  ].filter(Boolean).join(' ')

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setSearchValue(newValue)
    
    if (onChange) {
      onChange(e)
    }
    
    if (onSearch) {
      onSearch(newValue)
    }
  }

  const handleClear = () => {
    setSearchValue('')
    if (onSearch) {
      onSearch('')
    }
  }

  return (
    <div 
      className={twMerge(
        searchClasses({ variant, size }),
        styleClasses,
        optionalClasses,
        className
      )}
      style={customStyles}
    >
      {searchIcon && (
        <svg 
          className="w-4 h-4 text-text-muted mr-2 flex-shrink-0" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
          />
        </svg>
      )}
      
      <input
        type="text"
        placeholder={placeholder}
        value={searchValue}
        onChange={handleInputChange}
        className="flex-1 bg-transparent outline-none placeholder-text-muted"
        {...props}
      />
      
      {clearIcon && searchValue && (
        <button
          type="button"
          onClick={handleClear}
          className="ml-2 text-text-muted hover:text-text-primary transition-colors flex-shrink-0"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}

export default SearchView