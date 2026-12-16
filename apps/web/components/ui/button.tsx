import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import type { ComponentProps } from "react";
const styles = cva(
  "inline-flex items-center gap-3 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground hover:opacity-85 disabled:opacity-60 focus-visible:outline-offset-4",
);
export function Button({ className, ...props }: ComponentProps<"button">) {
  return <button className={cn(styles(), className)} {...props} />;
}
