import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/stat-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useGetAdminDashboard } from '@workspace/api-client-react';
import { Users, Briefcase, ListOrdered, DollarSign, Loader2, ShieldAlert } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboard() {
  const { data, isLoading } = useGetAdminDashboard();

  if (isLoading) {
    return (
      <DashboardLayout requiredRole="admin">
        <div className="flex items-center justify-center h-full min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!data) return null;

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <DashboardLayout requiredRole="admin">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Platform Overview</h1>
        <p className="text-muted-foreground">Monitor platform health, users, and revenue.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          title="Total Revenue"
          value={`$${data.totalRevenue.toLocaleString()}`}
          icon={<DollarSign className="h-5 w-5" />}
          className="border-primary/20 bg-primary/5"
        />
        <StatCard
          title="Total Users"
          value={data.totalUsers.toLocaleString()}
          icon={<Users className="h-5 w-5" />}
          description={`${data.totalCustomers} customers, ${data.totalWorkers} workers`}
        />
        <StatCard
          title="Total Bookings"
          value={data.totalBookings.toLocaleString()}
          icon={<ListOrdered className="h-5 w-5" />}
          description={`${data.completedBookings || 0} completed`}
        />
        <StatCard
          title="Verification Queue"
          value={data.pendingVerifications}
          icon={<ShieldAlert className="h-5 w-5" />}
          trend={data.pendingVerifications > 0 ? { value: data.pendingVerifications, isPositive: false } : undefined}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-3 mb-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Booking Volume</CardTitle>
            <CardDescription>Number of bookings over the last 6 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {data.monthlyBookings && data.monthlyBookings.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlyBookings}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} tickMargin={10} />
                    <YAxis tickLine={false} axisLine={false} fontSize={12} />
                    <Tooltip 
                      cursor={{fill: 'hsl(var(--muted))'}}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', boxShadow: 'var(--shadow-sm)' }}
                    />
                    <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Bookings" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">No data available</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
            <CardDescription>Bookings by service category.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center relative">
              {data.categoryBreakdown && data.categoryBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.categoryBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="count"
                    >
                      {data.categoryBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', boxShadow: 'var(--shadow-sm)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-muted-foreground">No category data</div>
              )}
            </div>
            {data.categoryBreakdown && data.categoryBreakdown.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4 justify-center">
                {data.categoryBreakdown.map((cat, i) => (
                  <div key={i} className="flex items-center text-xs">
                    <span className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                    <span className="truncate max-w-[80px]">{cat.name}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Performing Professionals</CardTitle>
          <CardDescription>Workers with the highest ratings and job completion.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
            {data.topWorkers && data.topWorkers.map((worker) => (
              <div key={worker.id} className="flex items-center p-4 border border-border rounded-xl bg-card shadow-sm">
                <Avatar className="h-12 w-12 border border-border">
                  <AvatarImage src={worker.avatar || undefined} />
                  <AvatarFallback>{worker.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="ml-4 flex-1">
                  <div className="font-semibold text-sm">{worker.name}</div>
                  <div className="text-xs text-muted-foreground">{worker.categoryName}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-amber-500">★ {worker.rating.toFixed(1)}</div>
                  <div className="text-xs text-muted-foreground">{worker.reviewCount} jobs</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
