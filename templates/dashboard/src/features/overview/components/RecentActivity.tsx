import { Avatar } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/spinner";
import { format } from "@/lib/utils";
import type { ActivityItem } from "../types";

export function RecentActivity({
  items,
  isLoading,
}: {
  items?: ActivityItem[];
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader title="Recent activity" description="Latest changes across your workspace" />
      <ul className="mt-3 divide-y divide-border">
        {isLoading
          ? Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="flex items-center gap-3 px-5 py-3">
                <Skeleton className="size-8 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="mt-1.5 h-3 w-16" />
                </div>
              </li>
            ))
          : items?.map((item) => (
              <li key={item.id} className="flex items-start gap-3 px-5 py-3">
                <Avatar name={item.actor} />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="text-pretty">
                    <span className="font-medium">{item.actor}</span>{" "}
                    <span className="text-muted-foreground">{item.action}</span>{" "}
                    <span className="font-medium">{item.target}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    <time dateTime={item.at}>{format.relative(item.at)}</time>
                  </p>
                </div>
              </li>
            ))}
      </ul>
    </Card>
  );
}
