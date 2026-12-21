import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const qButtonVariants = cva(
  "raised inline-flex min-h-12 cursor-pointer select-none items-center justify-center gap-2 rounded-2xl px-5 font-display text-base font-semibold tracking-wide focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "border-primary-deep bg-primary text-primary-foreground hover:bg-primary/90",
        success: "border-success-deep bg-success text-success-foreground hover:bg-success/90",
        danger:
          "border-destructive-deep bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border-edge bg-card text-foreground hover:bg-accent",
        soft: "border-edge bg-secondary text-secondary-foreground hover:bg-accent",
      },
      size: {
        md: "min-h-12",
        lg: "min-h-14 text-lg",
      },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  },
);

export interface QButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof qButtonVariants> {
  asChild?: boolean;
}

export const QButton = React.forwardRef<HTMLButtonElement, QButtonProps>(
  ({ className, variant, size, block, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        {...(asChild ? {} : { type: type ?? "button" })}
        className={cn(qButtonVariants({ variant, size, block }), className)}
        {...props}
      />
    );
  },
);
QButton.displayName = "QButton";
