'use client';
import { twMerge } from 'tailwind-merge';

interface PrefixProps {
  src: string;
  alt?: string;
  className?: string;
  width?: number;
  height?: number;
}

const Prefix = ({ 
  src, 
  alt = "", 
  className,
  width = 16,
  height = 16 
}: PrefixProps) => {
  return (
    <img 
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={twMerge("w-4 h-4 flex-shrink-0", className)}
    />
  )
}

export default Prefix