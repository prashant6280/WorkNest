import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, CheckCircle2, Info, Clock, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function NotificationsPage() {
  const { data: notifications, isLoading } = useListNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const { toast } = useToast();

  const handleMarkRead = (id: number) => {
    markRead.mutate({ notificationId: id });
  };

  const handleMarkAllRead = () => {
    markAllRead.mutate({}, {
      onSuccess: () => {
        toast({ title: 'All notifications marked as read' });
      }
    });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'booking_created':
        return <Clock className="h-5 w-5 text-blue-500" />;
      case 'booking_accepted':
        return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
      case 'booking_completed':
        return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
      case 'booking_rejected':
      case 'booking_cancelled':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Info className="h-5 w-5 text-primary" />;
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
            <p className="text-muted-foreground">Stay updated on your account activity.</p>
          </div>
          {notifications && notifications.some(n => !n.isRead) && (
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} disabled={markAllRead.isPending}>
              Mark all as read
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => (
              <Card key={i}>
                <CardContent className="p-4 flex gap-4">
                  <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : notifications && notifications.length > 0 ? (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <Card 
                key={notification.id} 
                className={`transition-colors ${!notification.isRead ? 'bg-primary/5 border-primary/20' : 'bg-card'}`}
              >
                <CardContent className="p-4 sm:p-6 flex gap-4">
                  <div className="shrink-0 mt-1">
                    {getIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-base ${!notification.isRead ? 'font-semibold' : 'font-medium'}`}>
                      {notification.title}
                    </h3>
                    <p className={`text-sm mt-1 ${!notification.isRead ? 'text-foreground/90' : 'text-muted-foreground'}`}>
                      {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {format(new Date(notification.createdAt), 'MMM d, h:mm a')}
                    </p>
                  </div>
                  {!notification.isRead && (
                    <div className="shrink-0">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-8 w-8 p-0 rounded-full"
                        onClick={() => handleMarkRead(notification.id)}
                        title="Mark as read"
                      >
                        <span className="sr-only">Mark as read</span>
                        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed border-border">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
              <Bell className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">All caught up</h3>
            <p className="text-muted-foreground">You don't have any notifications right now.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
