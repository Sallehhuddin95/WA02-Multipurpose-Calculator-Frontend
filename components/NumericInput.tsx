"use client";

import React, { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export interface NumericPreset {
  readonly label: string;
  readonly value: number;
}

interface BaseNumericInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "onChange" | "prefix" | "type" | "value"
  > {
  readonly prefix?: string;
  readonly suffix?: string;
  readonly formatThousands?: boolean;
  readonly presets?: readonly NumericPreset[];
  readonly hasError?: boolean;
}

export interface NumericInputProps extends BaseNumericInputProps {
  readonly onValueChange: (next: number) => void;
  readonly value: number;
}

export interface OptionalNumericInputProps extends BaseNumericInputProps {
  readonly onValueChange: (next: number | undefined) => void;
  readonly value: number | undefined;
}

function formatWithCommas(value: number): string {
  if (!Number.isFinite(value)) {
    return "";
  }
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 6,
  }).format(value);
}

function parseNumericInput(raw: string): number | null {
  const cleaned = raw.replace(/,/g, "").trim();
  if (cleaned === "") {
    return null;
  }
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function NumericInput({
  className,
  formatThousands = false,
  hasError = false,
  inputMode,
  onBlur,
  onFocus,
  onValueChange,
  prefix,
  presets,
  step,
  suffix,
  value,
  ...props
}: Readonly<NumericInputProps>) {
  const [draft, setDraft] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const lastSentRef = useRef(value);

  useEffect(() => {
    if (value !== lastSentRef.current) {
      lastSentRef.current = value;
      setDraft(null);
    }
  }, [value]);

  function handleFocus(event: React.FocusEvent<HTMLInputElement>) {
    setIsFocused(true);
    onFocus?.(event);
  }

  function handleBlur(event: React.FocusEvent<HTMLInputElement>) {
    setIsFocused(false);
    if (draft !== null) {
      const parsed = parseNumericInput(draft);
      if (parsed !== null && Number.isFinite(parsed)) {
        setDraft(null);
      }
    }
    onBlur?.(event);
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value;
    setDraft(raw);

    const parsed = parseNumericInput(raw);

    if (parsed === null) {
      lastSentRef.current = 0;
      onValueChange(0);
      return;
    }

    if (Number.isFinite(parsed)) {
      lastSentRef.current = parsed;
      onValueChange(parsed);
    }
  }

  function handlePresetClick(presetValue: number) {
    lastSentRef.current = presetValue;
    setDraft(null);
    onValueChange(presetValue);
  }

  const displayValue =
    draft !== null
      ? draft
      : formatThousands && !isFocused
        ? formatWithCommas(value)
        : String(value);

  const resolvedInputMode =
    inputMode ?? (step === "1" || step === 1 ? "numeric" : "decimal");

  return (
    <div className="mt-1.5">
      <div
        className={cn(
          "flex w-full items-center overflow-hidden rounded-2xl border bg-card transition-colors",
          hasError
            ? "border-destructive ring-1 ring-destructive/30"
            : "border-input hover:border-primary/40",
          "focus-within:border-primary focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
          className,
        )}
      >
        {prefix ? (
          <span
            aria-hidden="true"
            className="select-none pl-3.5 pr-1 text-sm font-semibold text-muted-foreground"
          >
            {prefix}
          </span>
        ) : null}
        <input
          {...props}
          type="text"
          inputMode={resolvedInputMode}
          aria-invalid={hasError || undefined}
          value={displayValue}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          className={cn(
            "w-full min-w-0 bg-transparent py-2.5 text-base font-medium tabular-nums text-foreground placeholder:text-muted-foreground/70 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            prefix ? "pl-1" : "pl-3.5",
            suffix ? "pr-1" : "pr-3.5",
          )}
        />
        {suffix ? (
          <span
            aria-hidden="true"
            className="select-none pl-1 pr-3.5 text-sm font-medium text-muted-foreground"
          >
            {suffix}
          </span>
        ) : null}
      </div>

      {presets && presets.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {presets.map((preset) => {
            const isSelected = value === preset.value;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => handlePresetClick(preset.value)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  isSelected
                    ? "border-primary/40 bg-accent text-accent-foreground"
                    : "border-border bg-surface-subtle text-muted-foreground hover:border-primary/30 hover:bg-accent/60 hover:text-foreground",
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function OptionalNumericInput({
  className,
  formatThousands = false,
  hasError = false,
  inputMode,
  onBlur,
  onFocus,
  onValueChange,
  prefix,
  presets,
  step,
  suffix,
  value,
  ...props
}: Readonly<OptionalNumericInputProps>) {
  const [draft, setDraft] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const lastSentRef = useRef<number | undefined>(value);

  useEffect(() => {
    if (value !== lastSentRef.current) {
      lastSentRef.current = value;
      setDraft(null);
    }
  }, [value]);

  function handleFocus(event: React.FocusEvent<HTMLInputElement>) {
    setIsFocused(true);
    onFocus?.(event);
  }

  function handleBlur(event: React.FocusEvent<HTMLInputElement>) {
    setIsFocused(false);
    if (draft !== null) {
      const parsed = parseNumericInput(draft);
      if (parsed === null || Number.isFinite(parsed)) {
        setDraft(null);
      }
    }
    onBlur?.(event);
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value;
    setDraft(raw);

    const parsed = parseNumericInput(raw);

    if (parsed === null) {
      lastSentRef.current = undefined;
      onValueChange(undefined);
      return;
    }

    if (Number.isFinite(parsed)) {
      lastSentRef.current = parsed;
      onValueChange(parsed);
    }
  }

  function handlePresetClick(presetValue: number) {
    lastSentRef.current = presetValue;
    setDraft(null);
    onValueChange(presetValue);
  }

  const displayValue =
    draft !== null
      ? draft
      : value === undefined
        ? ""
        : formatThousands && !isFocused
          ? formatWithCommas(value)
          : String(value);

  const resolvedInputMode =
    inputMode ?? (step === "1" || step === 1 ? "numeric" : "decimal");

  return (
    <div className="mt-1.5">
      <div
        className={cn(
          "flex w-full items-center overflow-hidden rounded-2xl border bg-card transition-colors",
          hasError
            ? "border-destructive ring-1 ring-destructive/30"
            : "border-input hover:border-primary/40",
          "focus-within:border-primary focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
          className,
        )}
      >
        {prefix ? (
          <span
            aria-hidden="true"
            className="select-none pl-3.5 pr-1 text-sm font-semibold text-muted-foreground"
          >
            {prefix}
          </span>
        ) : null}
        <input
          {...props}
          type="text"
          inputMode={resolvedInputMode}
          aria-invalid={hasError || undefined}
          value={displayValue}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          className={cn(
            "w-full min-w-0 bg-transparent py-2.5 text-base font-medium tabular-nums text-foreground placeholder:text-muted-foreground/70 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            prefix ? "pl-1" : "pl-3.5",
            suffix ? "pr-1" : "pr-3.5",
          )}
        />
        {suffix ? (
          <span
            aria-hidden="true"
            className="select-none pl-1 pr-3.5 text-sm font-medium text-muted-foreground"
          >
            {suffix}
          </span>
        ) : null}
      </div>

      {presets && presets.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {presets.map((preset) => {
            const isSelected = value === preset.value;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => handlePresetClick(preset.value)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  isSelected
                    ? "border-primary/40 bg-accent text-accent-foreground"
                    : "border-border bg-surface-subtle text-muted-foreground hover:border-primary/30 hover:bg-accent/60 hover:text-foreground",
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
