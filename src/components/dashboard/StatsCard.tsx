import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: number | string;
  description?: string;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  className?: string;
  iconColor?: string;
}

export function StatsCard({ title, value, description, icon: Icon, trend, className, iconColor }: StatsCardProps) {
  return (
    <Card className={cn("", className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className={cn("rounded-lg p-2", iconColor ?? "bg-primary/10")}>
            <Icon className={cn("h-4 w-4", iconColor ? "text-white" : "text-primary")} />
          </div>
        </div>
        <div className="mt-3">
          <p className="text-3xl font-bold">{value}</p>
          {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
          {trend && (
            <p className={cn("text-xs mt-2", trend.value >= 0 ? "text-green-600" : "text-red-600")}>
              {trend.value >= 0 ? "+" : ""}{trend.value}% {trend.label}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
