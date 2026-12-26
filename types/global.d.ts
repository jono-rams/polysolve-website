export {};

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (
      command: "config" | "event" | "set" | "js",
      targetOrEventName: string | Date,
      params?: Record<string, unknown>
    ) => void;
  }
}
