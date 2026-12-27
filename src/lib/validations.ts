import { z } from 'zod';

// Auth Schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
});

export const scheduleItemSchema = z.object({
  id: z.string().optional(),
  time: z.string().min(1, 'Schedule time is required'),
  title: z.string().min(1, 'Schedule title is required'),
  titleEn: z.string().optional(),
  description: z.string().optional(),
  descriptionEn: z.string().optional(),
});

const hexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format (use #RRGGBB)');

// Global Styles Schema
export const globalStylesSchema = z.object({
  envelopeColor: hexColorSchema,
  envelopeCardColor: hexColorSchema,
  envelopeBorderWidth: z.coerce
    .number()
    .int()
    .min(0, 'Border width must be at least 0px')
    .max(48, 'Border width must be at most 48px'),
  contentColor: hexColorSchema,
  backgroundColor: hexColorSchema,
  backgroundGradientColor: hexColorSchema,
  photoFrameColor: hexColorSchema,
  headingFont: z.string().min(1, 'Heading font is required'),
  bodyFont: z.string().min(1, 'Body font is required'),
});

// Hero Section Schema
export const heroSectionSchema = z.object({
  heroEnabled: z.boolean(),
  brideName: z.string().optional(),
  groomName: z.string().optional(),
  weddingDate: z.date().optional().nullable(),
  heroImageUrl: z
    .string()
    .url('Invalid image URL')
    .optional()
    .or(z.literal('')),
});

// Event Schema
export const eventSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Event title is required'),
  titleEn: z.string().optional(),
  date: z.date({ required_error: 'Event date is required' }),
  time: z.string().min(1, 'Event time is required'),
  location: z.string().min(1, 'Location is required'),
  locationEn: z.string().optional(),
  address: z.string().min(1, 'Address is required'),
});

// Story Section Schema
export const storySectionSchema = z.object({
  storyEnabled: z.boolean(),
  storyTitle: z.string().min(1, 'Story title is required'),
  storyTitleEn: z.string().optional(),
  storyText: z.string().optional(),
  storyTextEn: z.string().optional(),
  storyImage1Url: z
    .string()
    .url('Invalid image URL')
    .optional()
    .or(z.literal('')),
  storyImage2Url: z
    .string()
    .url('Invalid image URL')
    .optional()
    .or(z.literal('')),
});

// Gallery Section Schema
export const gallerySectionSchema = z.object({
  galleryEnabled: z.boolean(),
  galleryTitle: z.string().min(1, 'Gallery title is required'),
  galleryTitleEn: z.string().optional(),
  galleryImages: z
    .array(z.string().url('Invalid image URL'))
    .max(10, 'Maximum 10 images allowed'),
});

// Registry Section Schema
export const registrySectionSchema = z.object({
  registryEnabled: z.boolean(),
  registryTitle: z.string().min(1, 'Registry title is required'),
  registryTitleEn: z.string().optional(),
  registryText: z.string().optional(),
  registryTextEn: z.string().optional(),
});

// Music Section Schema
export const musicSectionSchema = z.object({
  musicEnabled: z.boolean(),
  musicUrl: z.string().optional(),
  musicTitle: z.string().optional(),
  musicArtist: z.string().optional(),
});

// Travel Guide Schema
export const guideSectionSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Section title is required'),
  titleEn: z.string().optional(),
  content: z.string().optional(),
  contentEn: z.string().optional(),
  imageUrl: z.string().optional(),
});

// Publishing Settings Schema
export const publishingSchema = z.object({
  slug: z.string().optional(),
  password: z.string().optional(),
  isPublished: z.boolean().optional(),
});

