import type { Metadata } from "next";
import { GeoStudioView } from "@/components/dashboard/GeoStudioView";

export const metadata: Metadata = {
  title: "GEO Page & Schema Studio — CiteMerit",
  description:
    "Generate structured YourBrand vs Competitor pages with FAQPage and SoftwareApplication JSON-LD schema.",
};

export default function DashboardGeoPagesPage() {
  return <GeoStudioView />;
}
