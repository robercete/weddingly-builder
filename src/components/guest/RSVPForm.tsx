import { useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import {
  guestCopy,
  useGuestLanguage,
} from './GuestLanguageContext';
import { BEIGE, PLUM } from './theme';

interface RSVPFormProps {
  siteSlug: string;
  primaryColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  guestName?: string;
}

interface GuestInvitation {
  id: string;
  firstName: string;
  lastName: string;
  maxAdults: number;
  maxChildren: number;
  attending: boolean | null;
  attendingAdults: number | null;
  attendingChildren: number | null;
  dietaryRestrictions: string | null;
  email: string | null;
  message: string | null;
  respondedAt: string | null;
}

export function RSVPForm({
  siteSlug,
  primaryColor = PLUM,
  accentColor = PLUM,
  backgroundColor = BEIGE,
  guestName,
}: RSVPFormProps) {
  const { language, copy } = useGuestLanguage();
  const initialName = guestName?.trim().split(/\s+/) ?? [];
  const [firstName, setFirstName] = useState(initialName[0] ?? '');
  const [lastName, setLastName] = useState(initialName[1] ?? '');
  const [guest, setGuest] = useState<GuestInvitation | null>(null);
  const [attendance, setAttendance] = useState<'' | 'yes' | 'no'>('');
  const [adults, setAdults] = useState(0);
  const [children, setChildren] = useState(0);
  const [dietaryRestrictions, setDietaryRestrictions] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [lookupError, setLookupError] = useState('');
  const [attendanceError, setAttendanceError] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedAttending, setSubmittedAttending] = useState<boolean>(true);

  const lookupGuest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLookupError('');
    setIsLookingUp(true);
    try {
      const response = await fetch(`/api/rsvp/${siteSlug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'lookup', firstName, lastName }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.error === 'GUEST_NOT_FOUND') {
          setLookupError(copy.guestNotFound);
          return;
        }
        if (data.error === 'GUEST_NAME_AMBIGUOUS') {
          setLookupError(copy.guestNameAmbiguous);
          return;
        }
        throw new Error(data.error || copy.rsvpSubmitError);
      }

      const invitation = data.guest as GuestInvitation;
      setGuest(invitation);
      setAttendanceError('');
      setAttendance(
        invitation.attending === true
          ? 'yes'
          : invitation.attending === false
            ? 'no'
            : '',
      );
      setAdults(invitation.attendingAdults ?? 0);
      setChildren(invitation.attendingChildren ?? 0);
      setDietaryRestrictions(invitation.dietaryRestrictions ?? '');
      setEmail(invitation.email ?? '');
      setMessage(invitation.message ?? '');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : copy.rsvpSubmitError,
      );
    } finally {
      setIsLookingUp(false);
    }
  };

  const submitResponse = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!guest) return;
    if (!attendance) {
      setAttendanceError(copy.required);
      return;
    }
    if (attendance === 'yes' && adults + children === 0) {
      setAttendanceError(copy.selectAtLeastOneGuest);
      return;
    }
    setAttendanceError('');
    setIsSubmitting(true);
    try {
      const isAttending = attendance === 'yes';
      const response = await fetch(`/api/rsvp/${siteSlug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isAttending
            ? {
                action: 'respond',
                guestId: guest.id,
                firstName,
                lastName,
                attending: true,
                adults,
                children,
                dietaryRestrictions,
                email,
                message,
              }
            : {
                action: 'respond',
                guestId: guest.id,
                firstName,
                lastName,
                attending: false,
                adults: 0,
                children: 0,
              },
        ),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || copy.rsvpSubmitError);
      }
      setSubmittedAttending(isAttending);
      setSubmitted(true);
      toast.success(copy.rsvpSubmitSuccess);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : copy.rsvpSubmitError,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        className="text-center py-12 px-4"
        style={{ backgroundColor, borderRadius: '12px' }}
      >
        <div className="max-w-md mx-auto">
          <div className="text-6xl mb-4" style={{ color: accentColor }}>
            ✓
          </div>
          <h3 className="text-2xl font-bold mb-2" style={{ color: accentColor }}>
            {copy.thankYou}
          </h3>
          <p className="text-gray-600">
            {submittedAttending ? copy.rsvpReceived : copy.rsvpDeclinedReceived}
          </p>
        </div>
      </div>
    );
  }

  if (guest) {
    return (
      <form
        onSubmit={submitResponse}
        className="space-y-6"
        style={{ color: primaryColor }}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold" style={{ color: accentColor }}>
              {copy.guestFound}: {guest.firstName} {guest.lastName}
            </h3>
            {guest.respondedAt && (
              <p className="text-sm text-gray-600">{copy.updateResponse}</p>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setGuest(null);
              setAttendance('');
              setAttendanceError('');
              setLookupError('');
            }}
            style={{ color: primaryColor }}
          >
            {copy.searchAgain}
          </Button>
        </div>

        <label className="block text-sm font-medium">
          {copy.willAttend} <span className="text-red-500">*</span>
          <select
            value={attendance}
            onChange={(event) => {
              const value = event.target.value as '' | 'yes' | 'no';
              setAttendance(value);
              setAttendanceError('');
            }}
            required
            className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-base"
          >
            <option value="">{copy.selectAttendance}</option>
            <option value="yes">{copy.attendingYes}</option>
            <option value="no">{copy.attendingNo}</option>
          </select>
        </label>

        {attendance === 'yes' && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                {copy.adults}
                <select
                  value={adults}
                  onChange={(event) => {
                    setAdults(Number(event.target.value));
                    setAttendanceError('');
                  }}
                  className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-base"
                >
                  {Array.from({ length: guest.maxAdults + 1 }, (_, count) => (
                    <option key={count} value={count}>
                      {count}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium">
                {copy.children}
                <select
                  value={children}
                  onChange={(event) => {
                    setChildren(Number(event.target.value));
                    setAttendanceError('');
                  }}
                  className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-base"
                >
                  {Array.from({ length: guest.maxChildren + 1 }, (_, count) => (
                    <option key={count} value={count}>
                      {count}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block text-sm font-medium">
              {copy.dietarySaved}
              <Input
                value={dietaryRestrictions}
                onChange={(event) => setDietaryRestrictions(event.target.value)}
                maxLength={1000}
                className="mt-2"
              />
            </label>

            <label className="block text-sm font-medium">
              {copy.emailOptional}
              <Input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={254}
                className="mt-2"
              />
            </label>

            <label className="block text-sm font-medium">
              {copy.messageForCouple}
              <Textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={2000}
                className="mt-2 min-h-[100px]"
              />
            </label>
          </>
        )}

        {attendanceError && (
          <p role="alert" className="text-sm text-red-600">
            {attendanceError}
          </p>
        )}

        {attendance !== '' && (
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full"
            style={{ backgroundColor: accentColor }}
          >
            {isSubmitting ? copy.submitting : copy.submitRsvp}
          </Button>
        )}
      </form>
    );
  }

  return (
    <form
      onSubmit={lookupGuest}
      className="space-y-6"
      style={{ color: primaryColor }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          {copy.firstName} <span className="text-red-500">*</span>
          <Input
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            autoComplete="given-name"
            required
            className="mt-2"
          />
        </label>
        <label className="block text-sm font-medium">
          {copy.firstSurname} <span className="text-red-500">*</span>
          <Input
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            autoComplete="family-name"
            required
            className="mt-2"
          />
        </label>
      </div>
      {lookupError && (
        <p role="alert" className="text-sm text-red-600">
          {lookupError}
        </p>
      )}
      <Button
        type="submit"
        disabled={isLookingUp}
        className="w-full"
        style={{ backgroundColor: accentColor }}
      >
        {isLookingUp ? copy.findingGuest : copy.findGuest}
      </Button>
    </form>
  );
}
