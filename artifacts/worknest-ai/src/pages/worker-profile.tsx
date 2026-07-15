import { useParams, Link } from 'wouter';
import { useGetWorker, useListWorkerReviews } from '@workspace/api-client-react';
import { DefaultLayout } from '@/components/layout/default-layout';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Star, MapPin, Clock, ShieldCheck, CheckCircle2, Calendar,
  Phone, MessageCircle, Instagram, Facebook, Youtube, Globe,
  ExternalLink, Copy, Check
} from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
import { motion } from 'framer-motion';

function ContactButton({
  href,
  icon: Icon,
  label,
  color,
  external = false,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  color: string;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-[1.03] active:scale-95 shadow-sm ${color}`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{label}</span>
      {external && <ExternalLink className="h-3 w-3 ml-auto opacity-60" />}
    </a>
  );
}

function CopyPhone({ phone }: { phone: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-lg hover:bg-muted"
    >
      {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
      {copied ? 'Copied!' : 'Copy number'}
    </button>
  );
}

export default function WorkerProfilePage() {
  const params = useParams();
  const workerId = Number(params.workerId);

  const { data: worker, isLoading: loadingWorker } = useGetWorker(workerId, {
    query: { enabled: !!workerId }
  });

  const { data: reviews, isLoading: loadingReviews } = useListWorkerReviews(workerId, {
    query: { enabled: !!workerId }
  });

  if (loadingWorker) {
    return (
      <DefaultLayout>
        <div className="container mx-auto max-w-5xl px-4 py-8">
          <div className="bg-card rounded-3xl p-8 border border-border">
            <div className="flex flex-col md:flex-row gap-8">
              <Skeleton className="h-32 w-32 rounded-full" />
              <div className="space-y-4 flex-1">
                <Skeleton className="h-10 w-2/3" />
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-24 w-full" />
              </div>
            </div>
          </div>
        </div>
      </DefaultLayout>
    );
  }

  if (!worker) {
    return (
      <DefaultLayout>
        <div className="container mx-auto max-w-5xl px-4 py-20 text-center">
          <h2 className="text-2xl font-bold mb-2">Professional not found</h2>
          <p className="text-muted-foreground mb-6">The profile you're looking for doesn't exist or has been removed.</p>
          <Link href="/search"><Button>Back to search</Button></Link>
        </div>
      </DefaultLayout>
    );
  }

  const hasContact = worker.phone || worker.whatsapp || worker.instagram || worker.facebook || worker.youtube || worker.website;

  return (
    <DefaultLayout>
      {/* Header */}
      <div className="bg-muted/30 border-b border-border">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
            <Avatar className="h-32 w-32 border-4 border-background shadow-xl shrink-0">
              <AvatarImage src={worker.avatar || undefined} alt={worker.name} />
              <AvatarFallback className="bg-primary/10 text-primary text-4xl font-bold">
                {worker.name.charAt(0)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">{worker.name}</h1>
                    {worker.isVerified && (
                      <div className="flex items-center text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-xs font-semibold">
                        <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                        Verified
                      </div>
                    )}
                  </div>
                  <p className="text-lg text-muted-foreground font-medium">{worker.categoryName}</p>
                </div>
                <Link href={`/book/${worker.id}`}>
                  <Button size="lg" className="w-full md:w-auto rounded-full shadow-md">
                    Book Now
                  </Button>
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-1.5 font-medium">
                  <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
                  <span className="text-lg">{worker.rating.toFixed(1)}</span>
                  <span className="text-muted-foreground ml-1">({worker.reviewCount} reviews)</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-border" />
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{worker.area ? `${worker.area}, ` : ''}{worker.city}</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-border" />
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{worker.completedJobs || 0} jobs completed</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-10">

          {/* Main content */}
          <div className="md:col-span-2 space-y-12">

            {/* About */}
            <section>
              <h2 className="text-xl font-bold mb-4">About</h2>
              <p className="text-muted-foreground leading-relaxed">
                {worker.bio || "This professional hasn't added a bio yet."}
              </p>
            </section>

            {/* Skills */}
            {worker.skills && worker.skills.length > 0 && (
              <section>
                <h2 className="text-xl font-bold mb-4">Skills & Specialisations</h2>
                <div className="flex flex-wrap gap-2">
                  {worker.skills.map(skill => (
                    <Badge key={skill} variant="secondary" className="px-3 py-1 text-sm font-medium rounded-xl">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            {/* Reviews */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Reviews</h2>
                <div className="flex items-center gap-1 font-medium bg-amber-50 text-amber-600 px-3 py-1 rounded-full text-sm">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span>{worker.rating.toFixed(1)}</span>
                  <span className="text-amber-500/70 font-normal ml-0.5">/ 5</span>
                </div>
              </div>

              {loadingReviews ? (
                <div className="space-y-6">
                  {[1, 2].map(i => (
                    <div key={i} className="flex gap-4">
                      <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                      <div className="space-y-2 w-full">
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : reviews && reviews.length > 0 ? (
                <div className="space-y-8">
                  {reviews.map(review => (
                    <div key={review.id} className="border-b border-border pb-8 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border border-border">
                            <AvatarImage src={review.customerAvatar || undefined} />
                            <AvatarFallback>{review.customerName?.charAt(0) || 'C'}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold text-sm">{review.customerName}</p>
                            <p className="text-xs text-muted-foreground">{format(new Date(review.createdAt), 'MMM d, yyyy')}</p>
                          </div>
                        </div>
                        <div className="flex">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${i < review.rating ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground/30'}`}
                            />
                          ))}
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-muted-foreground text-sm leading-relaxed mt-2">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-muted/30 rounded-xl p-8 text-center border border-dashed border-border">
                  <p className="text-muted-foreground">No reviews yet.</p>
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">

            {/* Contact card */}
            {hasContact && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="bg-card border border-border rounded-2xl p-6 shadow-sm"
              >
                <h3 className="font-bold text-base mb-4 pb-4 border-b border-border">Contact</h3>

                <div className="space-y-3">
                  {/* Phone */}
                  {worker.phone && (
                    <div>
                      <a
                        href={`tel:+91${worker.phone}`}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border hover:border-primary/40 hover:bg-primary/4 transition-all group"
                      >
                        <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <Phone className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-muted-foreground font-medium">Phone</p>
                          <p className="text-sm font-semibold text-foreground">+91 {worker.phone}</p>
                        </div>
                      </a>
                      <div className="flex justify-end mt-1 pr-1">
                        <CopyPhone phone={worker.phone} />
                      </div>
                    </div>
                  )}

                  {/* WhatsApp */}
                  {worker.whatsapp && (
                    <ContactButton
                      href={`https://wa.me/91${worker.whatsapp}?text=Hi%20${encodeURIComponent(worker.name)}%2C%20I%20found%20your%20profile%20on%20WorkNest%20and%20would%20like%20to%20book%20your%20${encodeURIComponent(worker.categoryName)}%20service.`}
                      icon={MessageCircle}
                      label={`WhatsApp ${worker.name.split(' ')[0]}`}
                      color="bg-[#25D366] hover:bg-[#20BD5A] text-white"
                      external
                    />
                  )}

                  {/* Instagram */}
                  {worker.instagram && (
                    <ContactButton
                      href={`https://instagram.com/${worker.instagram.replace('@', '')}`}
                      icon={Instagram}
                      label={worker.instagram}
                      color="bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] hover:opacity-90 text-white"
                      external
                    />
                  )}

                  {/* Facebook */}
                  {worker.facebook && (
                    <ContactButton
                      href={`https://facebook.com/${worker.facebook}`}
                      icon={Facebook}
                      label={`fb.com/${worker.facebook}`}
                      color="bg-[#1877F2] hover:bg-[#1468d4] text-white"
                      external
                    />
                  )}

                  {/* YouTube */}
                  {worker.youtube && (
                    <ContactButton
                      href={`https://youtube.com/@${worker.youtube}`}
                      icon={Youtube}
                      label={`@${worker.youtube}`}
                      color="bg-[#FF0000] hover:bg-[#e00] text-white"
                      external
                    />
                  )}

                  {/* Website */}
                  {worker.website && (
                    <ContactButton
                      href={`https://${worker.website}`}
                      icon={Globe}
                      label={worker.website}
                      color="bg-foreground hover:bg-foreground/85 text-background"
                      external
                    />
                  )}
                </div>
              </motion.div>
            )}

            {/* Availability card */}
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm sticky top-24">
              <h3 className="font-bold text-base mb-4 border-b border-border pb-4">Availability</h3>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`h-2.5 w-2.5 rounded-full ${worker.isAvailable ? 'bg-emerald-500' : 'bg-destructive'}`} />
                  <span className="font-medium text-sm">
                    {worker.isAvailable ? 'Currently available' : 'Currently busy'}
                  </span>
                </div>

                {worker.workingHoursStart && worker.workingHoursEnd && (
                  <div className="flex items-center gap-3 text-muted-foreground text-sm">
                    <Clock className="h-4 w-4" />
                    <span>{worker.workingHoursStart} – {worker.workingHoursEnd}</span>
                  </div>
                )}

                {worker.experience && (
                  <div className="flex items-center gap-3 text-muted-foreground text-sm">
                    <Calendar className="h-4 w-4" />
                    <span>{worker.experience} years of experience</span>
                  </div>
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-border space-y-3">
                <Link href={`/book/${worker.id}`}>
                  <Button className="w-full rounded-xl">Book This Pro</Button>
                </Link>
                {worker.whatsapp && (
                  <a
                    href={`https://wa.me/91${worker.whatsapp}?text=Hi%20${encodeURIComponent(worker.name)}%2C%20I%20found%20your%20profile%20on%20WorkNest%20and%20would%20like%20to%20book%20your%20${encodeURIComponent(worker.categoryName)}%20service.`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline" className="w-full rounded-xl gap-2 border-[#25D366] text-[#25D366] hover:bg-[#25D366]/8">
                      <MessageCircle className="h-4 w-4" />
                      Chat on WhatsApp
                    </Button>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
}
