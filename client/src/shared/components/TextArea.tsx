import React from "react";
import { cn } from "@/lib/utils";

// TextArea component with label and error handling
export interface TextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const textAreaId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="form-field">
        {label && (
          <label htmlFor={textAreaId} className="form-label">
            {label}
          </label>
        )}
        <textarea
          id={textAreaId}
          ref={ref}
          className={cn(
            "flex min-h-[100px] w-full rounded-lg border bg-background px-3 py-2 text-sm",
            "transition-colors duration-200 resize-none",
            "placeholder:text-muted-foreground",
            "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error
              ? "border-destructive focus:ring-destructive"
              : "border-input hover:border-muted-foreground/50",
            className
          )}
          {...props}
        />
        {error && <p className="form-error">{error}</p>}
        {helperText && !error && (
          <p className="text-sm text-muted-foreground mt-1">{helperText}</p>
        )}
      </div>
    );
  }
);

TextArea.displayName = "TextArea";
