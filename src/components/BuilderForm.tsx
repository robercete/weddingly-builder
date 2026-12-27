import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Save } from 'lucide-react';
import {
  weddingSiteSchema,
  type WeddingSiteFormData,
  type WeddingSite,
} from '../lib/validations';
import { weddingSiteService } from '../lib/api';
import { GlobalStylesSection } from './sections/GlobalStylesSection';
import { HeroSection } from './sections/HeroSection';
import { EventsSection } from './sections/EventsSection';
import { PublishingSection } from './sections/PublishingSection';
import {
  DEFAULT_THEME,
  normalizeBorderWidth,
  normalizeHexColor,
} from './guest/theme';
import { StorySection } from './sections/StorySection';
import { GallerySection } from './sections/GallerySection';
import { RegistrySection } from './sections/RegistrySection';
import { MusicSection } from './sections/MusicSection';
import { TravelGuideSection } from './sections/TravelGuideSection';

interface BuilderFormProps {
  initialData?: WeddingSite;
  onSave?: (data: WeddingSite) => void;
}

const travelGuideSectionDefaults = [
  ['Carta de bienvenida', 'Welcome Letter'],
  ['México de un vistazo', 'Mexico at a Glance'],
  ['Cómo llegar a Puebla', 'Getting to Puebla'],
  ['Dónde hospedarse', 'Where to Stay'],
  ['Todo sobre la boda', 'Wedding Details'],
  ['Mi primera boda mexicana', 'My First Mexican Wedding'],
  ['Descubriendo Puebla', 'Discover Puebla'],
  ['México se disfruta comiendo', 'A Taste of Mexico'],
  ['Consejos prácticos para disfrutar México', 'Practical Tips for Mexico'],
  ['¿Qué llevar en la maleta?', 'What to Pack'],
  ['Aprovecha el viaje para conocer México', 'Make the Most of Your Trip'],
  ['Qué comprar y llevarse de recuerdo', 'What to Bring Home'],
  ['Pequeño diccionario mexicano', 'A Little Mexican Dictionary'],
  ['Los favoritos de los novios', "The Couple's Favorites"],
  ['Agenda de convivencia', 'Wedding Week Schedule'],
  ['Contactos y enlaces importantes', 'Important Contacts & Links'],
].map(([title, titleEn]) => ({
  title,
  titleEn,
  content: '',
  contentEn: '',
  imageUrl: '',
}));

const getGuideSectionDefaults = (initialData?: WeddingSite) => {
  if (initialData?.guideSections?.length) {
    return initialData.guideSections.map((section) => ({
      id: section.id,
      title: section.title,
      titleEn: section.titleEn || '',
      content: section.content || '',
      contentEn: section.contentEn || '',
      imageUrl: section.imageUrl || '',
    }));
  }

  return travelGuideSectionDefaults;
};

const getEventDefaults = (initialData?: WeddingSite) => {
  const legacyEvents = initialData?.events || [];
  const ceremonyEvent =
    legacyEvents.find((event) =>
      /ceremon/i.test(`${event.title} ${event.titleEn || ''}`),
    ) || legacyEvents[0];

  const eventDate = initialData?.eventDate
    ? new Date(initialData.eventDate)
    : ceremonyEvent?.date
      ? new Date(ceremonyEvent.date)
      : initialData?.weddingDate
        ? new Date(initialData.weddingDate)
        : null;
  const eventLocation =
    initialData?.eventLocation ?? ceremonyEvent?.location ?? '';
  const eventLocationEn =
    initialData?.eventLocationEn ?? ceremonyEvent?.locationEn ?? '';
  const eventAddress =
    initialData?.eventAddress ?? ceremonyEvent?.address ?? '';

  const scheduleItems =
    initialData?.scheduleItems && initialData.scheduleItems.length > 0
      ? initialData.scheduleItems.map((item) => ({
          time: item.time,
          title: item.title,
          titleEn: item.titleEn || '',
          description: item.description || '',
          descriptionEn: item.descriptionEn || '',
        }))
      : legacyEvents.map((event) => ({
          time: event.time,
          title: event.title,
          titleEn: event.titleEn || '',
          description:
            event.location && event.location !== eventLocation
              ? event.location
              : '',
          descriptionEn:
            event.locationEn && event.locationEn !== eventLocationEn
              ? event.locationEn
              : '',
        }));

  const scheduleEnabled = initialData
    ? Boolean(
        initialData.scheduleEnabled ||
          scheduleItems.length > 0 ||
          eventDate ||
          eventLocation,
      )
    : true;

  return {
    eventDate,
    eventLocation,
    eventLocationEn,
    eventAddress,
    scheduleEnabled,
    scheduleItems,
  };
};

