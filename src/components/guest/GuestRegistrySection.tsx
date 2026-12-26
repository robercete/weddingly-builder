import { useGuestLanguage } from './GuestLanguageContext';

interface RegistrySectionProps {
  registryTitle?: string;
  registryText?: string;
  primaryColor?: string;
  headingFont?: string;
  bodyFont?: string;
}

export function GuestRegistrySection({
  registryTitle = 'Gift Registry',
  registryText,
  primaryColor = '#e4b6c6',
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
        backgroundColor: `${primaryColor}08`,
      }}
    >
      <div className="mx-auto max-w-3xl">
        <h2
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-12 sm:mb-16"
          style={{
            fontFamily: headingFont,
            color: '#333',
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
