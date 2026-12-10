/**
 * Static client-side application configuration.
 * Values that change per environment belong in `.env.local`, not here.
 */
export const siteConfig = {
  name: "Kauthik",
  description: "Event management and registration platform.",
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1",
} as const;
