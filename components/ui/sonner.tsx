"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="system"
      position="bottom-center"
      closeButton
      richColors
      expand={false}
      visibleToasts={4}
      toastOptions={{
        classNames: {
          toast:
            "group toast w-[calc(100vw-2rem)] max-w-sm sm:max-w-md border bg-background text-foreground shadow-lg",
          title: "text-sm font-medium",
          description: "text-sm text-muted-foreground",
          actionButton:
            "bg-primary text-primary-foreground text-sm font-medium",
          cancelButton: "bg-muted text-muted-foreground text-sm font-medium",
          closeButton:
            "bg-background border-border text-foreground hover:bg-muted",
        },
      }}
      {...props}
    />
  );
}
