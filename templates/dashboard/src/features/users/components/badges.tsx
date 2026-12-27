import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { UserRole, UserStatus } from "../types";

const statusTone: Record<UserStatus, BadgeTone> = {
  active: "success",
  invited: "warning",
  suspended: "danger",
};

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function StatusBadge({ status }: { status: UserStatus }) {
  return (
    <Badge tone={statusTone[status]} dot>
      {label(status)}
    </Badge>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  return <Badge tone={role === "admin" ? "brand" : "neutral"}>{label(role)}</Badge>;
}