const buildFormDefaults = (initialData?: WeddingSite): WeddingSiteFormData => {
  const eventDefaults = getEventDefaults(initialData);

  return {
    // Global Styles
    envelopeColor: normalizeHexColor(
      initialData?.envelopeColor,
      DEFAULT_THEME.envelopeColor,
    ),
    envelopeCardColor: normalizeHexColor(
      initialData?.envelopeCardColor,
      DEFAULT_THEME.envelopeCardColor,
    ),
    envelopeBorderWidth: normalizeBorderWidth(
      initialData?.envelopeBorderWidth,
      DEFAULT_THEME.envelopeBorderWidth,
    ),
    contentColor: normalizeHexColor(
      initialData?.contentColor,
      DEFAULT_THEME.contentColor,
    ),
    backgroundColor: normalizeHexColor(
      initialData?.backgroundColor,
      DEFAULT_THEME.backgroundColor,
    ),
    backgroundGradientColor: normalizeHexColor(
      initialData?.backgroundGradientColor,
      DEFAULT_THEME.backgroundGradientColor,
    ),
    photoFrameColor: normalizeHexColor(
      initialData?.photoFrameColor,
      DEFAULT_THEME.photoFrameColor,
    ),
    headingFont: initialData?.headingFont || 'Playfair Display',
    bodyFont: initialData?.bodyFont || 'Lato',

    // Hero Section
    heroEnabled: initialData?.heroEnabled ?? true,
    brideName: initialData?.brideName || '',
    groomName: initialData?.groomName || '',
    weddingDate: initialData?.weddingDate
      ? new Date(initialData.weddingDate)
      : null,
    heroImageUrl: initialData?.heroImageUrl || '',

    // Story Section
    storyEnabled: initialData?.storyEnabled ?? true,
    storyTitle: initialData?.storyTitle || 'Our Story',
    storyTitleEn: initialData?.storyTitleEn || '',
    storyText: initialData?.storyText || '',
    storyTextEn: initialData?.storyTextEn || '',
    storyImage1Url: initialData?.storyImage1Url || '',
    storyImage2Url: initialData?.storyImage2Url || '',

    // Gallery Section
    galleryEnabled: initialData?.galleryEnabled ?? false,
    galleryTitle: initialData?.galleryTitle || 'Our Gallery',
    galleryTitleEn: initialData?.galleryTitleEn || '',
    galleryImages: initialData?.galleryImages || [],

    // Registry Section
    registryEnabled: initialData?.registryEnabled ?? true,
    registryTitle: initialData?.registryTitle || 'Gift Registry',
    registryTitleEn: initialData?.registryTitleEn || '',
    registryText: initialData?.registryText || '',
    registryTextEn: initialData?.registryTextEn || '',

    // Travel Guide Section
    guideEnabled: initialData?.guideEnabled ?? false,
    guideTitle: initialData?.guideTitle || 'De aquí y de allá',
    guideTitleEn: initialData?.guideTitleEn || 'From Here and There',
    guideSections: getGuideSectionDefaults(initialData),

    // Music Section
    musicEnabled: initialData?.musicEnabled ?? true,
    musicUrl: initialData?.musicUrl || '',
    musicTitle: initialData?.musicTitle || '',
    musicArtist: initialData?.musicArtist || '',

    // Publishing
    slug: initialData?.slug || '',
    password: initialData?.password || '',

    // Unified Event Details & Program
    eventDate: eventDefaults.eventDate,
    eventLocation: eventDefaults.eventLocation,
    eventLocationEn: eventDefaults.eventLocationEn,
    eventAddress: eventDefaults.eventAddress,
    scheduleEnabled: eventDefaults.scheduleEnabled,
    scheduleTitle: initialData?.scheduleTitle || 'Programa',
    scheduleTitleEn: initialData?.scheduleTitleEn || '',
    scheduleItems: eventDefaults.scheduleItems,
  };
};

