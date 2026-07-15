import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/stat-card';
import { StatusBadge } from '@/components/status-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useGetCustomerDashboard } from '@workspace/api-client-react';
import { Calendar, CreditCard, Heart, ListOrdered, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from 'wouter';
import { format } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function CustomerDashboard() {
  const { data, isLoading } = useGetCustomerDashboard();

  if (isLoading) {
    return (
      <DashboardLayout requiredRole="customer">
        <div className="flex items-center justify-center h-full min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!data) return null;

  return (
    <DashboardLayout requiredRole="customer">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
        <p className="text-muted-foreground">Welcome back! Here's what's happening with your bookings.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          title="Total Bookings"
          value={data.totalBookings}
          icon={<ListOrdered className="h-5 w-5" />}
        />
        <StatCard
          title="Pending / Active"
          value={data.pendingBookings}
          icon={<Calendar className="h-5 w-5" />}
        />
        <StatCard
          title="Total Spent"
          value={`$${data.totalSpent}`}
          icon={<CreditCard className="h-5 w-5" />}
        />
        <StatCard
          title="Saved Favorites"
          value={data.favoriteCount}
          icon={<Heart className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Spending History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] mt-4">
              {data.monthlySpending && data.monthlySpending.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlySpending}>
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
                      cursor={{fill: 'hsl(var(--muted))'}}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', boxShadow: 'var(--shadow-sm)' }}
                      formatter={(value) => [`$${value}`, 'Spent']}
                    />
                    <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  No spending data yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Recent Bookings</CardTitle>
            <Link href="/dashboard/customer/bookings">
              <Button variant="ghost" size="sm" className="text-xs">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-6 mt-4">
              {data.recentBookings.length > 0 ? (
                data.recentBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={booking.workerAvatar || undefined} />
                      <AvatarFallback>{booking.workerName?.charAt(0) || 'W'}</AvatarFallback>
                    </Avatar>
                    <div className="ml-4 space-y-1 flex-1 overflow-hidden">
                      <p className="text-sm font-medium leading-none truncate">{booking.workerName}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {booking.categoryName} • {format(new Date(booking.scheduledDate), 'MMM d, h:mm a')}
                      </p>
                    </div>
                    <div className="ml-2">
                      <StatusBadge status={booking.status} />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No recent bookings.
                  <div className="mt-4">
                    <Link href="/search">
                      <Button size="sm">Find a pro</Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
