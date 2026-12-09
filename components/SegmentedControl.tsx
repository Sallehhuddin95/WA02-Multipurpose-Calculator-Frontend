import React, { useId } from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";

import { RadioGroup } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

export interface SegmentedControlOption {
  value: string;
  label: string;
}

export interface SegmentedControlProps {
  readonly disabled?: boolean;
  readonly label: string;
  readonly name?: string;
  readonly onValueChange: (value: string) => void;
  readonly options: readonly SegmentedControlOption[];
  readonly value: string;
}

export function SegmentedControl({
  disabled,
  label,
  name,
  onValueChange,
  options,
  value,
}: Readonly<SegmentedControlProps>) {
  const legendId = useId();

  return (
    <fieldset className="min-w-0">
      <legend id={legendId} className="text-sm font-semibold text-foreground">
        {label}
      </legend>
      <RadioGroup
        aria-labelledby={legendId}
        className="mt-2 flex flex-col gap-2 sm:flex-row sm:gap-1 sm:rounded-2xl sm:border sm:border-border sm:bg-surface-subtle sm:p-1"
        disabled={disabled}
        name={name}
        onValueChange={onValueChange}
        value={value}
      >
        {options.map((option) => {
          const isActive = option.value === value;

          return (
            <RadioGroupPrimitive.Item
              key={option.value}
              value={option.value}
              className={cn(
                "min-h-11 w-full min-w-0 whitespace-normal break-words rounded-2xl border px-4 py-2.5 text-left text-sm transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                "disabled:cursor-not-allowed disabled:opacity-50",
                "sm:min-h-0 sm:flex-1 sm:rounded-xl sm:border-0 sm:px-3 sm:py-2 sm:text-center",
                isActive
                  ? "border-primary bg-primary font-semibold text-primary-foreground shadow-sm"
                  : "border-border bg-card text-muted-foreground hover:text-foreground sm:bg-transparent",
              )}
            >
              {option.label}
            </RadioGroupPrimitive.Item>
          );
        })}
      </RadioGroup>
    </fieldset>
  );
}
