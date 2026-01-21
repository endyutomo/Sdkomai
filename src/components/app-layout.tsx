'use client';

import { GitCompareArrows, Info, Wrench, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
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

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { settings, isLoaded } = useSettings();

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 shrink-0"
                asChild
              >
                <Link href="/">
                  {isLoaded ? (
                    settings.logo ? (
                      <Image
                        src={settings.logo}
                        alt="Company Logo"
                        width={24}
                        height={24}
                        className="object-contain rounded-sm"
                      />
                    ) : (
                      <Icons.logo className="h-6 w-6 text-primary" />
                    )
                  ) : (
                    <Skeleton className="h-6 w-6 rounded-sm" />
                  )}
                </Link>
              </Button>
              <div className="flex flex-col">
                <h2 className="text-lg font-semibold font-headline tracking-tight">
                  {isLoaded ? (
                    settings.companyName
                  ) : (
                    <Skeleton className="h-6 w-36" />
                  )}
                </h2>
                <p className="text-xs text-muted-foreground">Asisten</p>
              </div>
            </div>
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
          <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:h-16 sm:px-6">
            <SidebarTrigger className="md:hidden" />
          </header>
          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
