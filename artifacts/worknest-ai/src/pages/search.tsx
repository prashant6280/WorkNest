import { useState } from 'react';
import { DefaultLayout } from '@/components/layout/default-layout';
import { useListWorkers, useListCategories } from '@workspace/api-client-react';
import { WorkerCard } from '@/components/worker-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Filter, X, Star } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useDebounce } from '@/hooks/use-debounce';

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 500);
  
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [minRating, setMinRating] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(500);
  
  // Extract category from URL if present
  // ... omitting URL parsing for brevity, we can just use the state directly for now
  
  const { data: categories } = useListCategories();
  
  const { data: workersData, isLoading: loadingWorkers } = useListWorkers({
    search: debouncedSearch || undefined,
    categoryId: categoryId,
    minRating: minRating > 0 ? minRating : undefined,
    maxPrice: maxPrice < 500 ? maxPrice : undefined,
    limit: 20
  }, {
    query: {
      keepPreviousData: true
    }
  });

  const clearFilters = () => {
    setCategoryId(null);
    setMinRating(0);
    setMaxPrice(500);
    setSearchQuery('');
  };

  const hasActiveFilters = categoryId !== null || minRating > 0 || maxPrice < 500 || searchQuery !== '';

  const FilterContent = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-sm font-semibold mb-3">Categories</h3>
        <div className="flex flex-wrap gap-2">
          <Badge 
            variant={categoryId === null ? "default" : "outline"} 
            className="cursor-pointer"
            onClick={() => setCategoryId(null)}
          >
            All
          </Badge>
          {categories?.map(cat => (
            <Badge 
              key={cat.id} 
              variant={categoryId === cat.id ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setCategoryId(cat.id)}
            >
              {cat.name}
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold">Maximum Hourly Rate</h3>
          <span className="text-sm text-muted-foreground">${maxPrice}</span>
        </div>
        <Slider 
          value={[maxPrice]} 
          max={500} 
          step={10} 
          onValueChange={(val) => setMaxPrice(val[0])}
        />
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-3">Minimum Rating</h3>
        <div className="space-y-2">
          {[4, 3, 2, 0].map(rating => (
            <div 
              key={rating} 
              className={`flex items-center gap-2 cursor-pointer p-2 rounded-md hover:bg-muted/50 transition-colors ${minRating === rating ? 'bg-muted font-medium' : ''}`}
              onClick={() => setMinRating(rating)}
            >
              {rating === 0 ? (
                <span className="text-sm">Any rating</span>
              ) : (
                <>
                  <div className="flex">
                    {Array.from({length: 5}).map((_, i) => (
                      <Star key={i} className={`h-4 w-4 ${i < rating ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground/30'}`} />
                    ))}
                  </div>
                  <span className="text-sm">& Up</span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <DefaultLayout>
      <div className="border-b border-border bg-card">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>
              <Input 
                type="search" 
                placeholder="Search for professionals by name, skill, or keyword..." 
                className="h-12 pl-10 bg-background"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="h-12 px-4 md:hidden">
                    <Filter className="h-5 w-5 mr-2" />
                    Filters
                    {hasActiveFilters && <span className="ml-2 w-2 h-2 rounded-full bg-primary" />}
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:w-[400px]">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="py-6">
                    <FilterContent />
                  </div>
                  {hasActiveFilters && (
                    <div className="absolute bottom-6 left-6 right-6">
                      <Button variant="outline" className="w-full" onClick={clearFilters}>
                        Clear all filters
                      </Button>
                    </div>
                  )}
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 flex gap-8">
        {/* Desktop Sidebar Filters */}
        <div className="hidden md:block w-64 shrink-0">
          <div className="sticky top-24">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">Filters</h2>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-8 text-muted-foreground">
                  <X className="h-3 w-3 mr-1" /> Clear
                </Button>
              )}
            </div>
            <FilterContent />
          </div>
        </div>

        {/* Results */}
        <div className="flex-1">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {loadingWorkers ? (
                <Skeleton className="h-7 w-32" />
              ) : (
                `${workersData?.total || 0} Professional${workersData?.total === 1 ? '' : 's'}`
              )}
            </h2>
          </div>

          {loadingWorkers ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[280px] rounded-2xl bg-card border border-border p-6 flex flex-col gap-4">
                  <div className="flex gap-4">
                    <Skeleton className="h-16 w-16 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-6 w-1/2" />
                      <Skeleton className="h-4 w-1/3" />
                    </div>
                  </div>
                  <Skeleton className="h-16 w-full mt-2" />
                  <div className="mt-auto border-t border-border pt-4 flex justify-between">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-24 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : workersData?.workers && workersData.workers.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {workersData.workers.map(worker => (
                <WorkerCard key={worker.id} worker={worker} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 px-4 bg-card rounded-2xl border border-border border-dashed">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No professionals found</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                We couldn't find anyone matching your current filters. Try adjusting your search criteria or clearing filters.
              </p>
              <Button onClick={clearFilters}>Clear all filters</Button>
            </div>
          )}
        </div>
      </div>
    </DefaultLayout>
  );
}
