import { DitherField } from "@/components/ui/dither-field/dither-field";
import { HeroHeading } from "./HeroHeading";
import { HeroSubheading } from "./HeroSubheading";
import { HeroDomainField } from "./HeroDomainField";

export function Hero() {
  return (
    <DitherField>
      <div className="flex min-h-[calc(100svh-96px)] w-full flex-col items-center justify-center pb-[88px] pt-10 sm:min-h-[calc(100dvh-96px)]">
        <div className="mx-auto w-full max-w-[840px]">
          <HeroHeading />
          <HeroSubheading />
          <HeroDomainField />
        </div>
      </div>
    </DitherField>
  );
}
