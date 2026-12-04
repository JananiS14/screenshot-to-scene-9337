import { Link, useRouterState } from "@tanstack/react-router";
import {
  BrainCircuit,
  FileText,
  GitCompareArrows,
  LayoutDashboard,
  LibraryBig,
  ScanSearch,
  Settings,
  Table2,
  X,
} from "lucide-react";
import type { ReactNode } from "react";

import { DemoTag } from "@/components/lex/kit";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { DISCLAIMER } from "@/domain/engine";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/state/store";

const NAV = [
  { title: "Dashboard", to: "/", icon: LayoutDashboard },
  { title: "Product Analyzer", to: "/product-analyzer", icon: ScanSearch },
  { title: "Conflict Matrix", to: "/conflict-matrix", icon: Table2 },
  { title: "AI Solution Architect", to: "/solution-architect", icon: BrainCircuit },
  { title: "Amendment Simulator", to: "/amendment-simulator", icon: GitCompareArrows },
  { title: "Regulatory Library", to: "/regulatory-library", icon: LibraryBig },
  { title: "Compliance Reports", to: "/compliance-reports", icon: FileText },
  { title: "Settings", to: "/settings", icon: Settings },
] as const;

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "bg-brand glow flex size-9 shrink-0 items-center justify-center rounded-xl font-display text-lg font-bold text-primary-foreground",
        className,
      )}
      aria-hidden
    >
      L
    </span>
  );
}

function AppSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link to="/" className="flex items-center gap-3 px-1 py-2" onClick={() => setOpenMobile(false)}>
          <LogoMark />
          {!collapsed && (
            <span className="min-w-0">
              <span className="block font-display text-lg font-bold tracking-wide text-foreground">
                LEXFORGE
              </span>
              <span className="block truncate text-[11px] text-muted-foreground">
                Compliance engineering
              </span>
            </span>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton asChild isActive={pathname === item.to} tooltip={item.title}>
                    <Link to={item.to} onClick={() => setOpenMobile(false)}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {!collapsed && (
        <SidebarFooter>
          <p className="rounded-xl border border-sidebar-border p-3 text-xs text-muted-foreground">
            One Product. Multiple Laws. <span className="text-brand font-semibold">Zero Blind Spots.</span>
          </p>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { amendments, clearAllAmendments, settings } = useWorkspace();
  const simulated = Object.keys(amendments).length;

  return (
    <SidebarProvider>
      <div className={cn("flex min-h-screen w-full", settings.reduceMotion && "reduce-motion")}>
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="glass sticky top-0 z-20 flex h-14 items-center gap-3 border-x-0 border-t-0 px-3 md:px-6">
            <SidebarTrigger aria-label="Toggle navigation" />
            <p className="hidden min-w-0 truncate text-sm text-muted-foreground sm:block">
              {settings.orgName}
            </p>
            <div className="ml-auto flex items-center gap-2">
              {simulated > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-risk-medium/50 bg-risk-medium/15 py-0.5 pl-2.5 pr-1 text-xs font-semibold text-risk-medium">
                  Simulation active · {simulated}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-5 text-risk-medium"
                    aria-label="Clear all simulated amendments"
                    onClick={clearAllAmendments}
                  >
                    <X />
                  </Button>
                </span>
              )}
              <DemoTag label="Demo workspace" />
            </div>
          </header>
          <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 md:px-8 md:py-8">
            {children}
          </main>
          <footer className="border-t border-border px-4 py-4 text-xs text-muted-foreground md:px-8">
            <p className="mx-auto max-w-[1500px]">
              <span className="font-semibold text-foreground">Disclaimer:</span> {DISCLAIMER}
            </p>
          </footer>
        </div>
      </div>
    </SidebarProvider>
  );
}
