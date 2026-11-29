import { lowerRole, type Scene } from "@/lib/roleplay";
import { LevelBadge } from "@/components/ui/LevelBadge";

/** A scene to pick. The inviter always plays role A and speaks first. The whole card is the target. */
export function SceneCard({ scene, onPick }: { scene: Scene; onPick: () => void }) {
  return (
    <button
      type="button"
      onClick={onPick}
      className="flex w-full flex-col items-start gap-xs rounded-md border border-hairline bg-canvas p-base text-left active:bg-surface-soft"
    >
      <span className="text-title-md text-ink">{scene.title}</span>
      <span className="text-body-sm text-muted">
        {scene.kind === "debate" ? (
          <>
            You&apos;re on {scene.roleA} · Friend is on {scene.roleB}
          </>
        ) : (
          <>
            You&apos;re the {lowerRole(scene.roleA)} · Friend is the {lowerRole(scene.roleB)}
          </>
        )}
      </span>
      <span className="text-body-sm text-ink">{scene.goal}</span>
      <span className="mt-xs flex items-center gap-sm">
        <LevelBadge level={scene.level} />
        <span className="text-caption-sm text-muted">{scene.turnsPerRole} turns each</span>
      </span>
    </button>
  );
}
