export const CHARACTER_LIMIT = 25000;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 200;

export function getBaseUrl(): string {
  const baseUrl = process.env.YAPI_BASE_URL?.trim();
  if (!baseUrl) {
    throw new Error(
      "YAPI_BASE_URL is required. Example: https://yapi.example.com"
    );
  }
  return baseUrl.replace(/\/+$/, "");
}

export function getDefaultToken(): string | undefined {
  const token = process.env.YAPI_TOKEN?.trim();
  return token || undefined;
}