// Complete Wedding Site Schema
export const weddingSiteSchema = z.object({
  // Global Styles
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  accentColor: z.string().optional(),
  envelopeColor: hexColorSchema,
  envelopeCardColor: hexColorSchema,
  envelopeBorderWidth: z.coerce
    .number()
    .int()
    .min(0, 'Border width must be at least 0px')
    .max(48, 'Border width must be at most 48px'),
  contentColor: hexColorSchema,
  backgroundColor: hexColorSchema,
  backgroundGradientColor: hexColorSchema,
  photoFrameColor: hexColorSchema,
  headingFont: z.string(),
  bodyFont: z.string(),

  // Hero Section
  heroEnabled: z.boolean(),
  brideName: z.string().optional(),
  groomName: z.string().optional(),
  weddingDate: z.date().optional().nullable(),
  heroImageUrl: z.string().optional(),

  // Story Section
  storyEnabled: z.boolean(),
  storyTitle: z.string(),
  storyTitleEn: z.string().optional(),
  storyText: z.string().optional(),
  storyTextEn: z.string().optional(),
  storyImage1Url: z.string().optional(),
  storyImage2Url: z.string().optional(),

  // Gallery Section
  galleryEnabled: z.boolean(),
  galleryTitle: z.string(),
  galleryTitleEn: z.string().optional(),
  galleryImages: z.array(z.string()),

  // Registry Section
  registryEnabled: z.boolean(),
  registryTitle: z.string(),
  registryTitleEn: z.string().optional(),
  registryText: z.string().optional(),
  registryTextEn: z.string().optional(),

  // Shared Event Details & Program
  eventDate: z.date().optional().nullable(),
  eventLocation: z.string().optional(),
  eventLocationEn: z.string().optional(),
  eventAddress: z.string().optional(),
  scheduleEnabled: z.boolean(),
  scheduleTitle: z.string().min(1),
  scheduleTitleEn: z.string().optional(),
  scheduleItems: z.array(scheduleItemSchema),

  // Travel Guide
  guideEnabled: z.boolean(),
  guideTitle: z.string(),
  guideTitleEn: z.string().optional(),
  guideSections: z.array(guideSectionSchema),

  // Music Section
  musicEnabled: z.boolean(),
  musicUrl: z.string().optional(),
  musicTitle: z.string().optional(),
  musicArtist: z.string().optional(),

  // Publishing
  slug: z.string().optional(),
  password: z.string().optional(),
  isPublished: z.boolean().optional(),

  // Events (legacy, optional)
  events: z.array(eventSchema).optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type EventFormData = z.infer<typeof eventSchema>;
export type ScheduleItemFormData = z.infer<typeof scheduleItemSchema>;
export type GuideSectionFormData = z.infer<typeof guideSectionSchema>;
export type WeddingSiteFormData = z.infer<typeof weddingSiteSchema>;

// Database Entity Types (matching Prisma schema)
export interface Event {
  id: string;
  title: string;
  titleEn: string | null;
  date: Date;
  time: string;
  location: string;
  locationEn: string | null;
  address: string;
  order: number;
  siteId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduleItem {
  id: string;
  siteId: string;
  time: string;
  title: string;
  titleEn: string | null;
  description: string | null;
  descriptionEn: string | null;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface WeddingSite {
  id: string;
  userId: string;
  slug: string | null;
  password: string | null;
  isPublished: boolean;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  envelopeColor?: string;
  envelopeCardColor?: string;
  envelopeBorderWidth?: number;
  contentColor?: string;
  backgroundColor?: string;
  backgroundGradientColor?: string;
  photoFrameColor?: string;
  headingFont: string;
  bodyFont: string;
  heroEnabled: boolean;
  brideName: string | null;
  groomName: string | null;
  weddingDate: Date | null;
  heroImageUrl: string | null;
  storyEnabled: boolean;
  storyTitle: string | null;
  storyTitleEn: string | null;
  storyText: string | null;
  storyTextEn: string | null;
  storyImage1Url: string | null;
  storyImage2Url: string | null;
  galleryEnabled: boolean;
  galleryTitle: string | null;
  galleryTitleEn: string | null;
  galleryImages: string[];
  registryEnabled: boolean;
  registryTitle: string | null;
  registryTitleEn: string | null;
  registryText: string | null;
  registryTextEn: string | null;
  eventDate?: Date | null;
  eventLocation?: string | null;
  eventLocationEn?: string | null;
  eventAddress?: string | null;
  scheduleEnabled: boolean;
  scheduleTitle: string;
  scheduleTitleEn: string | null;
  scheduleItems?: ScheduleItem[];
  guideEnabled: boolean;
  guideTitle: string;
  guideTitleEn: string | null;
  guideSections?: GuideSection[];
  musicEnabled: boolean;
  musicUrl: string | null;
  musicTitle: string | null;
  musicArtist: string | null;
  createdAt: Date;
  updatedAt: Date;
  events?: Event[];
}

export interface GuideSection {
  id: string;
  siteId: string;
  title: string;
  titleEn: string | null;
  content: string | null;
  contentEn: string | null;
  imageUrl: string | null;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface RSVP {
  id: string;
  fullName: string;
  email: string | null;
  attending: boolean;
  dietaryRestrictions: string | null;
  message: string | null;
  siteId: string;
  createdAt: Date;
}

// API Response Types
export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: {
    id: string;
    email: string;
  };
}

export interface WeddingSiteResponse {
  success: boolean;
  weddingSite: WeddingSite;
  message?: string;
}

export interface RSVPListResponse {
  success: boolean;
  rsvps: RSVP[];
  stats: {
    total: number;
    attending: number;
    notAttending: number;
    totalGuests: number;
  };
}
