import { sanitizeTextInput } from "../utils/security";
import { CreatorCopy } from "./creatorTranslations";

export interface CreatorAppCard {
  id: string;
  title: string;
  description: string;
  url: string;
  isCustomized?: boolean;
}

export const CREATOR_INFO = {
  name: "Salman Arshad Jatt",
  whatsappUrl: "https://wa.me/923214383976",
} as const;

export function getDefaultCreatorApps(copy: CreatorCopy): CreatorAppCard[] {
  return [
    {
      id: "app-portal",
      title: copy.cardPortalTitle,
      description: copy.cardPortalDesc,
      url: "",
      isCustomized: false,
    },
    {
      id: "app-cinegen",
      title: copy.cardCinegenTitle,
      description: copy.cardCinegenDesc,
      url: "",
      isCustomized: false,
    },
    {
      id: "app-more",
      title: copy.cardMoreTitle,
      description: copy.cardMoreDesc,
      url: "",
      isCustomized: false,
    },
  ];
}

const CREATOR_APPS_STORAGE_KEY = "fec_creator_apps_v1";

export function sanitizeCreatorExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

function getSafeStorage(): Storage | null {
  try {
    if (
      typeof window !== "undefined" &&
      typeof window.localStorage !== "undefined" &&
      window.localStorage !== null
    ) {
      return window.localStorage;
    }
  } catch {
    // ignore restricted storage access
  }
  return null;
}

export function loadCreatorApps(copy: CreatorCopy): CreatorAppCard[] {
  const defaults = getDefaultCreatorApps(copy);
  const defaultsById = new Map(defaults.map((d) => [d.id, d]));

  try {
    const storage = getSafeStorage();
    const raw = storage?.getItem(CREATOR_APPS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return defaults;
    }
    const clean = parsed
      .filter(
        (item): item is CreatorAppCard =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as CreatorAppCard).id === "string" &&
          typeof (item as CreatorAppCard).title === "string"
      )
      .slice(0, 10)
      .map((item) => {
        const defaultMatch = defaultsById.get(item.id);
        const hasUrl = Boolean(item.url && item.url.trim());
        const useLocalizedDefault =
          defaultMatch && item.isCustomized !== true && !hasUrl;

        if (useLocalizedDefault && defaultMatch) {
          return defaultMatch;
        }

        return {
          id: sanitizeTextInput(item.id, 60) || `app-${Date.now()}`,
          title: sanitizeTextInput(item.title, 120) || "Website / App",
          description: sanitizeTextInput(item.description || "", 260),
          url: item.url ? sanitizeCreatorExternalUrl(item.url) : "",
          isCustomized: Boolean(item.isCustomized || hasUrl),
        };
      });
    return clean.length > 0 ? clean : defaults;
  } catch {
    return defaults;
  }
}

export function saveCreatorApps(cards: CreatorAppCard[]): void {
  try {
    const storage = getSafeStorage();
    storage?.setItem(
      CREATOR_APPS_STORAGE_KEY,
      JSON.stringify(cards.slice(0, 10))
    );
  } catch {
    // ignore storage quota errors
  }
}

export function clearCreatorAppsStorage(): void {
  try {
    const storage = getSafeStorage();
    storage?.removeItem(CREATOR_APPS_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
