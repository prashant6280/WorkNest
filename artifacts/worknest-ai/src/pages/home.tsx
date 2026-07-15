import { useState } from 'react';
import { DefaultLayout } from '@/components/layout/default-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { WorkerCard } from '@/components/worker-card';
import { FaqSection } from '@/components/faq-section';
import { Search, ArrowRight, ShieldCheck, Star, Zap, Clock, CheckCircle } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { useListCategories, useListFeaturedWorkers } from '@workspace/api-client-react';
import { Skeleton } from '@/components/ui/skeleton';
import { LucideIcon } from '@/components/ui/lucide-icon';

/* ── animation variants ─────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.08, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const itemFade = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.25, 0.46, 0.45, 0.94] } },
};

const stats = [
  { value: '50K+', label: 'Happy Customers' },
  { value: '8K+', label: 'Verified Pros' },
  { value: '29', label: 'Service Types' },
  { value: '4.8★', label: 'Avg Rating' },
];

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const { data: categories, isLoading: loadingCategories } = useListCategories();
  const { data: featuredWorkers, isLoading: loadingWorkers } = useListFeaturedWorkers();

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
      {/* ── HERO ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-white pt-16 pb-24 lg:pt-24 lg:pb-32">
        {/* soft orange blob */}
        <div className="pointer-events-none absolute -top-32 -right-32 h-[600px] w-[600px] rounded-full bg-primary/8 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 -left-24 h-[400px] w-[400px] rounded-full bg-amber-100/60 blur-3xl" />

        <div className="container relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Left copy */}
            <motion.div initial="hidden" animate="show" variants={stagger} className="max-w-xl">

              <motion.div variants={itemFade}>
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1.5 text-sm font-medium text-primary mb-6 border border-primary/20">
                  <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  Book trusted home professionals
                </span>
              </motion.div>

              <motion.h1
                variants={itemFade}
                className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] text-foreground mb-6"
              >
                Home help,{' '}
                <span className="text-primary">on demand.</span>
              </motion.h1>

              <motion.p variants={itemFade} className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-md">
                Find background-checked electricians, cleaners, plumbers and more. Upfront pricing, real reviews, satisfaction guaranteed.
              </motion.p>

              <motion.form variants={itemFade} onSubmit={handleSearch} className="flex gap-3 max-w-lg">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="e.g. Electrician, Cleaner, Plumber…"
                    className="h-13 pl-11 pr-4 text-base rounded-xl border-border/70 bg-white shadow-xs focus-visible:ring-primary focus-visible:ring-2"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button type="submit" size="lg" className="h-13 px-6 rounded-xl font-semibold shadow-sm shrink-0">
                  Find Pros
                </Button>
              </motion.form>

              <motion.div variants={itemFade} className="mt-8 flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
                {[
                  { icon: ShieldCheck, text: 'Verified & background-checked', color: 'text-emerald-500' },
                  { icon: Star, text: '4.8 avg rating', color: 'text-amber-500' },
                  { icon: Clock, text: 'Book in 60 seconds', color: 'text-primary' },
                ].map(({ icon: Icon, text, color }) => (
                  <div key={text} className="flex items-center gap-1.5">
                    <Icon className={`h-4 w-4 ${color}`} />
                    <span>{text}</span>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right image card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="hidden lg:block relative"
            >
              <div className="relative h-[520px] rounded-3xl overflow-hidden shadow-xl border border-border/30">
                <img
                  src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=2070&auto=format&fit=crop"
                  alt="Professional at work"
                  className="w-full h-full object-cover"
                />
                {/* Overlay badges */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7, duration: 0.5 }}
                  className="absolute top-6 left-6 bg-white rounded-2xl px-4 py-3 shadow-md flex items-center gap-3"
                >
                  <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Background Checked</p>
                    <p className="text-xs text-muted-foreground">100% verified experts</p>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.85, duration: 0.5 }}
                  className="absolute bottom-6 right-6 bg-white rounded-2xl px-4 py-3 shadow-md"
                >
                  <div className="flex items-center gap-1 mb-1">
                    {[1,2,3,4,5].map(i => <Star key={i} className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />)}
                    <span className="ml-1 text-sm font-bold">5.0</span>
                  </div>
                  <p className="text-sm font-medium text-foreground">"Best plumber in the city!"</p>
                  <p className="text-xs text-muted-foreground mt-0.5">— Priya S., Mumbai</p>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Stats strip */}
          <motion.div
            initial="hidden"
            animate="show"
            variants={stagger}
            className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6"
          >
            {stats.map((s) => (
              <motion.div key={s.label} variants={itemFade} className="text-center">
                <p className="text-3xl font-extrabold text-foreground">{s.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── CATEGORIES ─────────────────────────────────────── */}
      <section className="py-20 bg-muted/40">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
          >
            <motion.div variants={itemFade} className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">What do you need?</h2>
                <p className="text-muted-foreground">29 service categories, thousands of verified professionals.</p>
              </div>
              <Link href="/search">
                <Button variant="outline" className="group rounded-xl border-border/70">
                  View all
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </motion.div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {loadingCategories
                ? Array(8).fill(0).map((_, i) => (
                    <div key={i} className="h-36 rounded-2xl bg-white border border-border/50 animate-pulse" />
                  ))
                : visibleCategories.map((cat, i) => (
                    <motion.div key={cat.id} variants={itemFade} custom={i}>
                      <Link href={`/search?category=${cat.id}`}>
                        <div className="group bg-white border border-border/50 hover:border-primary/40 rounded-2xl p-5 text-center flex flex-col items-center gap-2.5 cursor-pointer transition-all duration-200 hover:shadow-sm hover:-translate-y-0.5">
                          <div className="h-12 w-12 rounded-xl bg-primary/8 flex items-center justify-center group-hover:bg-primary/14 transition-colors">
                            <LucideIcon name={cat.icon} className="h-6 w-6 text-primary" />
                          </div>
                          <p className="font-semibold text-sm text-foreground">{cat.name}</p>
                          <p className="text-xs text-muted-foreground">{cat.workerCount ?? 0} Pros</p>
                        </div>
                      </Link>
                    </motion.div>
                  ))
              }
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── HOW IT WORKS ───────────────────────────────────── */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            variants={stagger}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <motion.h2 variants={itemFade} className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4">
              How WorkNest Works
            </motion.h2>
            <motion.p variants={itemFade} className="text-lg text-muted-foreground">
              From search to service, it takes less than 2 minutes.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
            className="grid md:grid-cols-3 gap-8"
          >
            {[
              { step: '1', icon: Search, title: 'Search', desc: 'Describe what you need and browse matching verified pros in your city.', color: 'bg-primary/10 text-primary' },
              { step: '2', icon: CheckCircle, title: 'Book', desc: 'Pick a pro, choose a time slot, and confirm your booking instantly.', color: 'bg-emerald-100 text-emerald-600' },
              { step: '3', icon: Star, title: 'Done & Review', desc: 'The pro arrives, completes the job, and you pay securely through the app.', color: 'bg-amber-100 text-amber-600' },
            ].map((s, i) => (
              <motion.div key={s.step} variants={itemFade} custom={i} className="relative text-center">
                {i < 2 && (
                  <div className="hidden md:block absolute top-8 left-[60%] right-0 h-px border-t-2 border-dashed border-border/60" />
                )}
                <div className={`inline-flex h-16 w-16 items-center justify-center rounded-2xl mb-5 ${s.color}`}>
                  <s.icon className="h-7 w-7" />
                </div>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 h-6 w-6 rounded-full bg-foreground text-background text-xs font-bold flex items-center justify-center">
                  {s.step}
                </div>
                <h3 className="text-xl font-bold mb-2 text-foreground">{s.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">{s.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FEATURED WORKERS ───────────────────────────────── */}
      <section className="py-24 bg-muted/30 border-y border-border/50">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
          >
            <motion.div variants={itemFade} className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">Top-Rated Professionals</h2>
                <p className="text-muted-foreground">Handpicked experts with the best reviews and most completed jobs.</p>
              </div>
              <Link href="/search">
                <Button className="rounded-xl font-semibold shadow-sm">Find more pros</Button>
              </Link>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {loadingWorkers
                ? Array(3).fill(0).map((_, i) => (
                    <div key={i} className="h-56 rounded-2xl bg-white border border-border/50 animate-pulse" />
                  ))
                : featuredWorkers?.slice(0, 3).map((worker, i) => (
                    <WorkerCard key={worker.id} worker={worker} index={i} />
                  ))
              }
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── WHY WORKNEST ───────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
          >
            <motion.div variants={itemFade} className="text-center max-w-2xl mx-auto mb-14">
              <h2 className="text-3xl font-bold tracking-tight text-foreground mb-4">Why customers love WorkNest</h2>
              <p className="text-muted-foreground">We set the bar higher so you don't have to worry.</p>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: ShieldCheck, title: 'Fully Verified', desc: 'Every professional goes through identity, background, and skill verification before joining.', color: 'bg-emerald-100 text-emerald-600' },
                { icon: Zap, title: 'Instant Booking', desc: 'Browse, compare, and book a pro in under 2 minutes — no phone calls needed.', color: 'bg-primary/10 text-primary' },
                { icon: Star, title: 'Real Reviews', desc: 'Ratings come from real customers who actually booked the service. No fake reviews.', color: 'bg-amber-100 text-amber-600' },
                { icon: Clock, title: 'On-Time Guarantee', desc: 'Pros arrive on schedule or you get a discount on your next booking.', color: 'bg-sky-100 text-sky-600' },
                { icon: CheckCircle, title: 'Satisfaction First', desc: 'Not happy? We\'ll re-do the job for free or refund your payment. Simple.', color: 'bg-violet-100 text-violet-600' },
                { icon: Search, title: 'AI Matching', desc: 'Our smart algorithm finds the best-fit professional for your exact needs and location.', color: 'bg-rose-100 text-rose-600' },
              ].map((f, i) => (
                <motion.div key={f.title} variants={itemFade} custom={i}
                  className="bg-muted/40 rounded-2xl p-6 border border-border/50 hover:border-primary/30 hover:bg-white transition-all duration-200 hover:shadow-xs"
                >
                  <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl mb-4 ${f.color}`}>
                    <f.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FAQ ────────────────────────────────────────────── */}
      <FaqSection />

      {/* ── CTA ────────────────────────────────────────────── */}
      <section className="py-24 bg-primary relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 70% 50%, white 0%, transparent 60%)' }} />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center"
        >
          <h2 className="text-4xl md:text-5xl font-extrabold mb-5 tracking-tight text-white">
            Ready to get things done?
          </h2>
          <p className="text-lg text-white/75 mb-10 leading-relaxed">
            Join 50,000+ customers who found the perfect local professional on WorkNest.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/search">
              <Button size="lg" variant="secondary" className="h-13 px-8 text-base rounded-xl font-semibold w-full sm:w-auto text-primary shadow-md">
                Find a Pro
              </Button>
            </Link>
            <Link href="/register?role=worker">
              <Button size="lg" variant="outline"
                className="h-13 px-8 text-base rounded-xl font-semibold w-full sm:w-auto border-white/30 text-white bg-white/10 hover:bg-white/20">
                Become a Pro
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>
    </DefaultLayout>
  );
}
