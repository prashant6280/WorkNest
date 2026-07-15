import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  LayoutDashboard,
  User,
  Settings,
  Bell,
  Heart,
  Briefcase,
  Calendar,
  Users,
  BarChart,
  ListOrdered
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const [location] = useLocation();
  const { user } = useAuth();

  if (!user) return null;

  const role = user.role;
  
  const customerLinks = [
    { name: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    { name: "My Bookings", href: "/dashboard/customer/bookings", icon: Calendar },
    { name: "Favorites", href: "/favorites", icon: Heart },
    { name: "Notifications", href: "/notifications", icon: Bell },
  ];

  const workerLinks = [
    { name: "Overview", href: "/dashboard/worker", icon: LayoutDashboard },
    { name: "Job Requests", href: "/dashboard/worker/jobs", icon: Briefcase },
    { name: "My Profile", href: "/profile", icon: User },
    { name: "Notifications", href: "/notifications", icon: Bell },
  ];

  const adminLinks = [
    { name: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { name: "Users", href: "/dashboard/admin/users", icon: Users },
    { name: "Workers", href: "/dashboard/admin/workers", icon: Briefcase },
    { name: "Bookings", href: "/dashboard/admin/bookings", icon: ListOrdered },
  ];

  const links = role === 'admin' ? adminLinks : role === 'worker' ? workerLinks : customerLinks;

  return (
    <div className={cn("pb-12 w-64 border-r border-border bg-sidebar min-h-[calc(100vh-4rem)] flex-shrink-0", className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-xs font-semibold tracking-tight text-sidebar-foreground/50 uppercase">
            Dashboard
          </h2>
          <div className="space-y-1">
            {links.map((link) => (
              <Link key={link.href} href={link.href}>
                <Button
                  variant={location === link.href ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start text-sidebar-foreground",
                    location === link.href ? "bg-sidebar-accent font-medium text-primary" : "hover:bg-sidebar-accent/50"
                  )}
                >
                  <link.icon className={cn("mr-2 h-4 w-4", location === link.href ? "text-primary" : "")} />
                  {link.name}
                </Button>
              </Link>
            ))}
          </div>
        </div>
        
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-xs font-semibold tracking-tight text-sidebar-foreground/50 uppercase">
            Account
          </h2>
          <div className="space-y-1">
            <Link href="/profile">
              <Button
                variant={location === "/profile" ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start text-sidebar-foreground",
                  location === "/profile" ? "bg-sidebar-accent font-medium" : "hover:bg-sidebar-accent/50"
                )}
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
