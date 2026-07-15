import { ReactNode } from "react";
import { Navbar } from "./navbar";
import { Footer } from "./footer";

interface DefaultLayoutProps {
  children: ReactNode;
  showFooter?: boolean;
}

export function DefaultLayout({ children, showFooter = true }: DefaultLayoutProps) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1 flex flex-col">{children}</main>
      {showFooter && <Footer />}
    </div>
  );
}
