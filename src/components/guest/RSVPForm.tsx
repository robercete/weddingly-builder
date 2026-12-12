import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import {
  guestCopy,
  useGuestLanguage,
  type GuestLanguage,
} from './GuestLanguageContext';

const createRsvpSchema = (language: GuestLanguage) =>
  z.object({
    fullName: z.string().min(1, guestCopy[language].required),
    email: z
      .string()
      .email(guestCopy[language].invalidEmail)
      .optional()
      .or(z.literal('')),
    attending: z.enum(['yes', 'no'], {
      required_error: guestCopy[language].required,
    }),
    dietaryRestrictions: z.string().optional(),
    message: z.string().optional(),
  });

type RSVPFormData = z.infer<ReturnType<typeof createRsvpSchema>>;

interface RSVPFormProps {
  siteSlug: string;
  primaryColor?: string;
  accentColor?: string;
  guestName?: string;
}

export function RSVPForm({
  siteSlug,
  primaryColor = '#e4b6c6',
  accentColor = '#9b7e7e',
  guestName,
}: RSVPFormProps) {
  const { language, copy } = useGuestLanguage();
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RSVPFormData>({
    resolver: zodResolver(createRsvpSchema(language)),
    defaultValues: {
      fullName: guestName || '',
    },
  });

  const attending = watch('attending');

  const onSubmit = async (data: RSVPFormData) => {
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/rsvp/${siteSlug}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          attending: data.attending === 'yes',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || copy.rsvpSubmitError);
      }

      setSubmitted(true);
      toast.success(copy.rsvpSubmitSuccess);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : copy.rsvpSubmitError;
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        className="text-center py-12 px-4"
        style={{
          backgroundColor: `${primaryColor}10`,
          borderRadius: '12px',
        }}
      >
        <div className="max-w-md mx-auto">
          <div
            className="text-6xl mb-4"
            style={{ color: accentColor }}
          >
            ✓
          </div>
          <h3
            className="text-2xl font-bold mb-2"
            style={{ color: accentColor }}
          >
            {copy.thankYou}
          </h3>
          <p className="text-gray-600">
            {copy.rsvpReceived}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Full Name */}
      <div>
        <label className="block text-sm font-medium mb-2">
          {copy.fullName} <span className="text-red-500">*</span>
        </label>
        <Input
          {...register('fullName')}
          placeholder={copy.yourFullName}
          className="w-full"
        />
        {errors.fullName && (
          <p className="text-red-500 text-sm mt-1">
            {errors.fullName.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium mb-2">
          {copy.emailOptional}
        </label>
        <Input
          {...register('email')}
          type="email"
          placeholder="your@email.com"
          className="w-full"
        />
        {errors.email && (
          <p className="text-red-500 text-sm mt-1">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Attending */}
      <div>
        <label className="block text-sm font-medium mb-3">
          {copy.willAttend}{' '}
          <span className="text-red-500">*</span>
        </label>
        <div className="flex gap-4">
          <label className="flex items-center flex-1">
            <input
              {...register('attending')}
              type="radio"
              value="yes"
              className="mr-2 h-4 w-4"
              style={{ accentColor }}
            />
            <span className="text-sm">{copy.attendingYes}</span>
          </label>
          <label className="flex items-center flex-1">
            <input
              {...register('attending')}
              type="radio"
              value="no"
              className="mr-2 h-4 w-4"
              style={{ accentColor }}
            />
            <span className="text-sm">{copy.attendingNo}</span>
          </label>
        </div>
        {errors.attending && (
          <p className="text-red-500 text-sm mt-1">
            {errors.attending.message}
          </p>
        )}
      </div>

      {/* Dietary Restrictions - only show if attending */}
      {attending === 'yes' && (
        <div>
          <label className="block text-sm font-medium mb-2">
            {copy.dietaryRestrictions}
          </label>
          <Input
            {...register('dietaryRestrictions')}
            placeholder={copy.dietaryPlaceholder}
            className="w-full"
          />
        </div>
      )}

      {/* Message */}
      <div>
        <label className="block text-sm font-medium mb-2">
          {copy.messageForCouple}
        </label>
        <Textarea
          {...register('message')}
          placeholder={copy.messagePlaceholder}
          className="w-full min-h-[100px]"
        />
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full"
        style={{
          backgroundColor: accentColor,
        }}
      >
        {isSubmitting ? copy.submitting : copy.submitRsvp}
      </Button>
    </form>
  );
}
