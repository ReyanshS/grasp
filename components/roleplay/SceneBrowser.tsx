"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Theater } from "lucide-react";
import type { Scene, Topic } from "@/lib/roleplay";
import { EmptyState } from "@/components/EmptyState";
import { InviteSheet } from "@/components/roleplay/InviteSheet";
import { SceneCard } from "@/components/roleplay/SceneCard";
import { TopicChips } from "@/components/roleplay/TopicChips";

type SceneBrowserProps = {
  topics: readonly Topic[];
  scenes: readonly Scene[];
  initialTopicId: number;
};

/** Topic chips, then that topic's scenes. Tapping a scene opens the invite sheet. */
export function SceneBrowser({ topics, scenes, initialTopicId }: SceneBrowserProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [topicId, setTopicId] = useState(initialTopicId);
  const [picked, setPicked] = useState<Scene | null>(null);

  const shown = scenes.filter((scene) => scene.topicId === topicId);
  const topicName = topics.find((t) => t.id === topicId)?.name ?? "";

  return (
    <>
      <TopicChips
        topics={topics}
        value={topicId}
        onChange={(id) => {
          setTopicId(id);
          // Keep the topic in the URL so Back returns to it.
          router.replace(`${pathname}?topic=${id}`, { scroll: false });
        }}
      />
      <section aria-label={`${topicName} scenes`} className="mt-lg px-base">
        {shown.length === 0 ? (
          <EmptyState icon={Theater} title="No scenes here yet" body="Pick another topic to see its scenes." />
        ) : (
          <ul className="flex flex-col gap-md">
            {shown.map((scene) => (
              <li key={scene.id}>
                <SceneCard scene={scene} onPick={() => setPicked(scene)} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <InviteSheet scene={picked} onClose={() => setPicked(null)} />
    </>
  );
}
