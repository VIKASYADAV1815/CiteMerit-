import { DitherField } from "@/components/ui/dither-field/dither-field";
import { HeroHeading } from "./HeroHeading";
import { HeroSubheading } from "./HeroSubheading";
import { HeroDomainField } from "./HeroDomainField";

export function Hero() {
  return (
    <DitherField>
      <div className="flex min-h-0 w-full flex-col items-center justify-center pb-2 pt-2 sm:min-h-[calc(100dvh-96px)] sm:pb-[88px] sm:pt-10">
        <div className="mx-auto w-full max-w-[840px]">
          <HeroHeading />
          <HeroSubheading />
          <HeroDomainField />
        </div>
      </div>
    </DitherField>
  );
}
