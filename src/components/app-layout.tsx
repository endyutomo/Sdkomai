'use client';

import {
  GitCompareArrows,
  Info,
  Wrench,
  Settings,
  BookMarked,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { useEffect } from 'react';

import { Icons } from '@/components/icons';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useSettings } from '@/components/providers';
import { Skeleton } from './ui/skeleton';
import { useFirebase, initiateAnonymousSignIn } from '@/firebase';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { settings, isLoaded } = useSettings();
  const { auth, user, isUserLoading } = useFirebase();

  useEffect(() => {
    if (auth && !user && !isUserLoading) {
      initiateAnonymousSignIn(auth);
    }
  }, [auth, user, isUserLoading]);

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
            {/* Branding is now in the main header */}
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip="Informasi Produk"
                  isActive={pathname === '/'}
                >
                  <Link href="/">
                    <Info />
                    <span>Info Produk</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip="Bandingkan Produk"
                  isActive={pathname === '/compare'}
                >
                  <Link href="/compare">
                    <GitCompareArrows />
                    <span>Bandingkan Produk</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip="Solusi Teknis"
                  isActive={pathname === '/solusi'}
                >
                  <Link href="/solusi">
                    <Wrench />
                    <span>Solusi</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Katalog">
                  <Link href="https://catalogsdkom.vercel.app/" target="_blank">
                    <BookMarked />
                    <span>Katalog</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip="Pengaturan"
                  isActive={pathname === '/pengaturan'}
                >
                  <Link href="/pengaturan">
                    <Settings />
                    <span>Pengaturan</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm sm:h-16 sm:px-6">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="md:hidden" />
              <Link href="/" className="flex items-center gap-3">
                {isLoaded ? (
                  settings.logo ? (
                    <Image
                      src={settings.logo}
                      alt="Company Logo"
                      width={28}
                      height={28}
                      className="object-contain rounded-sm"
                    />
                  ) : (
                    <Icons.logo className="h-7 w-7 text-primary" />
                  )
                ) : (
                  <Skeleton className="h-7 w-7 rounded-sm" />
                )}
                <div className="flex flex-col">
                  <h1 className="text-lg font-semibold font-headline tracking-tight">
                    {isLoaded ? (
                      settings.companyName
                    ) : (
                      <Skeleton className="h-6 w-36" />
                    )}
                  </h1>
                  <p className="text-xs text-muted-foreground">Asisten</p>
                </div>
              </Link>
            </div>
          </header>
          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
