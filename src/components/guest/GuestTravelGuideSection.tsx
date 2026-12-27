import { ChevronDown } from 'lucide-react';
import { BEIGE, PLUM } from './theme';

interface GuideSection {
  id: string;
  title: string;
  content?: string | null;
  imageUrl?: string | null;
}

interface GuestTravelGuideSectionProps {
  title: string;
  sections: GuideSection[];
  headingFont: string;
  bodyFont: string;
  accentColor?: string;
  frameColor?: string;
  collapsible?: boolean;
}

function LinkedText({
  text,
  accentColor,
}: {
  text: string;
  accentColor: string;
}) {
  return (
    <>
      {text.split(/(https?:\/\/[^\s]+)/g).map((part, index) => {
        if (!part.startsWith('http://') && !part.startsWith('https://')) {
          return <span key={index}>{part}</span>;
        }

        const trailingPunctuation = part.match(/[.,!?;:)\]}]+$/)?.[0] || '';
        const url = part.slice(0, part.length - trailingPunctuation.length);

        return (
          <span key={index}>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
              style={{ color: accentColor }}
            >
              {url}
            </a>
            {trailingPunctuation}
          </span>
        );
      })}
    </>
  );
}

export function GuestTravelGuideSection({
  title,
  sections,
  headingFont,
  bodyFont,
  accentColor = PLUM,
  frameColor = BEIGE,
  collapsible = true,
}: GuestTravelGuideSectionProps) {
  const visibleSections = sections.filter(
    (section) => section.content?.trim() || section.imageUrl,
  );

  if (visibleSections.length === 0) return null;

  return (
    <section
      className="px-4 py-16 sm:py-20"
      style={{
        backgroundColor: 'transparent',
        fontFamily: bodyFont,
      }}
    >
      <div className="mx-auto max-w-5xl">
        <h2
          className="mb-10 text-center text-3xl font-bold sm:mb-14 sm:text-4xl md:text-5xl"
          style={{ color: accentColor, fontFamily: headingFont }}
        >
          {title}
        </h2>

        <div className="space-y-3">
          {visibleSections.map((section) => {
            const content = (
              <div
                className={
                  collapsible
                    ? 'border-t px-5 pb-5 pt-4 sm:px-7 sm:pb-7'
                    : 'pb-7'
                }
                style={{ borderColor: accentColor }}
              >
                {section.imageUrl && (
                  <img
                    src={section.imageUrl}
                    alt={section.title}
                    className="mb-5 max-h-96 w-full rounded-lg object-cover"
                    style={{ border: `4px solid ${frameColor}` }}
                    loading="lazy"
                  />
                )}
                {section.content && (
                  <p className="whitespace-pre-wrap text-base leading-relaxed text-gray-700">
                    <LinkedText text={section.content} accentColor={accentColor} />
                  </p>
                )}
              </div>
            );
            const shouldHideHeading =
              !collapsible &&
              section.title.trim().toLocaleLowerCase() ===
                title.trim().toLocaleLowerCase();
            const heading = shouldHideHeading ? null : collapsible ? (
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden sm:p-7">
                <h3
                  className="text-left text-xl font-semibold sm:text-2xl"
                  style={{
                    color: accentColor,
                    fontFamily: headingFont,
                  }}
                >
                  {section.title}
                </h3>
                <ChevronDown
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-180"
                  style={{ color: accentColor }}
                />
              </summary>
            ) : (
              <h3
                className="mb-3 text-xl font-semibold sm:text-2xl"
                style={{
                  color: accentColor,
                  fontFamily: headingFont,
                }}
              >
                {section.title}
              </h3>
            );

            return collapsible ? (
              <details
                key={section.id}
                className="group overflow-hidden rounded-xl shadow-sm"
                style={{ borderTop: `3px solid ${accentColor}` }}
              >
                {heading}
                {content}
              </details>
            ) : (
              <article
                key={section.id}
                className="border-b py-7 last:border-b-0"
                style={{ borderColor: accentColor }}
              >
                {heading}
                {content}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
