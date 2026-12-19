import type { BusinessProfile } from "./compliance-catalog";

const STORAGE_KEY = "trader-paperwork-portal:v1";

export interface SavedPortal {
  profile: BusinessProfile;
  completedIds: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProfile(value: unknown): value is BusinessProfile {
  if (!isRecord(value)) return false;
  return (
    typeof value["businessName"] === "string" &&
    typeof value["entityType"] === "string" &&
    typeof value["sector"] === "string" &&
    typeof value["activity"] === "string" &&
    typeof value["workerCount"] === "number" &&
    typeof value["turnover"] === "string" &&
    typeof value["businessStage"] === "string" &&
    typeof value["state"] === "string" &&
    typeof value["district"] === "string" &&
    typeof value["exports"] === "boolean" &&
    typeof value["destinations"] === "string"
  );
}

export function readSavedPortal(): SavedPortal | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !isProfile(parsed["profile"])) return null;
    const completed = parsed["completedIds"];
    return {
      profile: parsed["profile"],
      completedIds: Array.isArray(completed)
        ? completed.filter((id): id is string => typeof id === "string")
        : [],
    };
  } catch {
    return null;
  }
}

export function savePortal(profile: BusinessProfile, completedIds: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, completedIds }));
  } catch {
    // Keep the checklist usable when browser storage is disabled or full.
  }
}