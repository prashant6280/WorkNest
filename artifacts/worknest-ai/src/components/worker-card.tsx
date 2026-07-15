import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, Clock, ShieldCheck } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Link } from 'wouter';
import type { WorkerSummary } from '@workspace/api-client-react';

interface WorkerCardProps {
  worker: WorkerSummary;
  featured?: boolean;
}

export function WorkerCard({ worker, featured = false }: WorkerCardProps) {
  return (
    <Card className={`overflow-hidden transition-all duration-300 hover:shadow-lg ${featured ? 'border-primary/20 bg-primary/5' : ''}`}>
      <CardContent className="p-0">
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border-2 border-background shadow-sm">
                <AvatarImage src={worker.avatar || undefined} alt={worker.name} />
                <AvatarFallback className="bg-primary/10 text-primary text-xl">
                  {worker.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-lg">{worker.name}</h3>
                  {worker.isVerified && (
                    <ShieldCheck className="h-4 w-4 text-primary" />
                  )}
                </div>
                <div className="text-sm text-muted-foreground font-medium">
                  {worker.categoryName}
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-500 px-2 py-0.5 rounded-md text-sm font-semibold">
                <Star className="h-3.5 w-3.5 fill-current" />
                <span>{worker.rating.toFixed(1)}</span>
                <span className="text-amber-600/60 dark:text-amber-500/60 font-normal ml-0.5">({worker.reviewCount})</span>
              </div>
              {worker.isAvailable ? (
                <Badge variant="outline" className="bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-50">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
                  Available
                </Badge>
              ) : (
                <Badge variant="outline" className="bg-muted text-muted-foreground hover:bg-muted">
                  Busy
                </Badge>
              )}
            </div>
          </div>

          {worker.bio && (
            <p className="mt-4 text-sm text-muted-foreground line-clamp-2">
              {worker.bio}
            </p>
          )}

          <div className="mt-6 flex items-center gap-4 text-sm text-muted-foreground border-t border-border pt-4">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 shrink-0" />
              <span className="truncate">{worker.area ? `${worker.area}, ` : ''}{worker.city}</span>
            </div>
            {worker.experience && (
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 shrink-0" />
                <span>{worker.experience} yrs exp</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-end p-4 bg-muted/50 border-t border-border">
          <Link href={`/workers/${worker.id}`}>
            <Button size="sm" className="rounded-full shadow-sm hover-elevate">
              View Profile
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
