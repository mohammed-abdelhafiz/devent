import { LucideIcon } from "lucide-react";

interface EventDetailItemProps {
  icon: LucideIcon;
  label: string;
  value?: string;
}

export const EventDetailItem = ({
  icon: Icon,
  label,
  value,
}: EventDetailItemProps) => {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 text-sm sm:text-base">
      <Icon size={16} className="mt-1 text-muted-foreground shrink-0" />
      <p className="leading-relaxed text-zinc-400">
        <span className="text-white font-medium">{label}: </span>
        <span>{value}</span>
      </p>
    </div>
  );
};