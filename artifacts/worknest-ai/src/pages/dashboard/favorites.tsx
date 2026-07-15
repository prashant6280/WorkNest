import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useListFavorites } from '@workspace/api-client-react';
import { WorkerCard } from '@/components/worker-card';
import { Heart, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { Skeleton } from '@/components/ui/skeleton';

export default function FavoritesPage() {
  const { data: favorites, isLoading } = useListFavorites();

  return (
    <DashboardLayout requiredRole="customer">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Saved Favorites</h1>
        <p className="text-muted-foreground">Professionals you've saved for quick access later.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 rounded-2xl bg-muted/50 animate-pulse border border-border p-6 flex flex-col gap-4">
              <div className="flex gap-4">
                <Skeleton className="h-16 w-16 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-6 w-1/2" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : favorites && favorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map(worker => (
            <WorkerCard key={worker.id} worker={worker} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-card rounded-2xl border border-border border-dashed max-w-2xl mx-auto">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500 mb-6">
            <Heart className="h-8 w-8" />
          </div>
          <h3 className="text-2xl font-bold mb-3">No favorites yet</h3>
          <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
            When you find a professional you like, tap the heart icon on their profile to save them here.
          </p>
          <Link href="/search">
            <Button size="lg" className="rounded-full">
              <Search className="mr-2 h-4 w-4" /> Browse Professionals
            </Button>
          </Link>
        </div>
      )}
    </DashboardLayout>
  );
}
