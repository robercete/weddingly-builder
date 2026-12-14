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
}

const guideColors = {
  talavera: '#1C5D79',
  ivory: '#F6F2E8',
  olive: '#697653',
  gold: '#C6A15B',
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
              style={{ color: guideColors.olive }}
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
}: GuestTravelGuideSectionProps) {
  const visibleSections = sections.filter(
    (section) => section.content?.trim() || section.imageUrl,
  );

  if (visibleSections.length === 0) return null;

  return (
    <section
      className="px-4 py-16 sm:py-20"
      style={{ backgroundColor: guideColors.ivory, fontFamily: bodyFont }}
    >
      <div className="mx-auto max-w-5xl">
        <h2
          className="mb-10 text-center text-3xl font-bold sm:mb-14 sm:text-4xl md:text-5xl"
          style={{ color: guideColors.talavera, fontFamily: headingFont }}
        >
          {title}
        </h2>

        <div className="space-y-6">
          {visibleSections.map((section) => (
            <article
              key={section.id}
              className="overflow-hidden rounded-xl bg-white shadow-sm"
              style={{ borderTop: `3px solid ${guideColors.talavera}` }}
            >
              {section.imageUrl && (
                <img
                  src={section.imageUrl}
                  alt={section.title}
                  className="max-h-96 w-full object-cover"
                  loading="lazy"
                />
              )}
              <div className="p-5 sm:p-7">
                <h3
                  className="mb-3 border-b pb-3 text-xl font-semibold sm:text-2xl"
                  style={{
                    color: guideColors.talavera,
                    borderColor: guideColors.gold,
                    fontFamily: headingFont,
                  }}
                >
                  {section.title}
                </h3>
                {section.content && (
                  <p className="whitespace-pre-wrap text-base leading-relaxed text-gray-700">
                    <LinkedText text={section.content} />
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
