import { Button } from '@/components/ui/button';
import { Star, MapPin, Clock, ShieldCheck, Phone, MessageCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import type { WorkerSummary } from '@workspace/api-client-react';

interface WorkerCardProps {
  worker: WorkerSummary;
  featured?: boolean;
  index?: number;
}

export function WorkerCard({ worker, index = 0 }: WorkerCardProps) {
  const whatsappUrl = worker.whatsapp
    ? `https://wa.me/91${worker.whatsapp}?text=Hi%20${encodeURIComponent(worker.name)}%2C%20I%20found%20you%20on%20WorkNest%20and%20need%20a%20${encodeURIComponent(worker.categoryName)}%20service.`
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
      className="group bg-white rounded-2xl border border-border/70 shadow-xs hover:shadow-md transition-shadow duration-300 overflow-hidden"
    >
      <div className="p-5">
        {/* Top row: avatar + name + rating */}
        <div className="flex items-start gap-4">
          <div className="relative shrink-0">
            <Avatar className="h-14 w-14 rounded-xl border border-border/50">
              <AvatarImage src={worker.avatar || undefined} alt={worker.name} className="object-cover" />
              <AvatarFallback className="rounded-xl bg-primary/10 text-primary text-lg font-bold">
                {worker.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            {worker.isAvailable && (
              <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-white" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <h3 className="font-semibold text-base text-foreground truncate">{worker.name}</h3>
              {worker.isVerified && (
                <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
              )}
            </div>
            <p className="text-sm text-muted-foreground font-medium">{worker.categoryName}</p>
          </div>

          {/* Rating pill */}
          <div className="flex items-center gap-1 bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0">
            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
            <span>{worker.rating.toFixed(1)}</span>
            <span className="text-amber-500/60 font-normal">({worker.reviewCount})</span>
          </div>
        </div>

        {/* Bio */}
        {worker.bio && (
          <p className="mt-3.5 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {worker.bio}
          </p>
        )}

        {/* Meta row */}
        <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{worker.area ? `${worker.area}, ` : ''}{worker.city}</span>
          </div>
          {worker.experience && (
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>{worker.experience} yrs exp</span>
            </div>
          )}
        </div>

        {/* Quick contact buttons — shown on hover */}
        {(worker.phone || worker.whatsapp) && (
          <div className="mt-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            {worker.phone && (
              <a
                href={`tel:+91${worker.phone}`}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border/70 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-all"
              >
                <Phone className="h-3.5 w-3.5" />
                Call
              </a>
            )}
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-white bg-[#25D366] hover:bg-[#20BD5A] transition-all"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-3.5 bg-muted/40 border-t border-border/50 flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-medium">
          {worker.completedJobs ?? 0} jobs done
        </span>
        <Link href={`/workers/${worker.id}`}>
          <Button
            size="sm"
            className="rounded-xl h-8 px-4 text-xs font-semibold bg-primary hover:bg-primary/90 shadow-sm"
          >
            View Profile
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}
