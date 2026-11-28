"use client";

import { useEffect, useState } from "react";
import { getQueuedBlob } from "@/lib/upload-queue";

/** Object URL for a recording still waiting in the upload queue, or null. Revoked on unmount. */
export function useLocalBlobUrl(id: string | null): string | null {
  const [url, setUrl] = useState<{ id: string; url: string } | null>(null);

  useEffect(() => {
    if (!id) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    void getQueuedBlob(id).then((blob) => {
      if (cancelled || !blob) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl({ id, url: objectUrl });
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  return url && url.id === id ? url.url : null;
}
