
'use client';
import React, { useRef, useEffect } from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
  SidebarSheet,
  SidebarSheetContent,
  useSidebar,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MainNav } from '@/components/main-nav';
import { Header } from '@/components/header';
import { BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePathname } from 'next/navigation';

function SwipeableLayout({ children }: { children: React.ReactNode }) {
  const { open, setOpen, isMobile } = useSidebar();
  const pathname = usePathname();
  const isDashboard = pathname === '/dashboard';
  const touchStart = useRef<number | null>(null);
  const touchEnd = useRef<number | null>(null);
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    touchEnd.current = null;
    touchStart.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEnd.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (!touchStart.current || !touchEnd.current) return;
    const distance = touchStart.current - touchEnd.current;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isRightSwipe && touchStart.current < 50) {
      setOpen(true);
    }
  };

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <div
      className="relative min-h-screen"
      onTouchStart={isMobile && isDashboard ? onTouchStart : undefined}
      onTouchMove={isMobile && isDashboard ? onTouchMove : undefined}
      onTouchEnd={isMobile && isDashboard ? onTouchEnd : undefined}
    >
      {children}
    </div>
  );
}

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <SwipeableLayout>
        <Sidebar>
          <SidebarHeader>
            <Button
              variant="ghost"
              className="flex items-center gap-2 justify-start"
            >
              <BrainCircuit className="w-6 h-6 text-primary" />
              <span className="font-bold text-lg group-data-[collapsible=icon]:hidden">
                LifeOS
              </span>
            </Button>
          </SidebarHeader>
          <SidebarContent>
            <MainNav />
          </SidebarContent>
          <SidebarFooter>
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage
                  src="https://picsum.photos/seed/1/100/100"
                  alt="User"
                />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
              <div className="flex flex-col text-sm group-data-[collapsible=icon]:hidden">
                <span className="font-medium text-foreground">User</span>
                <span className="text-muted-foreground">Level 5</span>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <SidebarSheet>
            <Header />
            <main className="p-4 sm:p-6 lg:p-8">{children}</main>
            <SidebarSheetContent>
              <SidebarHeader>
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 justify-start"
                >
                  <BrainCircuit className="w-6 h-6 text-primary" />
                  <span className="font-bold text-lg">LifeOS</span>
                </Button>
              </SidebarHeader>
              <SidebarContent>
                <MainNav />
              </SidebarContent>
            </SidebarSheetContent>
          </SidebarSheet>
        </SidebarInset>
      </SwipeableLayout>
    </SidebarProvider>
  );
}
