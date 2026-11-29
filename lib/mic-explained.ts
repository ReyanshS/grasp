/**
 * Whether the mic explainer was shown and accepted on this phone. iOS Safari often reports
 * permission "prompt" again after an earlier Allow, so the app remembers it itself.
 */
const EXPLAINED_KEY = "grasp:mic-explained";

export const noSubscribe = () => () => {};

export function readExplained(): boolean {
  try {
    return localStorage.getItem(EXPLAINED_KEY) === "1";
  } catch {
    return false;
  }
}

export function rememberExplained() {
  try {
    localStorage.setItem(EXPLAINED_KEY, "1");
  } catch {
    // Not critical: the explainer just shows again next time.
  }
}
