import { Briefcase, Factory, Laptop, School } from "lucide-react";
import type { TrackId } from "./data/tracks";

/** One icon per academy track, used on track cards. */
export function TrackIcon({ id, className = "w-6 h-6" }: { id: TrackId; className?: string }) {
  const Icon = { industries: Factory, corporate: Briefcase, institutes: School, internships: Laptop }[id];
  return <Icon className={className} aria-hidden="true" />;
}
