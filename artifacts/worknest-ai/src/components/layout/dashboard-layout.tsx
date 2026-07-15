import { ReactNode } from "react";
import { Navbar } from "./navbar";
import { Sidebar } from "./sidebar";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

interface DashboardLayoutProps {
  children: ReactNode;
  requiredRole?: 'customer' | 'worker' | 'admin';
}

export function DashboardLayout({ children, requiredRole }: DashboardLayoutProps) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect if not logged in or wrong role
  if (!user) {
    setLocation("/login");
    return null;
  }

  if (requiredRole && user.role !== requiredRole) {
    setLocation("/");
    return null;
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <Navbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar className="hidden md:block" />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
