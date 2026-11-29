/** Whether the one-time "before you share" safety note was shown on this phone. */
const KEY = "grasp:share-note-seen";

export function readShareNoteSeen(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function rememberShareNoteSeen() {
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    // Not critical: the note just shows again next time.
  }
}
