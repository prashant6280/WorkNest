import { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export function StatCard({ title, value, icon, description, trend, className }: StatCardProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between space-y-0 pb-2">
          <p className="text-sm font-medium tracking-tight text-muted-foreground">
            {title}
          </p>
          <div className="h-10 w-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
            {icon}
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-1">
          <span className="text-3xl font-bold tracking-tight text-foreground">{value}</span>
          {(description || trend) && (
            <p className="text-xs text-muted-foreground flex items-center gap-2">
              {trend && (
                <span className={cn("font-medium flex items-center", trend.isPositive ? "text-emerald-600" : "text-destructive")}>
                  {trend.isPositive ? '+' : ''}{trend.value}%
                </span>
              )}
              {description && <span>{description}</span>}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
