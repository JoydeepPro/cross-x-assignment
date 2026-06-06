export type AsyncStatus = "idle" | "loading" | "saving" | "error";

export interface RequestState {
  status: AsyncStatus;
  error: string | null;
}

export const initialRequestState: RequestState = {
  status: "idle",
  error: null,
};

export function loadingState(): RequestState {
  return { status: "loading", error: null };
}

export function savingState(): RequestState {
  return { status: "saving", error: null };
}

export function successState(): RequestState {
  return { status: "idle", error: null };
}

export function errorState(message: string): RequestState {
  return { status: "error", error: message };
}
