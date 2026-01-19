import { DesktopSidebar } from '@/components/layout/desktop-sidebar';
import { MobileHeader } from '@/components/layout/mobile-header';
import { BottomNav } from '@/components/layout/bottom-nav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <DesktopSidebar />
      <MobileHeader />

      <main className="lg:pl-64">
        <div className="pt-14 lg:pt-0 pb-20 lg:pb-0">{children}</div>
      </main>

      <BottomNav />
    </div>
  );
}
