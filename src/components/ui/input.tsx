import React from "react";
import { cn } from "../../lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  rightElement?: React.ReactNode,
  leftElement?: React.ReactNode,
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, leftElement, rightElement, ...props }, ref) => {
    return (
      <div className="relative ">
        {leftElement && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-black">
            {leftElement}
          </div>
        )}
        <input
          ref={ref}
          className={cn(
            "border border-[#E6E6E6] rounded-md px-[16px] py-[8px] text-sm w-full pr-10 rounded-[50px] text-[10px]",
            className
          )}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-black">
            {rightElement}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
