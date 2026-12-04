import type { ReactNode } from "react";
import { getDashboardContext, type DashboardBrand } from "@/lib/dashboard/data";
import { EmptyState } from "./ui";

/* Every dashboard page starts here: no setup, not signed in, or no product yet each get a clear
   screen instead of empty charts. */
export async function withBrand(render: (brand: DashboardBrand, email: string) => Promise<ReactNode> | ReactNode) {
  const context = await getDashboardContext();
  if (context.state === "not_configured") {
    return <EmptyState title="Not connected yet" body="This copy of CiteMerit has no database keys, so there is no data to show." />;
  }
  if (context.state === "signed_out") {
    return <EmptyState title="Sign in to see your data" body="CiteMerit is invite only for now." href="/login" cta="Sign in" />;
  }
  if (!context.brand) {
    return (
      <EmptyState
        title="Set up your product"
        body="Add your site, competitors and the questions buyers ask AI. Your first scan starts right after."
        href="/onboarding"
        cta="Set up"
      />
    );
  }
  return render(context.brand, context.email);
}
