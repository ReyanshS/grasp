import type { Database } from "@/lib/database.types";

export type EnglishLevel = Database["public"]["Enums"]["english_level"];

export const ENGLISH_LEVELS: readonly { value: EnglishLevel; description: string }[] = [
  { value: "A2", description: "I can talk about everyday things in short, simple sentences." },
  { value: "B1", description: "I can talk about familiar topics, but I sometimes get stuck." },
  { value: "B2", description: "I can talk about most topics. I want to sound more natural." },
];

export function isEnglishLevel(value: unknown): value is EnglishLevel {
  return ENGLISH_LEVELS.some((level) => level.value === value);
}

// Must match the profiles_username_format check in the database.
export const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;
export const USERNAME_RULE = "Use 3 to 20 letters, numbers or _.";

/** Lowercases and trims, and drops a leading @ if someone types it. */
export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@/, "").toLowerCase();
}

export const DISPLAY_NAME_MAX = 40;

/** Returns an error message, or null when the display name is fine. */
export function displayNameError(raw: string): string | null {
  const name = raw.trim();
  if (name.length === 0) return "Add a name your friends will see.";
  if (name.length > DISPLAY_NAME_MAX) return `Keep it under ${DISPLAY_NAME_MAX} characters.`;
  return null;
}

export const PASSWORD_MIN = 8;

export function isEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}
