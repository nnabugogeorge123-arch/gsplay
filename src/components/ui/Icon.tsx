import {
  Award,
  BadgeCheck,
  Code2,
  FileText,
  Globe,
  Handshake,
  Layers,
  LayoutGrid,
  Rocket,
  Smartphone,
  Terminal,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  all: LayoutGrid,
  services: Handshake,
  web: Globe,
  app: Smartphone,
  layers: Layers,
  award: Award,
  certificate: BadgeCheck,
  code: Code2,
  rocket: Rocket,
  terminal: Terminal,
  document: FileText,
};

export function Icon({
  name,
  size = 20,
  strokeWidth = 1.75,
  className,
}: {
  name: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const Glyph = ICONS[name] ?? LayoutGrid;
  return <Glyph size={size} strokeWidth={strokeWidth} className={className} aria-hidden />;
}
