import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/stat-card';
import { StatusBadge } from '@/components/status-badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useGetWorkerDashboard, useGetMyWorkerProfile, useUpdateWorkerProfile, useUpdateBookingStatus } from '@workspace/api-client-react';
import { Briefcase, DollarSign, Star, Calendar, Loader2, MapPin } from 'lucide-react';
import { Link } from 'wouter';
import { format } from 'date-fns';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useToast } from '@/hooks/use-toast';

export default function WorkerDashboard() {
  const { toast } = useToast();
  const { data: stats, isLoading: loadingStats } = useGetWorkerDashboard();
  const { data: profile, isLoading: loadingProfile } = useGetMyWorkerProfile();
  
  const updateProfile = useUpdateWorkerProfile();
  const updateStatus = useUpdateBookingStatus();

  const handleToggleAvailability = (checked: boolean) => {
    updateProfile.mutate({
      data: { isAvailable: checked }
    }, {
      onSuccess: () => {
        toast({
          title: "Status updated",
          description: checked ? "You are now accepting new jobs." : "You are currently unavailable.",
        });
      }
    });
  };

  const handleAction = (bookingId: number, status: 'accepted' | 'rejected' | 'completed') => {
    updateStatus.mutate({
      bookingId,
      data: { status }
    }, {
      onSuccess: () => {
        toast({ title: `Booking ${status}` });
      }
    });
  };

  if (loadingStats || loadingProfile) {
    return (
      <DashboardLayout requiredRole="worker">
        <div className="flex items-center justify-center h-full min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!stats || !profile) return null;

  return (
    <DashboardLayout requiredRole="worker">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Worker Dashboard</h1>
          <p className="text-muted-foreground">Manage your business and view your earnings.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-card border border-border px-4 py-2 rounded-xl shadow-sm">
          <div className="text-sm font-medium">Availability</div>
          <Switch 
            checked={profile.isAvailable || false} 
            onCheckedChange={handleToggleAvailability}
            disabled={updateProfile.isPending}
          />
          <span className={`text-xs font-semibold px-2 py-1 rounded-md ${profile.isAvailable ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
            {profile.isAvailable ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          title="Total Earnings"
          value={`$${stats.totalEarnings}`}
          icon={<DollarSign className="h-5 w-5" />}
          trend={{ value: 12, isPositive: true }}
          description="vs last month"
        />
        <StatCard
          title="Active Jobs"
          value={stats.pendingJobs}
          icon={<Briefcase className="h-5 w-5" />}
        />
        <StatCard
          title="Completed Jobs"
          value={stats.completedJobs}
          icon={<Calendar className="h-5 w-5" />}
        />
        <StatCard
          title="Overall Rating"
          value={stats.rating.toFixed(1)}
          icon={<Star className="h-5 w-5" />}
          description={`from ${stats.reviewCount} reviews`}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Earnings History</CardTitle>
            <CardDescription>Your revenue over the past 6 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] mt-4">
              {stats.monthlyEarnings && stats.monthlyEarnings.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.monthlyEarnings}>
                    <defs>
                      <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="month" 
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                      tickMargin={10}
                    />
                    <YAxis 
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                      tickFormatter={(value) => `$${value}`}
                    />
                    <Tooltip 
                      cursor={{stroke: 'hsl(var(--muted))'}}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', boxShadow: 'var(--shadow-sm)' }}
                      formatter={(value) => [`$${value}`, 'Earnings']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorAmount)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  No earnings data yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Upcoming Jobs</CardTitle>
              <CardDescription>Your next scheduled visits.</CardDescription>
            </div>
            <Link href="/dashboard/worker/jobs">
              <Button variant="ghost" size="sm" className="text-xs">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-6 mt-4">
              {stats.recentBookings.filter(b => b.status === 'pending' || b.status === 'accepted').length > 0 ? (
                stats.recentBookings
                  .filter(b => b.status === 'pending' || b.status === 'accepted')
                  .slice(0, 4)
                  .map((booking) => (
                  <div key={booking.id} className="border-b border-border pb-4 last:border-0 last:pb-0">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-medium">{booking.customerName}</div>
                      <StatusBadge status={booking.status} />
                    </div>
                    
                    <div className="space-y-1 mb-3">
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3 mr-1" />
                        {format(new Date(booking.scheduledDate), 'MMM d, yyyy • h:mm a')}
                      </div>
                      <div className="flex items-start text-xs text-muted-foreground line-clamp-1">
                        <MapPin className="h-3 w-3 mr-1 shrink-0 mt-0.5" />
                        <span className="truncate">{booking.address}</span>
                      </div>
                    </div>
                    
                    {booking.status === 'pending' ? (
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          className="w-full text-xs h-8"
                          onClick={() => handleAction(booking.id, 'accepted')}
                          disabled={updateStatus.isPending}
                        >
                          Accept
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="w-full text-xs h-8 text-destructive border-destructive/30 hover:bg-destructive/10"
                          onClick={() => handleAction(booking.id, 'rejected')}
                          disabled={updateStatus.isPending}
                        >
                          Decline
                        </Button>
                      </div>
                    ) : booking.status === 'accepted' ? (
                      <Button 
                        size="sm" 
                        variant="secondary"
                        className="w-full text-xs h-8 bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        onClick={() => handleAction(booking.id, 'completed')}
                        disabled={updateStatus.isPending}
                      >
                        Mark Completed
                      </Button>
                    ) : null}
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-muted/30 rounded-xl border border-dashed border-border">
                  <p className="text-muted-foreground text-sm">No upcoming jobs.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
