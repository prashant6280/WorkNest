import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const faqs = [
  {
    question: 'Are the professionals verified?',
    answer: 'Yes, every professional on WorkNest AI undergoes a strict background check, identity verification, and skill assessment before they can accept bookings on our platform.'
  },
  {
    question: 'How does payment work?',
    answer: 'We securely hold your payment until the job is completed to your satisfaction. You can pay via credit card, UPI, or select cash on delivery for specific services.'
  },
  {
    question: 'What if I am not satisfied with the service?',
    answer: 'Your satisfaction is our priority. If a job is not done right, our support team will help mediate the issue, and we offer a WorkNest Guarantee to ensure you get what you paid for.'
  },
  {
    question: 'Can I cancel or reschedule a booking?',
    answer: 'Yes, you can cancel or reschedule a booking up to 24 hours before the scheduled time without any penalty. Late cancellations may incur a small fee.'
  },
  {
    question: 'How is pricing determined?',
    answer: 'Pricing is transparent and based on either an hourly rate set by the professional or a fixed AI-estimated price for standard jobs. You will always see the total cost or a clear estimate before booking.'
  }
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 bg-background">
      <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Frequently asked questions
          </h2>
          <p className="text-lg text-muted-foreground">
            Everything you need to know about the product and billing.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <Card 
              key={index} 
              className={`cursor-pointer transition-all duration-200 border-border/50 ${
                openIndex === index ? 'shadow-md border-primary/20 ring-1 ring-primary/10' : 'hover:border-primary/30 hover:bg-muted/30'
              }`}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            >
              <CardContent className="p-6">
                <div className="flex justify-between items-center">
                  <h3 className={`font-semibold text-lg ${openIndex === index ? 'text-primary' : ''}`}>
                    {faq.question}
                  </h3>
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center transition-colors ${openIndex === index ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    <ChevronRight 
                      className={`h-5 w-5 transition-transform duration-300 ${openIndex === index ? 'rotate-90' : ''}`} 
                    />
                  </div>
                </div>
                
                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <p className="pt-4 text-muted-foreground leading-relaxed">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
