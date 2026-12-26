import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { AlertCircle, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PasswordPrompt } from './PasswordPrompt';
import { EnvelopeInvitation } from './EnvelopeInvitation';
import { GuestHeroSection } from './GuestHeroSection';
import { GuestEventsSection } from './GuestEventsSection';
import { GuestScheduleSection } from './GuestScheduleSection';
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

function LanguageSelector({
  language,
  onChange,
}: {
  language: GuestLanguage;
  onChange: (language: GuestLanguage) => void;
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
            language === option
              ? 'bg-gray-900 text-white'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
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
  headingFont: string;
  bodyFont: string;
  heroEnabled: boolean;
  brideName?: string;
  groomName?: string;
  weddingDate?: string;
  heroImageUrl?: string;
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
        />
        <PasswordPrompt
          onSubmit={handlePasswordSubmit}
          error={passwordError || undefined}
          primaryColor={weddingSite?.primaryColor}
          headingFont={weddingSite?.headingFont}
        />
      </GuestLanguageProvider>
    );
  }

  if (!weddingSite) {
    return null;
  }

  const displayedSite =
    language === 'en'
      ? {
          ...weddingSite,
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
  const welcomeSection = visibleGuideSections.find((section) =>
    [section.title, section.titleEn || ''].some((title) =>
      ['carta de bienvenida', 'welcome letter'].includes(
        normalizeTitle(title),
      ),
    ),
  );
  const weddingDetailsSection = visibleGuideSections.find((section) =>
    [section.title, section.titleEn || ''].some((title) =>
      ['todo sobre la boda', 'wedding details'].includes(
        normalizeTitle(title),
      ),
    ),
  );
  const homeGuideSections = [welcomeSection, weddingDetailsSection].filter(
    (section): section is NonNullable<typeof section> => Boolean(section),
  );
  const homeGuideSectionIds = new Set(
    homeGuideSections.map((section) => section.id),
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
        />
        <main
          className="min-h-screen px-4 py-20"
          style={{
            backgroundColor: '#F6F2E8',
            fontFamily: displayedSite.bodyFont,
          }}
        >
          <div className="mx-auto mb-6 flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <a
              href={invitationHref}
              className="font-medium underline underline-offset-4"
              style={{ color: '#1C5D79' }}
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
                style={{ backgroundColor: '#1C5D79' }}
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
              title={displayedSite.guideTitle}
              sections={travelGuideSections}
              headingFont={displayedSite.headingFont}
              bodyFont={displayedSite.bodyFont}
            />
          ) : (
            <p className="mx-auto max-w-5xl text-center text-gray-700">
              {copy.guideNoContent}
            </p>
          )}
        </main>
      </GuestLanguageProvider>
    );
  }

  return (
    <GuestLanguageProvider language={language}>
      <LanguageSelector
        language={language}
        onChange={handleLanguageChange}
      />
      {/* Music Player - Always shown if enabled */}
      {displayedSite.musicEnabled && displayedSite.musicUrl && (
        <MusicPlayer
          musicUrl={displayedSite.musicUrl}
          musicTitle={displayedSite.musicTitle}
          musicArtist={displayedSite.musicArtist}
          primaryColor={displayedSite.primaryColor}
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
              primaryColor={displayedSite.primaryColor}
              secondaryColor={displayedSite.secondaryColor}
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
          }}
        >
          {/* Floating Decorations */}
          <FloatingDecorations
            primaryColor={displayedSite.primaryColor}
            secondaryColor={displayedSite.secondaryColor}
            accentColor={displayedSite.accentColor}
          />

          {/* Content with higher z-index */}
          <div className="relative z-10">
            {/* Hero Section */}
            {displayedSite.heroEnabled && (
              <ScrollAnimationWrapper delay={0.2}>
                <GuestHeroSection
                  weddingDate={displayedSite.weddingDate}
                  countdownDate={
                    ceremonyEvent?.date ?? displayedSite.weddingDate
                  }
                  countdownTime={ceremonyEvent?.time}
                  calendarTitle={`${copy.weddingCalendarTitle}${
                    displayedSite.brideName || displayedSite.groomName
                      ? `: ${[displayedSite.brideName, displayedSite.groomName].filter(Boolean).join(' & ')}`
                      : ''
                  }`}
                  calendarLocation={
                    ceremonyEvent?.address || ceremonyEvent?.location
                  }
                  calendarDescription={copy.weddingCalendarDescription}
                  calendarUid={displayedSite.slug}
                  heroImageUrl={displayedSite.heroImageUrl}
                  primaryColor={displayedSite.primaryColor}
                  headingFont={displayedSite.headingFont}
                  guestName={guestName || undefined}
                />
              </ScrollAnimationWrapper>
            )}
            {/* Divider */}
            {displayedSite.heroEnabled &&
              displayedSite.events &&
              displayedSite.events.length > 0 && (
                <SectionDivider
                  primaryColor={displayedSite.primaryColor}
                  accentColor={displayedSite.accentColor}
                />
              )}
            {/* Events Section */}
            {displayedSite.events && displayedSite.events.length > 0 && (
              <ScrollAnimationWrapper>
                <GuestEventsSection
                  events={displayedSite.events}
                  primaryColor={displayedSite.primaryColor}
                  secondaryColor={displayedSite.secondaryColor}
                  headingFont={displayedSite.headingFont}
                  bodyFont={displayedSite.bodyFont}
                />
              </ScrollAnimationWrapper>
            )}
            {displayedSite.scheduleEnabled &&
              (displayedSite.scheduleItems?.length ?? 0) > 0 && (
                <ScrollAnimationWrapper>
                  <GuestScheduleSection
                    title={displayedSite.scheduleTitle || 'Programa'}
                    items={displayedSite.scheduleItems || []}
                    primaryColor={displayedSite.primaryColor}
                    secondaryColor={displayedSite.secondaryColor}
                    headingFont={displayedSite.headingFont}
                    bodyFont={displayedSite.bodyFont}
                  />
                </ScrollAnimationWrapper>
              )}
            {hasGuideContent && homeGuideSections.length > 0 && (
              <>
                <SectionDivider
                  primaryColor={displayedSite.primaryColor}
                  accentColor={displayedSite.accentColor}
                />
                <ScrollAnimationWrapper>
                  <GuestTravelGuideSection
                    title={displayedSite.guideTitle}
                    sections={homeGuideSections}
                    headingFont={displayedSite.headingFont}
                    bodyFont={displayedSite.bodyFont}
                    collapsible={false}
                  />
                </ScrollAnimationWrapper>
                {travelGuideSections.length > 0 && (
                  <div
                    className="px-4 pb-12 text-center"
                    style={{ backgroundColor: '#F6F2E8' }}
                  >
                    <a
                      href={travelGuideHref}
                      className="inline-flex items-center justify-center rounded-full px-6 py-3 font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
                      style={{ backgroundColor: '#1C5D79' }}
                    >
                      {copy.travelGuideLink}
                    </a>
                  </div>
                )}
              </>
            )}
            {/* Divider */}
            {displayedSite.storyEnabled && (
              <SectionDivider
                primaryColor={displayedSite.primaryColor}
                accentColor={displayedSite.accentColor}
              />
            )}
            {/* Story Section */}
            {displayedSite.storyEnabled && (
              <ScrollAnimationWrapper>
                <GuestStorySection
                  storyTitle={displayedSite.storyTitle}
                  storyText={displayedSite.storyText}
                  storyImage1Url={displayedSite.storyImage1Url}
                  storyImage2Url={displayedSite.storyImage2Url}
                  primaryColor={displayedSite.primaryColor}
                  headingFont={displayedSite.headingFont}
                  bodyFont={displayedSite.bodyFont}
                />
              </ScrollAnimationWrapper>
            )}
            {/* Divider */}
            {displayedSite.galleryEnabled && (
              <SectionDivider
                primaryColor={displayedSite.primaryColor}
                accentColor={displayedSite.accentColor}
              />
            )}
            {/* Gallery Section */}
            {displayedSite.galleryEnabled && (
              <ScrollAnimationWrapper>
                <GuestGallerySection
                  galleryTitle={displayedSite.galleryTitle}
                  galleryImages={displayedSite.galleryImages}
                  primaryColor={displayedSite.primaryColor}
                  headingFont={displayedSite.headingFont}
                />
              </ScrollAnimationWrapper>
            )}
            {/* Divider */}
            {displayedSite.registryEnabled && (
              <SectionDivider
                primaryColor={displayedSite.primaryColor}
                accentColor={displayedSite.accentColor}
              />
            )}{' '}
            {/* Registry Section */}
            {displayedSite.registryEnabled && (
              <ScrollAnimationWrapper>
                <GuestRegistrySection
                  registryTitle={displayedSite.registryTitle}
                  registryText={displayedSite.registryText}
                  primaryColor={displayedSite.primaryColor}
                  headingFont={displayedSite.headingFont}
                  bodyFont={displayedSite.bodyFont}
                />
              </ScrollAnimationWrapper>
            )}
            {/* RSVP Section */}
            <ScrollAnimationWrapper>
              <section
                className="relative py-16 px-4 sm:py-16 overflow-hidden"
                style={{
                  backgroundColor: `${displayedSite.accentColor}15`,
                }}
              >
                {/* Corner Decorations */}
                <CornerDecorations
                  primaryColor={displayedSite.primaryColor}
                  secondaryColor={displayedSite.secondaryColor}
                />

                <div className="max-w-2xl mx-auto relative z-10">
                  <h2
                    className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-8 sm:mb-12"
                    style={{
                      fontFamily: displayedSite.headingFont,
                      color: '#333',
                    }}
                  >
                    {copy.rsvp}
                  </h2>

                  <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8 relative overflow-hidden">
                    {/* Subtle decoration inside form */}
                    <div
                      className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-5 blur-2xl"
                      style={{
                        backgroundColor: displayedSite.primaryColor,
                      }}
                    />
                    <div
                      className="absolute bottom-0 left-0 w-32 h-32 rounded-full opacity-5 blur-2xl"
                      style={{
                        backgroundColor: displayedSite.accentColor,
                      }}
                    />

                    <div className="relative z-10">
                      <RSVPForm
                        siteSlug={displayedSite.slug}
                        primaryColor={displayedSite.primaryColor}
                        accentColor={displayedSite.accentColor}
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
                className="py-8 text-center text-sm text-gray-600"
                style={{
                  backgroundColor: `${displayedSite.primaryColor}08`,
                }}
              >
                <p>
                  {copy.footerCredit}{' '}
                  <span className="font-semibold">The Evermore</span>
                </p>
              </footer>
            </ScrollAnimationWrapper>
          </div>
        </motion.div>
      )}
    </GuestLanguageProvider>
  );
}
