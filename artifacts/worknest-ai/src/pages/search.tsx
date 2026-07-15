import { useState } from 'react';
import { useSearch } from 'wouter';
import { DefaultLayout } from '@/components/layout/default-layout';
import { useListWorkers, useListCategories, useListCities, useListAreas } from '@workspace/api-client-react';
import { WorkerCard } from '@/components/worker-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Filter, X, Star, SlidersHorizontal, MapPin, ChevronDown } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { motion, AnimatePresence } from 'framer-motion';
import { useDebounce } from '@/hooks/use-debounce';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const itemFade = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export default function SearchPage() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);

  const [searchQuery, setSearchQuery] = useState(params.get('q') || '');
  const debouncedSearch = useDebounce(searchQuery, 400);
  const [categoryId, setCategoryId] = useState<number | null>(
    params.get('category') ? Number(params.get('category')) : null
  );
  const [cityId, setCityId] = useState<number | null>(
    params.get('city') ? Number(params.get('city')) : null
  );
  const [areaId, setAreaId] = useState<number | null>(
    params.get('area') ? Number(params.get('area')) : null
  );
  const [minRating, setMinRating] = useState<number>(0);

  const { data: categories } = useListCategories();
  const { data: cities } = useListCities();
  const { data: areas } = useListAreas(
    cityId ? { cityId } : undefined,
    { query: { enabled: !!cityId } }
  );

  const { data: workersData, isLoading } = useListWorkers(
    {
      search: debouncedSearch || undefined,
      categoryId: categoryId ?? undefined,
      cityId: cityId ?? undefined,
      areaId: areaId ?? undefined,
      minRating: minRating > 0 ? minRating : undefined,
      limit: 50,
    },
    { query: { keepPreviousData: true } }
  );

  const clearFilters = () => {
    setCategoryId(null);
    setCityId(null);
    setAreaId(null);
    setMinRating(0);
    setSearchQuery('');
  };

  const handleCityChange = (id: number | null) => {
    setCityId(id);
    setAreaId(null); // reset area when city changes
  };

  const hasFilters = categoryId !== null || cityId !== null || areaId !== null || minRating > 0 || searchQuery !== '';

  const selectedCity = cities?.find((c) => c.id === cityId);
  const selectedArea = areas?.find((a) => a.id === areaId);
  const selectedCategory = categories?.find((c) => c.id === categoryId);

  const FilterContent = () => (
    <div className="space-y-7">

      {/* Location — City */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-primary" /> City
        </h3>
        <div className="relative">
          <select
            value={cityId ?? ''}
            onChange={(e) => handleCityChange(e.target.value ? Number(e.target.value) : null)}
            className="w-full appearance-none rounded-xl border border-border/70 bg-white px-3.5 py-2.5 pr-9 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary cursor-pointer"
          >
            <option value="">All Cities</option>
            {cities?.map((city) => (
              <option key={city.id} value={city.id}>{city.name}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        </div>
      </div>

      {/* Location — Area (only show when city selected) */}
      <AnimatePresence>
        {cityId && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <h3 className="text-sm font-semibold text-foreground mb-3">Area / Locality</h3>
            <div className="relative">
              <select
                value={areaId ?? ''}
                onChange={(e) => setAreaId(e.target.value ? Number(e.target.value) : null)}
                className="w-full appearance-none rounded-xl border border-border/70 bg-white px-3.5 py-2.5 pr-9 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary cursor-pointer"
              >
                <option value="">All Areas</option>
                {areas?.map((area) => (
                  <option key={area.id} value={area.id}>{area.name}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Categories */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Service Category</h3>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategoryId(null)}
            className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-all ${
              categoryId === null
                ? 'bg-primary text-white border-primary shadow-sm'
                : 'bg-white border-border/70 text-muted-foreground hover:border-primary/50 hover:text-foreground'
            }`}
          >
            All
          </button>
          {categories?.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryId(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-all ${
                categoryId === cat.id
                  ? 'bg-primary text-white border-primary shadow-sm'
                  : 'bg-white border-border/70 text-muted-foreground hover:border-primary/50 hover:text-foreground'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Minimum Rating</h3>
        <div className="space-y-1.5">
          {[0, 4, 3, 2].map((rating) => (
            <button
              key={rating}
              onClick={() => setMinRating(rating)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all border ${
                minRating === rating
                  ? 'bg-primary/8 border-primary/30 text-foreground font-medium'
                  : 'border-transparent hover:bg-muted/60 text-muted-foreground'
              }`}
            >
              {rating === 0 ? (
                <span>Any rating</span>
              ) : (
                <>
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${i < rating ? 'text-amber-500 fill-amber-500' : 'text-border'}`}
                      />
                    ))}
                  </div>
                  <span>{rating}.0 & up</span>
                </>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <DefaultLayout>
      {/* Search bar header */}
      <div className="bg-white border-b border-border/60 sticky top-16 z-30">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by name, skill or keyword…"
                className="h-11 pl-10 rounded-xl border-border/70 bg-white"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {/* Mobile filter button */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="h-11 px-4 rounded-xl border-border/70 md:hidden gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Filters</span>
                  {hasFilters && <span className="h-2 w-2 rounded-full bg-primary" />}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:w-[380px] overflow-y-auto">
                <SheetHeader className="mb-6">
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <FilterContent />
                {hasFilters && (
                  <div className="mt-8">
                    <Button variant="outline" className="w-full rounded-xl" onClick={clearFilters}>
                      Clear all filters
                    </Button>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>

          {/* Active filter chips */}
          <AnimatePresence>
            {hasFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 10 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                className="flex flex-wrap gap-2 overflow-hidden"
              >
                {selectedCity && (
                  <Badge
                    variant="secondary"
                    className="rounded-full cursor-pointer gap-1.5 pr-2 hover:bg-primary/10"
                    onClick={() => handleCityChange(null)}
                  >
                    <MapPin className="h-3 w-3" />
                    {selectedCity.name}
                    <X className="h-3 w-3" />
                  </Badge>
                )}
                {selectedArea && (
                  <Badge
                    variant="secondary"
                    className="rounded-full cursor-pointer gap-1.5 pr-2 hover:bg-primary/10"
                    onClick={() => setAreaId(null)}
                  >
                    {selectedArea.name}
                    <X className="h-3 w-3" />
                  </Badge>
                )}
                {selectedCategory && (
                  <Badge
                    variant="secondary"
                    className="rounded-full cursor-pointer gap-1.5 pr-2 hover:bg-primary/10"
                    onClick={() => setCategoryId(null)}
                  >
                    {selectedCategory.name}
                    <X className="h-3 w-3" />
                  </Badge>
                )}
                {minRating > 0 && (
                  <Badge
                    variant="secondary"
                    className="rounded-full cursor-pointer gap-1.5 pr-2 hover:bg-primary/10"
                    onClick={() => setMinRating(0)}
                  >
                    {minRating}★ & up
                    <X className="h-3 w-3" />
                  </Badge>
                )}
                {searchQuery && (
                  <Badge
                    variant="secondary"
                    className="rounded-full cursor-pointer gap-1.5 pr-2 hover:bg-primary/10"
                    onClick={() => setSearchQuery('')}
                  >
                    "{searchQuery}"
                    <X className="h-3 w-3" />
                  </Badge>
                )}
                <button
                  onClick={clearFilters}
                  className="text-xs text-muted-foreground hover:text-primary transition-colors px-1"
                >
                  Clear all
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 flex gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="sticky top-36">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-foreground flex items-center gap-2">
                <Filter className="h-4 w-4" /> Filters
              </h2>
              {hasFilters && (
                <button onClick={clearFilters} className="text-xs text-primary hover:underline">
                  Clear all
                </button>
              )}
            </div>
            <FilterContent />
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          <div className="mb-5 flex items-center justify-between">
            <div className="text-sm font-medium text-muted-foreground">
              {isLoading ? (
                <Skeleton className="h-5 w-40" />
              ) : (
                <span>
                  <span className="text-foreground font-semibold text-base">{workersData?.total ?? 0}</span>
                  {' '}professional{workersData?.total !== 1 ? 's' : ''} found
                  {selectedCity && (
                    <span className="text-primary"> in {selectedArea ? `${selectedArea.name}, ` : ''}{selectedCity.name}</span>
                  )}
                </span>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-52 rounded-2xl bg-white border border-border/50 animate-pulse" />
              ))}
            </div>
          ) : workersData?.workers && workersData.workers.length > 0 ? (
            <motion.div
              key={`${debouncedSearch}-${categoryId}-${cityId}-${areaId}-${minRating}`}
              initial="hidden"
              animate="show"
              variants={stagger}
              className="grid grid-cols-1 lg:grid-cols-2 gap-5"
            >
              {workersData.workers.map((worker, i) => (
                <motion.div key={worker.id} variants={itemFade}>
                  <WorkerCard worker={worker} index={i} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20 px-6 bg-white rounded-2xl border border-dashed border-border"
            >
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-4">
                <Search className="h-7 w-7 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No professionals found</h3>
              <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
                {cityId
                  ? `No workers found in ${selectedArea?.name ?? selectedCity?.name}. Try a different area or category.`
                  : 'Try adjusting your filters or searching with different keywords.'}
              </p>
              <Button onClick={clearFilters} className="rounded-xl">Clear filters</Button>
            </motion.div>
          )}
        </div>
      </div>
    </DefaultLayout>
  );
}
