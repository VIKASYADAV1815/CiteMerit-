import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { enabledEngines } from "@/lib/scan/engines";
import { getDashboardContext, loadLatestScan } from "@/lib/dashboard/data";

export const metadata: Metadata = {
  title: "Dashboard | CiteMerit",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const context = await getDashboardContext();
  const brand = context.state === "ready" ? context.brand : null;
  const scan = brand ? await loadLatestScan(brand.id) : null;
  const total = scan ? scan.tasks.queued + scan.tasks.running + scan.tasks.done + scan.tasks.failed : 0;

  return (
    <DashboardShell
      email={context.state === "ready" ? context.email : null}
      brand={brand ? { id: brand.id, name: brand.name, domain: brand.domain } : null}
      scan={scan ? { status: scan.status, done: scan.tasks.done + scan.tasks.failed, total, finishedAt: scan.finishedAt, scanId: scan.id } : null}
      engines={enabledEngines().map((e) => e.label)}
    >
      {children}
    </DashboardShell>
  );
}
