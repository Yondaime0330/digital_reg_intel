'use client';
import Link from'next/link';
import { twMerge } from 'tailwind-merge';
 import Prefix from'./Prefix';
 import MenuText from'./MenuText';

interface MenuItemProps {
  icon: string;
  text: string;
  href?: string;
  isSelected?: boolean;
  onClick?: () => void;
  className?: string;
}

const MenuItem = ({
  icon,
  text,
  href,
  isSelected = false,
  onClick,
  className
}: MenuItemProps) => {
  const baseClasses = "flex flex-row justify-start items-center w-full bg-background-main pt-[10px] pr-[10px] pb-[10px] pl-[10px] transition-all duration-200 hover:bg-secondary-background"
  const selectedClasses = isSelected ? "rounded-l-none rounded-r-none rounded-tl-none rounded-bl-lg" : ""
  
  const content = (
    <>
      <Prefix 
        src={icon}
        className="ml-3"
      />
      <MenuText 
        text={text}
        className="ml-2"
      />
    </>
  )

  const combinedClasses = twMerge(baseClasses, selectedClasses, className)

  if (href) {
    return (
      <Link 
        href={href}
        className={combinedClasses}
        role="menuitem"
      >
        {content}
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={combinedClasses}
      role="menuitem"
    >
      {content}
    </button>
  )
}

export default MenuItem