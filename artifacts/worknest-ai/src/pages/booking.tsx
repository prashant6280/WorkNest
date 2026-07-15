import { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useGetWorker, useCreateBooking, useGetPriceEstimate } from '@workspace/api-client-react';
import { DefaultLayout } from '@/components/layout/default-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon, Loader2, ShieldCheck, Clock, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useDebounce } from '@/hooks/use-debounce';

const bookingSchema = z.object({
  scheduledDate: z.date({
    required_error: "Please select a date for the job.",
  }),
  scheduledTime: z.string().min(1, "Please select a time."),
  address: z.string().min(5, "Please enter your full address."),
  description: z.string().min(10, "Please provide some details about the job."),
  isEmergency: z.boolean().default(false),
  paymentMethod: z.enum(['card', 'cash', 'upi']),
});

export default function BookingPage() {
  const params = useParams();
  const workerId = Number(params.workerId);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [estimatedHours, setEstimatedHours] = useState(2);
  const [success, setSuccess] = useState(false);

  const { data: worker, isLoading: loadingWorker } = useGetWorker(workerId, {
    query: { enabled: !!workerId }
  });

  const createBooking = useCreateBooking();
  const priceEstimate = useGetPriceEstimate();

  const form = useForm<z.infer<typeof bookingSchema>>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      address: '',
      description: '',
      isEmergency: false,
      paymentMethod: 'card',
      scheduledTime: '10:00',
    },
  });

  const description = form.watch('description');
  const debouncedDesc = useDebounce(description, 1000);

  // Get AI price estimate when description changes
  useEffect(() => {
    if (debouncedDesc.length > 15 && worker?.categoryId && worker?.cityId) {
      priceEstimate.mutate({
        data: {
          categoryId: worker.categoryId,
          cityId: worker.cityId,
          description: debouncedDesc
        }
      });
    }
  }, [debouncedDesc, worker]);

  // Calculate totals
  const hourlyRate = worker?.hourlyRate || 0;
  const baseTotal = hourlyRate * estimatedHours;
  const emergencyFee = form.watch('isEmergency') ? 50 : 0;
  const platformFee = Math.round(baseTotal * 0.05); // 5% fee
  const totalAmount = baseTotal + emergencyFee + platformFee;

  const onSubmit = (values: z.infer<typeof bookingSchema>) => {
    // Combine date and time
    const date = new Date(values.scheduledDate);
    const [hours, minutes] = values.scheduledTime.split(':');
    date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);

    createBooking.mutate({
      data: {
        workerId,
        scheduledDate: date.toISOString(),
        address: values.address,
        description: values.description,
        isEmergency: values.isEmergency,
        paymentMethod: values.paymentMethod,
        totalAmount,
      }
    }, {
      onSuccess: () => {
        setSuccess(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: 'Booking failed',
          description: error?.message || 'Something went wrong while creating your booking.',
        });
      }
    });
  };

  if (loadingWorker) {
    return (
      <DefaultLayout>
        <div className="container max-w-5xl mx-auto py-12 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DefaultLayout>
    );
  }

  if (!worker) return null;

  if (success) {
    return (
      <DefaultLayout>
        <div className="container max-w-lg mx-auto py-24 px-4 text-center">
          <div className="mb-8 flex justify-center">
            <div className="h-24 w-24 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="h-12 w-12" />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-4">Booking Confirmed!</h1>
          <p className="text-muted-foreground text-lg mb-8">
            Your request has been sent to {worker.name}. You'll be notified when they accept the job.
          </p>
          <div className="flex gap-4 justify-center">
            <Button variant="outline" onClick={() => setLocation('/search')}>Back to Search</Button>
            <Button onClick={() => setLocation('/dashboard/customer/bookings')}>View My Bookings</Button>
          </div>
        </div>
      </DefaultLayout>
    );
  }

  return (
    <DefaultLayout>
      <div className="bg-muted/30 py-8 border-b border-border">
        <div className="container max-w-5xl mx-auto px-4">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Book Service</h1>
          <p className="text-muted-foreground">Complete the details below to secure your booking.</p>
        </div>
      </div>

      <div className="container max-w-5xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Job Details</CardTitle>
                <CardDescription>Tell us what needs to be done and when.</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Job Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Please describe the issue or task in detail..." 
                              className="min-h-32 resize-y"
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            Be as specific as possible to help the professional prepare.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid sm:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="scheduledDate"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Date</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant={"outline"}
                                    className={cn(
                                      "w-full pl-3 text-left font-normal",
                                      !field.value && "text-muted-foreground"
                                    )}
                                  >
                                    {field.value ? (
                                      format(field.value, "PPP")
                                    ) : (
                                      <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(date) => date < new Date() || date < new Date("1900-01-01")}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="scheduledTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Time</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a time" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map(t => (
                                  <SelectItem key={t} value={t}>{t}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Service Address</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Full street address, apartment number, etc." 
                              className="min-h-20"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="isEmergency"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-xl border p-4 bg-red-50/50 dark:bg-red-950/10 border-red-100 dark:border-red-900/30">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base text-red-700 dark:text-red-400 font-semibold">Emergency Service</FormLabel>
                            <FormDescription className="text-red-600/70 dark:text-red-400/70">
                              Need it done ASAP? Applies a $50 priority fee.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Method</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select payment method" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="card">Credit / Debit Card</SelectItem>
                              <SelectItem value="upi">UPI / Wallet</SelectItem>
                              <SelectItem value="cash">Cash after service</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            We only hold funds if paying by card. You won't be charged until the job is complete.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Professional</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12 border border-border">
                    <AvatarImage src={worker.avatar || undefined} />
                    <AvatarFallback>{worker.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{worker.name}</h3>
                    <p className="text-sm text-muted-foreground">{worker.categoryName}</p>
                  </div>
                </div>
                {worker.isVerified && (
                  <div className="mt-4 flex items-center text-sm font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 p-2 rounded-md">
                    <ShieldCheck className="h-4 w-4 mr-2" /> Verified Professional
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-sm bg-primary/5 border-primary/20">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center justify-between">
                  Price Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {priceEstimate.data?.averagePrice && (
                  <div className="bg-background rounded-md p-3 text-sm mb-4 border border-border">
                    <div className="flex items-start gap-2">
                      <div className="mt-0.5 text-primary">✨</div>
                      <div>
                        <p className="font-semibold text-primary">AI Estimate</p>
                        <p className="text-muted-foreground">Similar jobs cost ${priceEstimate.data.minPrice} - ${priceEstimate.data.maxPrice}</p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Estimated duration</span>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => setEstimatedHours(Math.max(1, estimatedHours - 1))}>-</Button>
                    <span className="w-4 text-center font-medium">{estimatedHours}h</span>
                    <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => setEstimatedHours(estimatedHours + 1)}>+</Button>
                  </div>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Rate (${hourlyRate}/hr)</span>
                  <span className="font-medium">${baseTotal.toFixed(2)}</span>
                </div>
                
                {emergencyFee > 0 && (
                  <div className="flex justify-between text-sm text-red-600 dark:text-red-400">
                    <span>Emergency Priority</span>
                    <span className="font-medium">${emergencyFee.toFixed(2)}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Platform Fee (5%)</span>
                  <span className="font-medium">${platformFee.toFixed(2)}</span>
                </div>
                
                <div className="border-t border-border pt-4 flex justify-between items-center">
                  <span className="font-bold">Total Estimated</span>
                  <span className="text-xl font-bold">${totalAmount.toFixed(2)}</span>
                </div>
                <p className="text-xs text-muted-foreground text-center mt-2">
                  Final price may vary based on actual hours worked.
                </p>
              </CardContent>
              <div className="p-6 pt-0">
                <Button 
                  className="w-full text-base h-12" 
                  onClick={form.handleSubmit(onSubmit)}
                  disabled={createBooking.isPending}
                >
                  {createBooking.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Confirm Booking
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
}
