import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";

export interface KpiCardProps {
  title: string;
  value: string;
  subValue?: string;
  trend?: "up" | "down" | "flat";
  icon?: LucideIcon;
  accent?: "default" | "warning" | "danger" | "success";
  href?: string;
}

const accentMap = {
  default: "text-slate-900",
  warning: "text-orange-600",
  danger: "text-red-600",
  success: "text-green-600",
};

export function KpiCard({
  title,
  value,
  subValue,
  icon: Icon,
  accent = "default",
  href,
}: KpiCardProps) {
  const inner = (
    <Card className={cn(href && "transition-all hover:border-sky-300 hover:shadow-sm cursor-pointer h-full")}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="flex items-center gap-1.5">
          {title}
          {href && <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-sky-500" />}
        </CardTitle>
        {Icon ? <Icon className="h-4 w-4 text-slate-400" /> : null}
      </CardHeader>
      <CardContent>
        <div className={cn("text-2xl font-semibold tracking-tight", accentMap[accent])}>
          {value}
        </div>
        {subValue ? (
          <p className="mt-1 text-xs text-slate-500">{subValue}</p>
        ) : null}
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block group" title={`View ${title}`}>
        {inner}
      </Link>
    );
  }
  return inner;
}
