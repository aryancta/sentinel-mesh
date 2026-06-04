export const SETTINGS_KEY = "sentinel_mesh_api_keys";

export type StoredSettings = {
  foundationSecEndpoint?: string;
  foundationSecToken?: string;
};

export function loadSettings(): StoredSettings {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoredSettings;
  } catch {
    return {};
  }
}

export function saveSettings(s: StoredSettings) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

export function clearSettings() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SETTINGS_KEY);
}

export function hasLiveModel(s: StoredSettings) {
  return Boolean(s.foundationSecEndpoint && s.foundationSecToken);
}

// Headers the client attaches to /api/triage so the user's own hosted-model
// credentials travel per-request and never touch our server storage.
export function triageHeaders(s: StoredSettings): Record<string, string> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (s.foundationSecEndpoint) {
    headers["x-foundation-sec-endpoint"] = s.foundationSecEndpoint;
  }
  if (s.foundationSecToken) {
    headers["x-foundation-sec-token"] = s.foundationSecToken;
  }
  return headers;
}
