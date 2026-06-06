import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export interface AtomButtonProps extends ButtonProps {
  fullWidth?: boolean;
}

export function AtomButton({
  fullWidth = false,
  className,
  ...props
}: AtomButtonProps) {
  return (
    <Button
      className={cn(fullWidth && "w-full", className)}
      {...props}
    />
  );
}
