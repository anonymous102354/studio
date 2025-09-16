
'use client';

import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { Slot } from '@radix-ui/react-slot';
import { PanelLeftOpen } from 'lucide-react';
import * as React from 'react';
import { Button } from './button';
import { ScrollArea } from './scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTrigger,
  SheetClose,
} from './sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './tooltip';

type SidebarContextValue = {
  isMobile: boolean;
  isCollapsed: boolean;
  isCollapsible: boolean;
  setIsCollapsed: (value: boolean) => void;
  isInsideSheet: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
};

const SidebarContext = React.createContext<SidebarContextValue | undefined>(
  undefined
);

export function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (context === undefined) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }
  return context;
}

export function SidebarProvider({
  children,
  isCollapsed: isCollapsedProp = false,
  isCollapsible = true,
}: React.PropsWithChildren<{
  isCollapsed?: boolean;
  isCollapsible?: boolean;
}>) {
  const isMobile = useIsMobile();
  const [isCollapsed, setIsCollapsed] = React.useState(
    isMobile ? true : isCollapsedProp
  );
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    setIsCollapsed(isMobile);
  }, [isMobile]);

  return (
    <SidebarContext.Provider
      value={{
        isMobile,
        isCollapsed,
        isCollapsible,
        setIsCollapsed,
        isInsideSheet: false,
        open,
        setOpen,
      }}
    >
      <TooltipProvider delayDuration={0}>{children}</TooltipProvider>
    </SidebarContext.Provider>
  );
}

export const Sidebar = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { isCollapsed } = useSidebar();
  return (
    <div
      ref={ref}
      data-collapsible={isCollapsed ? 'icon' : 'full'}
      className={cn(
        'hidden h-full flex-col border-r bg-background transition-all duration-300 ease-in-out md:flex',
        isCollapsed ? 'w-16' : 'w-64',
        className
      )}
      {...props}
    />
  );
});
Sidebar.displayName = 'Sidebar';

export const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { isCollapsed } = useSidebar();
  return (
    <div
      ref={ref}
      className={cn(
        'flex h-16 items-center border-b px-4',
        isCollapsed ? 'justify-center' : '',
        className
      )}
      {...props}
    />
  );
});
SidebarHeader.displayName = 'SidebarHeader';

export function SidebarContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <ScrollArea className="flex-1">
      <div className={cn('h-full px-2 py-4', className)} {...props} />
    </ScrollArea>
  );
}

export const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        'group flex h-16 items-center justify-center border-t p-2',
        className
      )}
      {...props}
    />
  );
});
SidebarFooter.displayName = 'SidebarFooter';

export const SidebarInset = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { isCollapsed, isMobile } = useSidebar();
  return (
    <div
      ref={ref}
      className={cn(
        'flex flex-col transition-all duration-300 ease-in-out',
        !isMobile && (isCollapsed ? 'md:ml-16' : 'md:ml-64'),
        className
      )}
      {...props}
    />
  );
});
SidebarInset.displayName = 'SidebarInset';

export function SidebarMenu({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('space-y-1', className)} {...props} />;
}

export function SidebarMenuItem({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('overflow-hidden rounded-md', className)} {...props} />
  );
}

export const SidebarMenuButton = React.forwardRef<
  HTMLButtonElement,
  {
    asChild?: boolean;
    isActive?: boolean;
    tooltip?: string;
  } & React.ComponentProps<typeof Button>
>(({ asChild, isActive, tooltip, ...props }, ref) => {
  const { isCollapsed, isInsideSheet, setOpen } = useSidebar();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isInsideSheet) {
      setOpen(false);
    }
    props.onClick?.(e);
  };

  const button = (
    <Button
      ref={ref}
      variant={isActive ? 'secondary' : 'ghost'}
      className={cn(
        'h-10 w-full justify-start',
        isCollapsed && 'justify-center'
      )}
      {...props}
      onClick={handleClick}
    />
  );

  if (isCollapsed && !isInsideSheet && tooltip) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent side="right">
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  const Comp = asChild ? Slot : 'div';
  return <Comp>{button}</Comp>;
});
SidebarMenuButton.displayName = 'SidebarMenuButton';

export const SidebarTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button>
>((props, ref) => (
  <SheetTrigger ref={ref} asChild {...props}>
    <Button variant="ghost" size="icon" className="md:hidden">
      <PanelLeftOpen />
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  </SheetTrigger>
));
SidebarTrigger.displayName = 'SidebarTrigger';

export const SidebarSheet = React.forwardRef<
  React.ElementRef<typeof Sheet>,
  React.ComponentProps<typeof Sheet>
>(({ ...props }, ref) => {
  const { open, setOpen } = useSidebar();
  return <Sheet ref={ref} open={open} onOpenChange={setOpen} {...props} />;
});
SidebarSheet.displayName = 'SidebarSheet';

export const SidebarSheetContent = React.forwardRef<
  React.ElementRef<typeof SheetContent>,
  React.ComponentProps<typeof SheetContent>
>((props, ref) => {
  const { isMobile } = useSidebar();

  return (
    <SheetContent ref={ref} side="left" className={cn(props.className, 'p-0')}>
      <SidebarContext.Provider
        value={{
          isMobile,
          isCollapsed: false,
          isCollapsible: false,
          setIsCollapsed: () => {},
          isInsideSheet: true,
          open: true,
          setOpen: () => {},
        }}
      >
        {props.children}
      </SidebarContext.Provider>
    </SheetContent>
  );
});
SidebarSheetContent.displayName = 'SidebarSheetContent';

export { SheetClose as SidebarClose };
