import {
  Gamepad2,
  Handshake,
  HeartPulse,
  Plane,
  Scale,
  School,
  ShoppingBag,
  Siren,
  Theater,
  Utensils,
  type LucideIcon,
} from "lucide-react";

// topics.icon holds a lucide name. Only these are bundled; anything else falls back to Theater.
const ICONS: Record<string, LucideIcon> = {
  Utensils,
  School,
  ShoppingBag,
  Plane,
  Handshake,
  HeartPulse,
  Gamepad2,
  Siren,
  Scale,
};

export function topicIcon(name: string): LucideIcon {
  return ICONS[name] ?? Theater;
}
