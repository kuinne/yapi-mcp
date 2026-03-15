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

export function getTokenMap(): Record<string, string> {
  const raw = process.env.YAPI_TOKENS?.trim();
  if (!raw) {
    return {};
  }

  if (raw.startsWith("{")) {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const map: Record<string, string> = {};
      for (const [key, value] of Object.entries(parsed)) {
        if (typeof value === "string" && value.trim()) {
          map[key] = value.trim();
        }
      }
      return map;
    } catch {
      return {};
    }
  }

  const map: Record<string, string> = {};
  for (const pair of raw.split(",")) {
    const trimmed = pair.trim();
    if (!trimmed) {
      continue;
    }
    const [key, value] = trimmed.split("=");
    if (key && value) {
      map[key.trim()] = value.trim();
    }
  }
  return map;
}
