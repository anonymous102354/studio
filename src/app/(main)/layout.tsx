import React from 'react';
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
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MainNav } from '@/components/main-nav';
import { Header } from '@/components/header';
import { BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Button variant="ghost" className="flex items-center gap-2 justify-start">
            <BrainCircuit className="w-6 h-6 text-primary" />
            <span className="font-bold text-lg group-data-[collapsible=icon]:hidden">LifeOS</span>
          </Button>
        </SidebarHeader>
        <SidebarContent>
          <MainNav />
        </SidebarContent>
        <SidebarFooter>
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src="https://picsum.photos/seed/1/100/100" alt="User" />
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
                  <Button variant="ghost" className="flex items-center gap-2 justify-start">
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
    </SidebarProvider>
  );
}
