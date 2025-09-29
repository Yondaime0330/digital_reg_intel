'use client';
import { twMerge } from 'tailwind-merge';

interface MenuTextProps {
  text: string;
  className?: string;
}

const MenuText = ({ text, className }: MenuTextProps) => {
  return (
    <span className={twMerge(
      "text-xs font-medium leading-sm text-left text-primary-dark",
      className
    )}>
      {text}
    </span>
  )
}

export default MenuText