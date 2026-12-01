import { FeatureGridHeading } from "./FeatureGridHeading";
import { FeatureCitationScannerCard } from "./cards/FeatureCitationScannerCard";
import { FeatureIntentScoringCard } from "./cards/FeatureIntentScoringCard";
import { FeatureMultiPlatformClusterCard } from "./cards/FeatureMultiPlatformClusterCard";
import { FeaturePlatformVoiceReplyCard } from "./cards/FeaturePlatformVoiceReplyCard";
import { FeatureAlertTimelineCard } from "./cards/FeatureAlertTimelineCard";
import { FeatureGeoSchemaBuilderCard } from "./cards/FeatureGeoSchemaBuilderCard";

export function FeatureGrid() {
  return (
    <section
      id="features"
      className="scroll-mt-16 bg-[#ededed] px-4 py-20 text-[#141416] sm:px-6"
    >
      <div className="mx-auto max-w-[1080px]">
        <FeatureGridHeading />

        {/* Clean open architectural grid directly on #ededed — no outer common container slab */}
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <FeatureCitationScannerCard />
          <FeatureIntentScoringCard />
          <FeatureMultiPlatformClusterCard />
          <FeaturePlatformVoiceReplyCard />
          <FeatureAlertTimelineCard />
          <FeatureGeoSchemaBuilderCard />
        </div>
      </div>
    </section>
  );
}
