import { toast } from "sonner";

export interface NotifyOptions {
  description?: string;
  duration?: number;
}

export function notifySuccess(message: string, options?: NotifyOptions): void {
  toast.success(message, {
    description: options?.description,
    duration: options?.duration ?? 4000,
  });
}

export function notifyError(message: string, options?: NotifyOptions): void {
  toast.error(message, {
    description: options?.description,
    duration: options?.duration ?? 6000,
  });
}

export function notifyInfo(message: string, options?: NotifyOptions): void {
  toast.info(message, {
    description: options?.description,
    duration: options?.duration ?? 4000,
  });
}

export function notifyPromise<T>(
  promise: Promise<T>,
  messages: {
    loading: string;
    success: string;
    error: string;
  },
): void {
  toast.promise(promise, messages);
}
