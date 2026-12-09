import React, { type ReactNode } from "react";

import { Label } from "@/components/ui/label";

export interface CalculatorFieldProps {
  readonly children: ReactNode;
  readonly derivedHint?: string;
  readonly errorMessage?: string;
  readonly helperText?: string;
  readonly inputId: string;
  readonly label: string;
}

export function CalculatorField({
  children,
  derivedHint,
  errorMessage,
  helperText,
  inputId,
  label,
}: Readonly<CalculatorFieldProps>) {
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <Label htmlFor={inputId} className="text-sm font-semibold text-foreground">
          {label}
        </Label>
        {derivedHint ? (
          <span className="text-xs font-medium tabular-nums text-primary">
            {derivedHint}
          </span>
        ) : null}
      </div>

      {children}

      {errorMessage ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-xs font-medium leading-5 text-destructive-soft-foreground"
        >
          {errorMessage}
        </p>
      ) : helperText ? (
        <p
          id={helperId}
          className="mt-1.5 text-xs leading-5 text-muted-foreground"
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
