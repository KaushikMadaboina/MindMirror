import { cva, type VariantProps } from "class-variance-authority";
import { type ButtonHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-2xl text-base font-semibold transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mm-primary focus-visible:ring-offset-2 focus-visible:ring-offset-mm-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-mm-primary text-white shadow-soft hover:brightness-110 hover:shadow-[0_0_26px_rgba(99,102,241,0.35)]",
        ghost: "bg-transparent text-mm-text-primary hover:bg-slate-800 hover:shadow-[0_0_20px_rgba(99,102,241,0.18)]",
        soft: "bg-slate-800 text-mm-text-primary hover:bg-slate-700 hover:shadow-[0_0_20px_rgba(99,102,241,0.18)]",
      },
      size: {
        md: "h-11 px-5",
        sm: "h-9 px-4 text-sm",
        lg: "h-12 px-6",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
