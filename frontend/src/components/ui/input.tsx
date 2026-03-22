import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-2xl border border-slate-600 bg-slate-900 px-4 text-base text-mm-text-primary outline-none transition placeholder:text-mm-text-secondary focus:border-mm-primary focus-visible:ring-2 focus-visible:ring-mm-primary",
        className,
      )}
      {...props}
    />
  );
});
