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
  collapsible?: boolean;
}

const guideColors = {
  plum: PLUM,
  beige: BEIGE,
};

function LinkedText({ text }: { text: string }) {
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
              style={{ color: guideColors.plum }}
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
        backgroundColor: guideColors.beige,
        backgroundImage: `linear-gradient(135deg, ${guideColors.beige} 0%, ${guideColors.beige} 55%, ${guideColors.plum}20 100%)`,
        fontFamily: bodyFont,
      }}
    >
      <div className="mx-auto max-w-5xl">
        <h2
          className="mb-10 text-center text-3xl font-bold sm:mb-14 sm:text-4xl md:text-5xl"
          style={{ color: guideColors.plum, fontFamily: headingFont }}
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
                style={{ borderColor: guideColors.plum }}
              >
                {section.imageUrl && (
                  <img
                    src={section.imageUrl}
                    alt={section.title}
                    className="mb-5 max-h-96 w-full rounded-lg object-cover"
                    style={{ border: `4px solid ${guideColors.beige}` }}
                    loading="lazy"
                  />
                )}
                {section.content && (
                  <p className="whitespace-pre-wrap text-base leading-relaxed text-gray-700">
                    <LinkedText text={section.content} />
                  </p>
                )}
              </div>
            );
            const heading = collapsible ? (
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden sm:p-7">
                <h3
                  className="text-left text-xl font-semibold sm:text-2xl"
                  style={{
                    color: guideColors.plum,
                    fontFamily: headingFont,
                  }}
                >
                  {section.title}
                </h3>
                <ChevronDown
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-180"
                  style={{ color: guideColors.plum }}
                />
              </summary>
            ) : (
              <h3
                className="mb-3 text-xl font-semibold sm:text-2xl"
                style={{
                  color: guideColors.plum,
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
                style={{ borderTop: `3px solid ${guideColors.plum}` }}
              >
                {heading}
                {content}
              </details>
            ) : (
              <article
                key={section.id}
                className="border-b py-7 last:border-b-0"
                style={{ borderColor: guideColors.plum }}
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
