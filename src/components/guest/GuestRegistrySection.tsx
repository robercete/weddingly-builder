import { useGuestLanguage } from './GuestLanguageContext';
import { PLUM } from './theme';

interface RegistrySectionProps {
  registryTitle?: string;
  registryText?: string;
  accentColor?: string;
  headingFont?: string;
  bodyFont?: string;
}

export function GuestRegistrySection({
  registryTitle = 'Gift Registry',
  registryText,
  accentColor = PLUM,
  headingFont = 'Playfair Display',
  bodyFont = 'Lato',
}: RegistrySectionProps) {
  const { language, copy } = useGuestLanguage();
  if (!registryText) return null;
  const title =
    language === 'es' && registryTitle === 'Gift Registry'
      ? copy.giftRegistry
      : registryTitle;

  return (
    <section
      className="py-16 px-4 sm:py-16"
      style={{
        fontFamily: bodyFont,
        backgroundColor: 'transparent',
      }}
    >
      <div className="mx-auto max-w-3xl">
        <h2
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-12 sm:mb-16"
          style={{
            fontFamily: headingFont,
            color: accentColor,
          }}
        >
          {title}
        </h2>

        <p
          className="whitespace-pre-wrap text-center text-base leading-relaxed text-gray-700 sm:text-lg"
          style={{ fontFamily: bodyFont }}
        >
          {registryText}
        </p>
      </div>
    </section>
  );
}