export default function BuilderForm({
  initialData,
  onSave,
}: BuilderFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const form = useForm<WeddingSiteFormData>({
    resolver: zodResolver(weddingSiteSchema),
    defaultValues: buildFormDefaults(initialData),
  });

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;

  const scheduleItemsArray = useFieldArray({
    control,
    name: 'scheduleItems',
  });
  const guideSectionsArray = useFieldArray({
    control,
    name: 'guideSections',
  });

  // Update form when initialData changes
  useEffect(() => {
    if (initialData) {
      form.reset(buildFormDefaults(initialData));
    }
  }, [initialData, form]);

  const onSubmit = async (data: WeddingSiteFormData) => {
    setIsSaving(true);
    try {
      // Auto-generate slug if empty
      if (!data.slug && data.brideName && data.groomName) {
        data.slug = `${data.brideName}-and-${data.groomName}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-');
      }

      // Save as draft (isPublished = false)
      const result = await weddingSiteService.save({
        ...data,
        isPublished: false,
      });

      toast.success('Wedding site saved as draft!');

      if (onSave) {
        onSave(result.weddingSite);
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to save wedding site';
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = handleSubmit(async (data) => {
    setIsPublishing(true);
    try {
      // Validate required fields for publishing
      if (!data.slug) {
        toast.error('Please provide a URL slug before publishing');
        return;
      }

      // Auto-generate slug if empty
      if (!data.slug && data.brideName && data.groomName) {
        data.slug = `${data.brideName}-and-${data.groomName}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-');
      }

      // Publish the site (isPublished = true)
      const result = await weddingSiteService.save({
        ...data,
        isPublished: true,
      });

      toast.success('Wedding site published successfully!');

      if (onSave) {
        onSave(result.weddingSite);
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to publish wedding site';
      toast.error(message);
    } finally {
      setIsPublishing(false);
    }
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 pb-10"
    >
      {/* Publishing Status Badge */}
      {initialData && (
        <div className="bg-muted rounded-lg p-4 flex items-center justify-between">
          <div>
            <h3 className="font-semibold">Publishing Status</h3>
            <p className="text-sm text-muted-foreground">
              {initialData.isPublished
                ? 'Your website is live and accessible to guests'
                : 'Your website is saved as draft'}
            </p>
          </div>
          <div
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              initialData.isPublished
                ? 'bg-green-100 text-green-800'
                : 'bg-yellow-100 text-yellow-800'
            }`}
          >
            {initialData.isPublished ? 'Published' : 'Draft'}
          </div>
        </div>
      )}

      <GlobalStylesSection
        register={register}
        errors={errors}
        control={control}
      />

      <HeroSection
        register={register}
        errors={errors}
        control={control}
        watch={watch}
      />

      <EventsSection
        register={register}
        errors={errors}
        control={control}
        enabled={watch('scheduleEnabled')}
        scheduleItemsArray={scheduleItemsArray}
      />

      <TravelGuideSection
        register={register}
        control={control}
        guideSectionsArray={guideSectionsArray}
        enabled={watch('guideEnabled')}
      />

      <StorySection
        register={register}
        errors={errors}
        control={control}
        watch={watch}
      />

      <GallerySection
        register={register}
        errors={errors}
        control={control}
        watch={watch}
      />

      <RegistrySection
        register={register}
        errors={errors}
        control={control}
        watch={watch}
      />

      <MusicSection
        register={register}
        watch={watch}
        setValue={setValue}
      />

      <PublishingSection
        register={register}
        errors={errors}
        watch={watch}
      />

      {/* Action Buttons */}
      <div className="flex gap-4 sticky bottom-0 bg-background py-4 border-t">
        <Button
          type="submit"
          disabled={isSaving || isPublishing}
          className="flex-1"
        >
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? 'Saving...' : 'Save Draft'}
        </Button>
        <Button
          type="button"
          onClick={handlePublish}
          disabled={isSaving || isPublishing}
          className="flex-1"
          variant="default"
        >
          {isPublishing ? 'Publishing...' : 'Publish Website'}
        </Button>
      </div>
    </form>
  );
}
