import * as React from "react";
import { cn } from "../../lib/utils";

interface TabsProps {
  children: React.ReactNode;
  className?: string;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}

const TabsContext = React.createContext<{
  value: string;
  setValue: (val: string) => void;
} | null>(null);

export function Tabs({
  children,
  className,
  defaultValue,
  value: controlledValue,
  onValueChange,
}: TabsProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue || "");
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolledValue;

  const setValue = (val: string) => {
    if (!isControlled) {
      setUncontrolledValue(val);
    }
    onValueChange?.(val);
  };

  return (
    <TabsContext.Provider value={{ value, setValue }}>
      <div className={cn("w-full", className)}>{children}</div>
    </TabsContext.Provider>
  );
}

// 🔹 TabsList
export function TabsList({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex gap-2", className)}>
      {children}
    </div>
  );
}

// 🔹 TabsTrigger
export function TabsTrigger({
  value,
  children,
  className,
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) {
  const context = React.useContext(TabsContext);
  if (!context) throw new Error("TabsTrigger must be used within Tabs");

  const { value: selected, setValue } = context;

  const isActive = selected === value;

  return (
    <button
      type="button"
      onClick={() => setValue(value)}
      className={cn(
        "px-4 py-2 text-sm rounded-md text-center transition-all",
        isActive ? "bg-white rounded-md text-black" : "bg-muted text-muted-foreground text-gray-600",
        className
      )}
    >
      {children}
    </button>
  );
}

// 🔹 TabsContent
export function TabsContent({
  value,
  children,
  className,
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) {
  const context = React.useContext(TabsContext);
  if (!context) throw new Error("TabsContent must be used within Tabs");

  return context.value === value ? (
    <div className={cn("mt-2", className)}>{children}</div>
  ) : null;
}
