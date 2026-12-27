import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { AlertCircle, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PasswordPrompt } from './PasswordPrompt';
import { EnvelopeInvitation } from './EnvelopeInvitation';
import { GuestHeroSection } from './GuestHeroSection';
import { GuestEventsSection } from './GuestEventsSection';
import { GuestStorySection } from './GuestStorySection';
import { GuestGallerySection } from './GuestGallerySection';
import { GuestRegistrySection } from './GuestRegistrySection';
import { GuestTravelGuideSection } from './GuestTravelGuideSection';
import { RSVPForm } from './RSVPForm';
import { FloatingDecorations } from './decorations/FloatingDecorations';
import { CornerDecorations } from './decorations/CornerDecorations';
import { SectionDivider } from './decorations/SectionDivider';
import { MusicPlayer } from './MusicPlayer';
import { downloadTravelGuidePdf } from '../../lib/travelGuidePdf';
import {
  GuestLanguageProvider,
  guestCopy,
  type GuestLanguage,
} from './GuestLanguageContext';
import {
  DEFAULT_THEME,
  normalizeBorderWidth,
  normalizeHexColor,
} from './theme';

function LanguageSelector({
  language,
  onChange,
  accentColor,
}: {
  language: GuestLanguage;
  onChange: (language: GuestLanguage) => void;
  accentColor: string;
}) {
  return (
    <nav
      aria-label={guestCopy[language].language}
      className="fixed top-4 right-4 z-[10000] flex gap-1 rounded-full bg-white/95 p-1 shadow-lg"
    >
      {(['es', 'en'] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={language === option}
          onClick={() => onChange(option)}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
            language === option ? 'text-white' : 'hover:bg-white/70'
          }`}
          style={{
            backgroundColor: language === option ? accentColor : 'transparent',
            color: language === option ? '#ffffff' : accentColor,
          }}
        >
          {option === 'es' ? 'Español' : 'English'}
        </button>
      ))}
    </nav>
  );
}

interface WeddingSite {
  id: string;
  slug: string;
  isPublished: boolean;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  envelopeColor?: string | null;
  envelopeCardColor?: string | null;
  envelopeBorderWidth?: number | null;
  contentColor?: string | null;
  backgroundColor?: string | null;
  backgroundGradientColor?: string | null;
  photoFrameColor?: string | null;
  headingFont: string;
  bodyFont: string;
  heroEnabled: boolean;
  brideName?: string;
  groomName?: string;
  weddingDate?: string;
  heroImageUrl?: string;
  eventDate?: string | null;
  eventLocation?: string | null;
  eventLocationEn?: string | null;
  eventAddress?: string | null;
  storyEnabled: boolean;
  storyTitle: string;
  storyTitleEn?: string | null;
  storyText?: string;
  storyTextEn?: string | null;
  storyImage1Url?: string;
  storyImage2Url?: string;
  galleryEnabled: boolean;
  galleryTitle: string;
  galleryTitleEn?: string | null;
  galleryImages: string[];
  registryEnabled: boolean;
  registryTitle: string;
  registryTitleEn?: string | null;
  registryText?: string;
  registryTextEn?: string | null;
  scheduleEnabled?: boolean;
  scheduleTitle?: string;
  scheduleTitleEn?: string | null;
  scheduleItems?: Array<{
    id: string;
    time: string;
    title: string;
    titleEn?: string | null;
    description?: string | null;
    descriptionEn?: string | null;
  }>;
  guideEnabled: boolean;
  guideTitle: string;
  guideTitleEn?: string | null;
  guideSections?: Array<{
    id: string;
    title: string;
    titleEn?: string | null;
    content?: string | null;
    contentEn?: string | null;
    imageUrl?: string | null;
  }>;
  musicEnabled: boolean;
  musicUrl?: string;
  musicTitle?: string;
  musicArtist?: string;
  events: Array<{
    id: string;
    title: string;
    titleEn?: string | null;
    date: string;
    time: string;
    location: string;
    locationEn?: string | null;
    address: string;
  }>;
}

interface GuestPageProps {
  slug: string;
  view?: 'invitation' | 'guide';
}

export default function GuestPage({
  slug,
  view = 'invitation',
}: GuestPageProps) {
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<GuestLanguage>('es');
  const [error, setError] = useState<string | null>(null);
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(
    null,
  );
  const [weddingSite, setWeddingSite] = useState<WeddingSite | null>(
    null,
  );
  const [guestName, setGuestName] = useState<string | null>(null);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const copy = guestCopy[language];

  const handleEnvelopeOpen = () => {
    setEnvelopeOpened(true);
    // Trigger music playback on user interaction
    if ((window as any).playWeddingMusic) {
      (window as any).playWeddingMusic();
    }
  };

  // Scroll animation component
  const ScrollAnimationWrapper = ({
    children,
    delay = 0,
  }: {
    children: React.ReactNode;
    delay?: number;
  }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, {
      once: true,
      margin: '-100px',
    });

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 50 }}
        animate={
          isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }
        }
        transition={{ duration: 0.8, delay }}
      >
        {children}
      </motion.div>
    );
  };

  useEffect(() => {
    // Get guest name from URL parameter
    const params = new URLSearchParams(window.location.search);
    const toParam = params.get('to');
    if (toParam) {
      setGuestName(toParam);
    }
    const languageParam = params.get('lang');
    if (languageParam === 'es' || languageParam === 'en') {
      setLanguage(languageParam);
    }

    fetchWeddingSite();
  }, [slug]);

  const fetchWeddingSite = async () => {
    try {
      const response = await fetch(`/api/wedding/${slug}`);
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          setError(copy.notFound);
        } else if (response.status === 403) {
          setError(copy.notPublished);
        } else {
          setError(data.error || copy.loadError);
        }
        setLoading(false);
        return;
      }

      if (data.hasPassword) {
        setRequiresPassword(true);
        setLoading(false);
      } else {
        setWeddingSite(data.weddingSite);
        setLoading(false);
      }
    } catch (err) {
      setError(copy.loadError);
      setLoading(false);
    }
  };

  const handleLanguageChange = (targetLanguage: GuestLanguage) => {
    setLanguage(targetLanguage);
  };

  const handlePasswordSubmit = async (password: string) => {
    try {
      const response = await fetch(`/api/wedding/${slug}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setPasswordError(data.error || copy.incorrectPassword);
        return;
      }

      setWeddingSite(data.weddingSite);
      setRequiresPassword(false);
      setPasswordError(null);
    } catch (err) {
      setPasswordError(copy.passwordVerificationFailed);
    }
  };

  if (loading) {
    return (
      <GuestLanguageProvider language={language}>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <Loader2
              className="w-9 h-9 mx-auto mb-4 animate-spin text-gray-500"
              aria-hidden="true"
            />
            <p className="text-gray-600">{copy.loading}</p>
          </div>
        </div>
      </GuestLanguageProvider>
    );
  }

  if (error) {
    return (
      <GuestLanguageProvider language={language}>
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="text-center max-w-md">
            <AlertCircle
              className="w-12 h-12 mx-auto mb-4 text-gray-500"
              aria-hidden="true"
            />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {copy.errorTitle}
            </h1>
            <p className="text-gray-600">{error}</p>
          </div>
        </div>
      </GuestLanguageProvider>
    );
  }

  if (requiresPassword) {
    return (
      <GuestLanguageProvider language={language}>
        <LanguageSelector
          language={language}
          onChange={handleLanguageChange}
          accentColor={DEFAULT_THEME.contentColor}
        />
        <PasswordPrompt
          onSubmit={handlePasswordSubmit}
          error={passwordError || undefined}
          primaryColor={DEFAULT_THEME.contentColor}
          headingFont={weddingSite?.headingFont}
        />
      </GuestLanguageProvider>
    );
  }

  if (!weddingSite) {
    return null;
  }

  const theme = {
    envelopeColor: normalizeHexColor(
      weddingSite.envelopeColor,
      DEFAULT_THEME.envelopeColor,
    ),
    envelopeCardColor: normalizeHexColor(
      weddingSite.envelopeCardColor,
      DEFAULT_THEME.envelopeCardColor,
    ),
    envelopeBorderWidth: normalizeBorderWidth(
      weddingSite.envelopeBorderWidth,
      DEFAULT_THEME.envelopeBorderWidth,
    ),
    contentColor: normalizeHexColor(
      weddingSite.contentColor,
      DEFAULT_THEME.contentColor,
    ),
    backgroundColor: normalizeHexColor(
      weddingSite.backgroundColor,
      DEFAULT_THEME.backgroundColor,
    ),
    backgroundGradientColor: normalizeHexColor(
      weddingSite.backgroundGradientColor,
      DEFAULT_THEME.backgroundGradientColor,
    ),
    photoFrameColor: normalizeHexColor(
      weddingSite.photoFrameColor,
      DEFAULT_THEME.photoFrameColor,
    ),
  };

  const displayedSite =
    language === 'en'
      ? {
          ...weddingSite,
          eventLocation:
            weddingSite.eventLocationEn?.trim() || weddingSite.eventLocation,
          storyTitle:
            weddingSite.storyTitleEn?.trim() || weddingSite.storyTitle,
          storyText:
            weddingSite.storyTextEn?.trim() || weddingSite.storyText,
          galleryTitle:
            weddingSite.galleryTitleEn?.trim() ||
            weddingSite.galleryTitle,
          registryTitle:
            weddingSite.registryTitleEn?.trim() ||
            weddingSite.registryTitle,
          registryText:
            weddingSite.registryTextEn?.trim() ||
            weddingSite.registryText,
          scheduleTitle:
            weddingSite.scheduleTitleEn?.trim() ||
            weddingSite.scheduleTitle ||
            'Programa',
          scheduleItems: (weddingSite.scheduleItems || []).map((item) => ({
            ...item,
            title: item.titleEn?.trim() || item.title,
            description:
              item.descriptionEn?.trim() || item.description,
          })),
          guideTitle:
            weddingSite.guideTitleEn?.trim() || weddingSite.guideTitle,
          guideSections: weddingSite.guideSections?.map((section) => ({
            ...section,
            title: section.titleEn?.trim() || section.title,
            content: section.contentEn?.trim() || section.content,
          })),
          events: weddingSite.events.map((event) => {
            return {
              ...event,
              title: event.titleEn?.trim() || event.title,
              location: event.locationEn?.trim() || event.location,
            };
          }),
        }
      : weddingSite;
  const ceremonyEvent = displayedSite.events.find((event) =>
    /ceremon/i.test(`${event.title} ${event.titleEn || ''}`),
  );
  const ceremonyScheduleItem =
    displayedSite.scheduleItems?.find((item) =>
      /ceremon/i.test(`${item.title} ${item.titleEn || ''}`),
    ) || displayedSite.scheduleItems?.[0];
  const sharedEventDate =
    displayedSite.eventDate ?? ceremonyEvent?.date ?? displayedSite.weddingDate;
  const sharedEventLocation =
    displayedSite.eventLocation?.trim() ||
    ceremonyEvent?.location ||
    displayedSite.events[0]?.location;
  const sharedEventAddress =
    displayedSite.eventAddress?.trim() ||
    ceremonyEvent?.address ||
    displayedSite.events[0]?.address;
  const countdownTime = ceremonyScheduleItem?.time || ceremonyEvent?.time;
  const shouldShowEvents =
    (displayedSite.scheduleEnabled ?? true) &&
    (Boolean(sharedEventDate) ||
      Boolean(sharedEventLocation) ||
      (displayedSite.scheduleItems?.length ?? 0) > 0 ||
      displayedSite.events.length > 0);
  const hasGuideContent =
    displayedSite.guideEnabled &&
    displayedSite.guideSections?.some(
      (section) => section.content?.trim() || section.imageUrl,
    );
  const visibleGuideSections =
    displayedSite.guideSections?.filter(
      (section) => section.content?.trim() || section.imageUrl,
    ) || [];
  const normalizeTitle = (title: string) =>
    title
      .trim()
      .toLocaleLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  const weddingDetailsSection = visibleGuideSections.find((section) =>
    [section.title, section.titleEn || ''].some((title) =>
      ['todo sobre la boda', 'wedding details'].includes(
        normalizeTitle(title),
      ),
    ),
  );
  const homeGuideSectionIds = new Set(
    weddingDetailsSection ? [weddingDetailsSection.id] : [],
  );
  const travelGuideSections = visibleGuideSections.filter(
    (section) => !homeGuideSectionIds.has(section.id),
  );
  const routeQuery = new URLSearchParams({ lang: language });
  if (guestName) routeQuery.set('to', guestName);
  const invitationHref = `/${slug}?${routeQuery.toString()}`;
  const travelGuideHref = `/${slug}/guia?${routeQuery.toString()}`;

  const handleGuidePdfDownload = async () => {
    setIsGeneratingPdf(true);
    try {
      await downloadTravelGuidePdf(
        displayedSite.guideTitle,
        travelGuideSections,
        language,
      );
      toast.success(copy.guidePdfDownloadSuccess);
    } catch (error) {
      console.error('Failed to generate travel guide PDF:', error);
      toast.error(copy.guidePdfDownloadError);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  if (view === 'guide') {
    return (
      <GuestLanguageProvider language={language}>
        <LanguageSelector
          language={language}
          onChange={handleLanguageChange}
          accentColor={theme.contentColor}
        />
        <main
          className="relative min-h-screen px-4 py-20"
          style={{
            backgroundColor: theme.backgroundColor,
            backgroundImage: `linear-gradient(135deg, ${theme.backgroundColor} 0%, ${theme.backgroundColor} 62%, ${theme.backgroundGradientColor}20 100%)`,
            fontFamily: displayedSite.bodyFont,
          }}
        >
          <FloatingDecorations
            primaryColor={theme.backgroundGradientColor}
            secondaryColor={theme.backgroundGradientColor}
            accentColor={theme.backgroundGradientColor}
          />
          <div className="relative z-10">
            <div className="mx-auto mb-6 flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <a
                href={invitationHref}
                className="font-medium underline underline-offset-4"
                style={{ color: theme.contentColor }}
              >
                ← {copy.backToInvitation}
              </a>
              {hasGuideContent && travelGuideSections.length > 0 && (
                <button
                  type="button"
                  onClick={handleGuidePdfDownload}
                  disabled={isGeneratingPdf}
                  aria-busy={isGeneratingPdf}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-semibold text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
                  style={{ backgroundColor: theme.contentColor }}
                >
                  <Download aria-hidden="true" className="h-4 w-4" />
                  {isGeneratingPdf
                    ? copy.generatingGuidePdf
                    : copy.downloadGuidePdf}
                </button>
              )}
            </div>
            {hasGuideContent && travelGuideSections.length > 0 ? (
              <GuestTravelGuideSection
                title={copy.forTravelers}
                sections={travelGuideSections}
                headingFont={displayedSite.headingFont}
                bodyFont={displayedSite.bodyFont}
                accentColor={theme.contentColor}
                frameColor={theme.photoFrameColor}
              />
            ) : (
              <p className="mx-auto max-w-5xl text-center text-gray-700">
                {copy.guideNoContent}
              </p>
            )}
          </div>
        </main>
      </GuestLanguageProvider>
    );
  }

  return (
    <GuestLanguageProvider language={language}>
      <LanguageSelector
        language={language}
        onChange={handleLanguageChange}
        accentColor={theme.contentColor}
      />
      {/* Music Player - Always shown if enabled */}
      {displayedSite.musicEnabled && displayedSite.musicUrl && (
        <MusicPlayer
          musicUrl={displayedSite.musicUrl}
          musicTitle={displayedSite.musicTitle}
          musicArtist={displayedSite.musicArtist}
          primaryColor={theme.contentColor}
          backgroundColor={theme.backgroundColor}
          onUserInteraction={handleEnvelopeOpen}
        />
      )}

      {/* Envelope Animation */}
      <AnimatePresence>
        {!envelopeOpened && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.8 }}
          >
            <EnvelopeInvitation
              guestName={guestName || undefined}
              primaryColor={theme.envelopeColor}
              cardColor={theme.envelopeCardColor}
              borderWidth={theme.envelopeBorderWidth}
              secondaryColor={theme.backgroundColor}
              gradientColor={theme.backgroundGradientColor}
              headingFont={displayedSite.headingFont}
              onOpen={handleEnvelopeOpen}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      {envelopeOpened && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="relative"
          style={{
            fontFamily: displayedSite.bodyFont,
            backgroundColor: theme.backgroundColor,
            backgroundImage: `linear-gradient(135deg, ${theme.backgroundColor} 0%, ${theme.backgroundColor} 48%, ${theme.backgroundGradientColor}20 100%)`,
          }}
        >
          {/* Floating Decorations */}
          <FloatingDecorations
            primaryColor={theme.backgroundGradientColor}
            secondaryColor={theme.backgroundGradientColor}
            accentColor={theme.backgroundGradientColor}
          />

          {/* Content with higher z-index */}
          <div className="relative z-10">
            {/* Hero Section */}
            {displayedSite.heroEnabled && (
              <ScrollAnimationWrapper delay={0.2}>
                <GuestHeroSection
                  weddingDate={sharedEventDate}
                  countdownDate={sharedEventDate}
                  countdownTime={countdownTime}
                  calendarTitle={`${copy.weddingCalendarTitle}${
                    displayedSite.brideName || displayedSite.groomName
                      ? `: ${[displayedSite.brideName, displayedSite.groomName].filter(Boolean).join(' & ')}`
                      : ''
                  }`}
                  calendarLocation={sharedEventAddress || sharedEventLocation}
                  calendarDescription={copy.weddingCalendarDescription}
                  calendarUid={displayedSite.slug}
                  heroImageUrl={displayedSite.heroImageUrl}
                  primaryColor={theme.contentColor}
                  backgroundColor={theme.backgroundColor}
                  gradientColor={theme.backgroundGradientColor}
                  headingFont={displayedSite.headingFont}
                  guestName={guestName || undefined}
                />
              </ScrollAnimationWrapper>
            )}
            {/* Story */}
            {displayedSite.storyEnabled && (
              <>
                <SectionDivider
                  primaryColor={theme.contentColor}
                  accentColor={theme.contentColor}
                />
                <ScrollAnimationWrapper>
                  <GuestStorySection
                    storyTitle={displayedSite.storyTitle}
                    storyText={displayedSite.storyText}
                    storyImage1Url={displayedSite.storyImage1Url}
                    storyImage2Url={displayedSite.storyImage2Url}
                    primaryColor={theme.photoFrameColor}
                    accentColor={theme.contentColor}
                    headingFont={displayedSite.headingFont}
                    bodyFont={displayedSite.bodyFont}
                  />
                </ScrollAnimationWrapper>
              </>
            )}

            {/* When & Where */}
            {shouldShowEvents && (
              <>
                <SectionDivider
                  primaryColor={theme.contentColor}
                  accentColor={theme.contentColor}
                />
                <ScrollAnimationWrapper>
                  <GuestEventsSection
                    events={displayedSite.events}
                    scheduleItems={displayedSite.scheduleItems || []}
                    date={sharedEventDate}
                    location={sharedEventLocation}
                    address={sharedEventAddress}
                    primaryColor={theme.contentColor}
                    secondaryColor={theme.contentColor}
                    headingFont={displayedSite.headingFont}
                    bodyFont={displayedSite.bodyFont}
                  />
                </ScrollAnimationWrapper>
              </>
            )}

            {/* Wedding details */}
            {hasGuideContent && weddingDetailsSection && (
              <>
                <SectionDivider
                  primaryColor={theme.contentColor}
                  accentColor={theme.contentColor}
                />
                <ScrollAnimationWrapper>
                  <GuestTravelGuideSection
                    title={weddingDetailsSection.title}
                    sections={[weddingDetailsSection]}
                    headingFont={displayedSite.headingFont}
                    bodyFont={displayedSite.bodyFont}
                    accentColor={theme.contentColor}
                    frameColor={theme.photoFrameColor}
                    collapsible={false}
                  />
                </ScrollAnimationWrapper>
              </>
            )}

            {/* Travel guide */}
            {hasGuideContent && travelGuideSections.length > 0 && (
              <>
                <SectionDivider
                  primaryColor={theme.contentColor}
                  accentColor={theme.contentColor}
                />
                <section
                  className="px-4 py-14 text-center"
                  style={{ backgroundColor: 'transparent' }}
                >
                  <div className="mx-auto max-w-4xl">
                    <h2
                      className="mb-6 text-3xl font-bold sm:text-4xl"
                      style={{
                        color: theme.contentColor,
                        fontFamily: displayedSite.headingFont,
                      }}
                    >
                      {copy.forTravelers}
                    </h2>
                    <a
                      href={travelGuideHref}
                      className="inline-flex items-center justify-center rounded-full px-6 py-3 font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
                      style={{ backgroundColor: theme.contentColor }}
                    >
                      {copy.travelGuideLink}
                    </a>
                  </div>
                </section>
              </>
            )}

            {/* Gifts */}
            {displayedSite.registryEnabled && (
              <>
                <SectionDivider
                  primaryColor={theme.contentColor}
                  accentColor={theme.contentColor}
                />
                <ScrollAnimationWrapper>
                  <GuestRegistrySection
                    registryTitle={displayedSite.registryTitle}
                    registryText={displayedSite.registryText}
                    accentColor={theme.contentColor}
                    headingFont={displayedSite.headingFont}
                    bodyFont={displayedSite.bodyFont}
                  />
                </ScrollAnimationWrapper>
              </>
            )}

            {/* Optional gallery */}
            {displayedSite.galleryEnabled && (
              <>
                <SectionDivider
                  primaryColor={theme.contentColor}
                  accentColor={theme.contentColor}
                />
                <ScrollAnimationWrapper>
                  <GuestGallerySection
                    galleryTitle={displayedSite.galleryTitle}
                    galleryImages={displayedSite.galleryImages}
                    accentColor={theme.contentColor}
                    frameColor={theme.photoFrameColor}
                    headingFont={displayedSite.headingFont}
                  />
                </ScrollAnimationWrapper>
              </>
            )}

            {/* RSVP */}
            <SectionDivider
              primaryColor={theme.contentColor}
              accentColor={theme.contentColor}
            />
            <ScrollAnimationWrapper>
              <section
                className="relative overflow-hidden px-4 py-16 sm:py-16"
                style={{ backgroundColor: 'transparent' }}
              >
                <CornerDecorations
                  primaryColor={theme.contentColor}
                  secondaryColor={theme.contentColor}
                />

                <div className="relative z-10 mx-auto max-w-2xl">
                  <h2
                    className="mb-8 text-center text-3xl font-bold sm:mb-12 sm:text-4xl md:text-5xl"
                    style={{
                      fontFamily: displayedSite.headingFont,
                      color: theme.contentColor,
                    }}
                  >
                    {copy.rsvp}
                  </h2>

                  <div
                    className="relative overflow-hidden rounded-lg border p-6 shadow-lg sm:p-8"
                    style={{
                      backgroundColor: `${theme.backgroundColor}ee`,
                      borderColor: `${theme.contentColor}30`,
                    }}
                  >
                    <div
                      className="absolute right-0 top-0 h-32 w-32 rounded-full opacity-10 blur-2xl"
                      style={{ backgroundColor: theme.contentColor }}
                    />
                    <div
                      className="absolute bottom-0 left-0 h-32 w-32 rounded-full opacity-10 blur-2xl"
                      style={{ backgroundColor: theme.contentColor }}
                    />

                    <div className="relative z-10">
                      <RSVPForm
                        siteSlug={displayedSite.slug}
                        primaryColor={theme.contentColor}
                        accentColor={theme.contentColor}
                        backgroundColor={theme.backgroundColor}
                        guestName={guestName || undefined}
                      />
                    </div>
                  </div>
                </div>
              </section>
            </ScrollAnimationWrapper>
            {/* Footer */}
            <ScrollAnimationWrapper>
              <footer
                className="py-8 text-center text-sm text-gray-700"
                style={{ backgroundColor: 'transparent' }}
              >
                <p>
                  {copy.footerCredit}{' '}
                  <span
                    className="font-semibold"
                    style={{ color: theme.contentColor }}
                  >
                    The Evermore
                  </span>
                </p>
              </footer>
            </ScrollAnimationWrapper>
          </div>
        </motion.div>
      )}
    </GuestLanguageProvider>
  );
}
