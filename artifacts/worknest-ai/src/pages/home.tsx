import { useState, useEffect } from 'react';
import { DefaultLayout } from '@/components/layout/default-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { WorkerCard } from '@/components/worker-card';
import { FaqSection } from '@/components/faq-section';
import { Search, ArrowRight, ShieldCheck, Zap, Star } from 'lucide-react';
import { LucideIcon } from '@/components/ui/lucide-icon';
import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { useListCategories, useListFeaturedWorkers } from '@workspace/api-client-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const { data: categories, isLoading: loadingCategories } = useListCategories();
  const { data: featuredWorkers, isLoading: loadingWorkers } = useListFeaturedWorkers();
  
  // Create hero section background with generate_image
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    } else {
      setLocation('/search');
    }
  };

  const visibleCategories = categories?.slice(0, 8) || [];

  return (
    <DefaultLayout>
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-40 overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
        <div className="absolute top-1/4 right-0 w-[800px] h-[600px] bg-primary/5 rounded-full blur-3xl -z-10 transform translate-x-1/3"></div>
        
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 border border-primary/20">
                <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
                The new standard for local services
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-foreground mb-6 leading-[1.1]">
                Expert help for your home, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">on demand.</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-xl">
                Book verified professionals for cleaning, repairs, and home projects. Upfront pricing, background-checked experts, and a satisfaction guarantee.
              </p>
              
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-xl relative z-10">
                <div className="relative flex-1 group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  </div>
                  <Input 
                    type="text" 
                    placeholder="What do you need help with?" 
                    className="h-14 pl-12 pr-4 text-base rounded-2xl border-border bg-background/80 backdrop-blur-sm shadow-sm focus-visible:ring-primary"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button type="submit" size="lg" className="h-14 px-8 rounded-2xl text-base shadow-md hover-elevate">
                  Find pros
                </Button>
              </form>
              
              <div className="mt-10 flex items-center gap-6 text-sm font-medium text-muted-foreground">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-500" />
                  <span>Verified Pros</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
                  <span>4.8/5 Avg Rating</span>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative lg:h-[600px] hidden lg:block"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-[3rem] transform rotate-3"></div>
              <div className="absolute inset-0 bg-card border border-border shadow-2xl rounded-[3rem] overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=2070&auto=format&fit=crop" 
                  alt="Professional at work" 
                  className="w-full h-full object-cover"
                />
                {/* Floating UI Elements */}
                <div className="absolute top-8 left-8 bg-background/95 backdrop-blur rounded-2xl p-4 shadow-xl border border-border flex items-center gap-4 animate-in slide-in-from-left-8 fade-in duration-700 delay-500">
                  <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Background Checked</p>
                    <p className="text-xs text-muted-foreground">100% verified experts</p>
                  </div>
                </div>
                
                <div className="absolute bottom-8 right-8 bg-background/95 backdrop-blur rounded-2xl p-4 shadow-xl border border-border animate-in slide-in-from-bottom-8 fade-in duration-700 delay-700">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map(i => (
                        <Star key={i} className="h-4 w-4 text-amber-500 fill-amber-500" />
                      ))}
                    </div>
                    <span className="text-sm font-bold">5.0</span>
                  </div>
                  <p className="text-sm font-medium text-foreground">"Best plumber in the city!"</p>
                  <p className="text-xs text-muted-foreground mt-1">— Sarah J.</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">What do you need help with?</h2>
              <p className="text-muted-foreground">Choose from our most popular service categories.</p>
            </div>
            <Link href="/search">
              <Button variant="outline" className="group rounded-full">
                View all services
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {loadingCategories ? (
              Array(8).fill(0).map((_, i) => (
                <div key={i} className="h-40 rounded-2xl bg-card border border-border p-6 flex flex-col justify-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <Skeleton className="h-5 w-24" />
                </div>
              ))
            ) : (
              visibleCategories.map((category) => (
                <Link key={category.id} href={`/search?category=${category.id}`}>
                  <div className="group relative h-full bg-card border border-border/50 hover:border-primary/30 rounded-2xl p-6 transition-all duration-300 hover:shadow-md hover:-translate-y-1 cursor-pointer overflow-hidden text-center flex flex-col items-center justify-center gap-3">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative z-10 group-hover:scale-110 transition-transform duration-300 text-primary">
                      <LucideIcon name={category.icon} className="h-10 w-10" />
                    </div>
                    <h3 className="font-semibold text-foreground relative z-10">{category.name}</h3>
                    <p className="text-xs text-muted-foreground relative z-10">{category.workerCount || 0} Pros</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-24 bg-background">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4">How WorkNest Works</h2>
            <p className="text-lg text-muted-foreground">Booking a home service has never been easier. From search to secure payment, we've got you covered.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-border -z-10"></div>
            
            {[
              {
                step: '01',
                title: 'Describe Your Job',
                desc: 'Tell us what you need done, when, and where. Our AI matches you with the right pros.',
                icon: <Search className="h-6 w-6" />
              },
              {
                step: '02',
                title: 'Choose a Pro',
                desc: 'Compare upfront prices, reviews, and past work. Pick the expert that fits your needs.',
                icon: <Zap className="h-6 w-6" />
              },
              {
                step: '03',
                title: 'Get it Done',
                desc: 'The pro arrives and completes the job. Pay securely through the app only when satisfied.',
                icon: <ShieldCheck className="h-6 w-6" />
              }
            ].map((item, i) => (
              <div key={i} className="relative flex flex-col items-center text-center">
                <div className="h-24 w-24 rounded-full bg-background border-4 border-card shadow-sm flex items-center justify-center mb-6 relative">
                  <div className="absolute inset-2 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    {item.icon}
                  </div>
                  <div className="absolute -top-2 -right-2 h-8 w-8 rounded-full bg-foreground text-background text-xs font-bold flex items-center justify-center shadow-md">
                    {item.step}
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Workers */}
      <section className="py-24 bg-card border-y border-border">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-foreground mb-4">Top-Rated Professionals</h2>
              <p className="text-lg text-muted-foreground">Meet the experts with the highest ratings and most completed jobs in your area.</p>
            </div>
            <Link href="/search">
              <Button className="rounded-full shadow-sm">
                Find more pros
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loadingWorkers ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-64 rounded-2xl bg-muted/50 animate-pulse border border-border"></div>
              ))
            ) : (
              featuredWorkers?.slice(0, 3).map(worker => (
                <WorkerCard key={worker.id} worker={worker} featured={true} />
              ))
            )}
          </div>
        </div>
      </section>

      <FaqSection />

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/95 text-primary-foreground -z-10"></div>
        <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] pointer-events-none -z-10"></div>
        
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight text-white">Ready to tackle your to-do list?</h2>
          <p className="text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto leading-relaxed">
            Join thousands of satisfied customers who have found reliable local professionals on WorkNest.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/search">
              <Button size="lg" variant="secondary" className="h-14 px-8 text-lg rounded-2xl w-full sm:w-auto text-primary">
                Find a Pro
              </Button>
            </Link>
            <Link href="/register?role=worker">
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-2xl w-full sm:w-auto border-primary-foreground/20 text-white hover:bg-white/10">
                Become a Pro
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </DefaultLayout>
  );
}
