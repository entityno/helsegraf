import {
  Brain,
  Building2,
  ExternalLink,
  Footprints,
  FolderOpen,
  ListOrdered,
  Milestone,
  Stethoscope,
  User,
  UserCog,
} from "lucide-react";
import { NodeType } from "@/lib/types";

const iconMap: Record<NodeType, React.ElementType> = {
  kategori: FolderOpen,
  entitet: Brain,
  kroppsdel: Footprints,
  rolle: UserCog,
  person: User,
  institusjon: Building2,
  prosedyre: ListOrdered,
  steg: Milestone,
  stadium: Stethoscope,
  ekstern_ressurs: ExternalLink,
};

const colorMap: Record<NodeType, string> = {
  kategori: "text-blue-500",
  entitet: "text-emerald-500",
  kroppsdel: "text-amber-500",
  rolle: "text-violet-500",
  person: "text-pink-500",
  institusjon: "text-orange-500",
  prosedyre: "text-red-500",
  steg: "text-red-400",
  stadium: "text-yellow-500",
  ekstern_ressurs: "text-cyan-500",
};

export function NodeIcon({
  type,
  className = "h-4 w-4",
}: {
  type: NodeType;
  className?: string;
}) {
  const Icon = iconMap[type];
  return <Icon className={`${className} ${colorMap[type]}`} />;
}
