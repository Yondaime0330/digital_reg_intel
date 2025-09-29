'use client';
import { twMerge } from 'tailwind-merge';

interface LineProps {
  width?: string;
  height?: string;
  backgroundColor?: string;
  borderRadius?: string;
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}

const Line = ({
  width,
  height,
  backgroundColor = "bg-background-main",
  borderRadius = "rounded-xs",
  className,
  orientation = 'horizontal'
}: LineProps) => {
  // Determine dimensions based on orientation if not explicitly provided
  const defaultWidth = orientation === 'horizontal' ? 'w-full' : 'w-1';
  const defaultHeight = orientation === 'horizontal' ? 'h-px' : 'h-full';

  const widthClass = width ? `w-[${width}]` : defaultWidth;
  const heightClass = height ? `h-[${height}]` : defaultHeight;

  return (
    <div 
      className={twMerge(
        widthClass,
        heightClass,
        backgroundColor,
        borderRadius,
        className
      )}
    />
  );
};

export default Line;