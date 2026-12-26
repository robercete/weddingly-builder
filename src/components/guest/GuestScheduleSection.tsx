interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  description?: string | null;
}

interface GuestScheduleSectionProps {
  title: string;
  items: ScheduleItem[];
  primaryColor: string;
  secondaryColor: string;
  headingFont: string;
  bodyFont: string;
}

export function GuestScheduleSection({
  title,
  items,
  primaryColor,
  secondaryColor,
  headingFont,
  bodyFont,
}: GuestScheduleSectionProps) {
  if (!items.length) return null;

  return (
    <section
      className="px-4 py-16 sm:py-20"
      style={{
        backgroundColor: `${primaryColor}12`,
        fontFamily: bodyFont,
      }}
    >
      <div className="mx-auto max-w-5xl">
        <h2
          className="mb-10 text-center text-3xl font-semibold sm:mb-14 sm:text-4xl md:text-5xl"
          style={{ color: '#333', fontFamily: headingFont }}
        >
          {title}
        </h2>
        <div>
          {items.map((item) => (
            <article
              key={item.id}
              className="grid gap-3 border-b py-6 last:border-b-0 sm:grid-cols-[140px_1fr] sm:gap-7 sm:py-8"
              style={{ borderColor: `${secondaryColor}80` }}
            >
              <p
                className="text-sm font-medium tabular-nums sm:pt-1 sm:text-base"
                style={{ color: secondaryColor }}
              >
                {item.time}
              </p>
              <div>
                <h3
                  className="text-xl font-medium sm:text-2xl"
                  style={{ color: '#333', fontFamily: headingFont }}
                >
                  {item.title}
                </h3>
                {item.description?.trim() && (
                  <p className="mt-2 whitespace-pre-wrap text-base leading-relaxed text-gray-600 sm:text-lg">
                    {item.description}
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
