import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import type { LandingCoverBook } from "@/lib/landing-covers";
import { PLANS } from "@/lib/constants";
import { HeroComposer } from "@/components/marketing/home/hero-composer";
import { HeroCovers } from "@/components/marketing/home/hero-covers";

const HEADLINE = ["From", "one", "idea", "to", "a", "finished", "book."];
const ACCENT_WORD = "finished";

const delay = (i: number) => ({ "--i": i }) as CSSProperties;

const TRUST_POINTS = [
  "You keep the rights to your book",
  "Export to PDF and EPUB",
  "Audiobook narration built in",
];

export function HomeHero({ covers }: { covers: LandingCoverBook[] }) {
  return (
    <section className="hero-glow px-6 pb-20 pt-[112px] md:pb-28 md:pt-[148px]">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
        <div className="min-w-0 max-w-[600px]">
          {/* The eyebrow lives inside the h1 so the primary keyword is in the heading. */}
          <h1>
            <span className="home-eyebrow home-rise block">AI book generator</span>
            <span className="home-serif mt-5 block text-[52px] leading-[0.96] text-[#0a2540] sm:text-[68px] lg:text-[84px]">
              {HEADLINE.map((word, i) => (
                <span key={word}>
                  <span
                    className={
                      word === ACCENT_WORD
                        ? "home-word italic text-[#635bff]"
                        : "home-word"
                    }
                    style={delay(i)}
                  >
                    {word}
                  </span>{" "}
                </span>
              ))}
            </span>
          </h1>
          <p
            className="home-rise mt-6 max-w-[500px] text-[17px] leading-relaxed text-[#425466]"
            style={delay(6)}
          >
            Describe your story in one sentence. BookAI outlines every chapter,
            writes the full manuscript, designs the cover and narrates the
            audiobook. Export it and publish it under your name.
          </p>
          <div className="home-rise mt-9" style={delay(8)}>
            <HeroComposer />
            <p className="mt-3 px-1 text-[13px] text-[#697386]">
              Free plan. Write your first {PLANS.FREE.pagesLimit} pages today.
              No credit card needed.
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 px-1 text-[13px] text-[#425466]">
              {TRUST_POINTS.map((point) => (
                <li key={point} className="inline-flex items-center gap-1.5">
                  <Check aria-hidden className="h-3.5 w-3.5 text-[#0e6245]" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {covers.length > 0 && <HeroCovers covers={covers} />}
      </div>
    </section>
  );
}
