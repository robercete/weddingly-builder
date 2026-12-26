import type {
  Control,
  FieldErrors,
  UseFormRegister,
  UseFieldArrayReturn,
} from 'react-hook-form';
import { Controller } from 'react-hook-form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import { Calendar } from '../ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../ui/popover';
import {
  ArrowDown,
  ArrowUp,
  CalendarIcon,
  Plus,
  Trash2,
} from 'lucide-react';
import { format } from 'date-fns';
import type { WeddingSiteFormData } from '../../lib/validations';

interface EventsSectionProps {
  register: UseFormRegister<WeddingSiteFormData>;
  errors: FieldErrors<WeddingSiteFormData>;
  control: Control<WeddingSiteFormData>;
  enabled: boolean;
  scheduleItemsArray: UseFieldArrayReturn<
    WeddingSiteFormData,
    'scheduleItems',
    'id'
  >;
}

export function EventsSection({
  register,
  errors,
  control,
  enabled,
  scheduleItemsArray,
}: EventsSectionProps) {
  const { fields, append, remove, move } = scheduleItemsArray;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle>Event Details</CardTitle>
            <CardDescription>
              Set the shared date and venue for all events, then add each moment
              of the day below (title on the left; time and italic description
              on the right).
            </CardDescription>
          </div>
          <label className="flex shrink-0 cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              {...register('scheduleEnabled')}
              className="h-4 w-4"
            />
            <span className="text-sm font-medium">Enabled</span>
          </label>
        </div>
      </CardHeader>

      {enabled && (
        <CardContent className="space-y-6">
          {/* Shared Date & Location */}
          <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
            <div>
              <h4 className="font-medium">Shared Date &amp; Venue</h4>
              <p className="text-xs text-muted-foreground">
                Shown as the common header in &ldquo;When &amp; Where&rdquo; and
                used for the countdown, calendar button, and Google Maps link.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Controller
                name="eventDate"
                control={control}
                render={({ field: dateField }) => (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date</label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full justify-start text-left font-normal"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {dateField.value
                            ? format(dateField.value, 'PPP')
                            : 'Pick a date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={dateField.value || undefined}
                          onSelect={(date) => dateField.onChange(date || null)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                )}
              />

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Address (for Google Maps link)
                </label>
                <Input
                  {...register('eventAddress')}
                  placeholder="Full address for Google Maps"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Venue Name (Spanish)
                </label>
                <Input
                  {...register('eventLocation')}
                  placeholder="e.g., Hacienda San José Actipan"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Venue Name (English)
                </label>
                <Input
                  {...register('eventLocationEn')}
                  placeholder="Optional English name"
                />
              </div>
            </div>
          </div>

          {/* Individual Event Rows */}
          <div className="space-y-4">
            <h4 className="font-medium">Events &amp; Schedule</h4>

            {fields.map((field, index) => (
              <div key={field.id} className="space-y-4 rounded-lg border p-4">
                <div className="flex items-center justify-between gap-2">
                  <h5 className="font-medium">Event {index + 1}</h5>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Move event ${index + 1} up`}
                      disabled={index === 0}
                      onClick={() => move(index, index - 1)}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Move event ${index + 1} down`}
                      disabled={index === fields.length - 1}
                      onClick={() => move(index, index + 1)}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove event ${index + 1}`}
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
                  <label className="space-y-2 text-sm font-medium">
                    Time *
                    <Input
                      type="time"
                      {...register(`scheduleItems.${index}.time`)}
                      required
                    />
                    {errors.scheduleItems?.[index]?.time && (
                      <p className="text-sm text-red-500">
                        {errors.scheduleItems[index]?.time?.message}
                      </p>
                    )}
                  </label>
                  <label className="space-y-2 text-sm font-medium">
                    Title (Spanish) *
                    <Input
                      {...register(`scheduleItems.${index}.title`)}
                      placeholder="e.g., Ceremonia"
                      required
                    />
                    {errors.scheduleItems?.[index]?.title && (
                      <p className="text-sm text-red-500">
                        {errors.scheduleItems[index]?.title?.message}
                      </p>
                    )}
                  </label>
                </div>

                <label className="block space-y-2 text-sm font-medium">
                  Title (English)
                  <Input
                    {...register(`scheduleItems.${index}.titleEn`)}
                    placeholder="e.g., Ceremony"
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium">
                    Description (Spanish)
                    <Textarea
                      {...register(`scheduleItems.${index}.description`)}
                      rows={2}
                      placeholder="Optional italic description"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-medium">
                    Description (English)
                    <Textarea
                      {...register(`scheduleItems.${index}.descriptionEn`)}
                      rows={2}
                      placeholder="Optional English description"
                    />
                  </label>
                </div>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() =>
                append({
                  time: '',
                  title: '',
                  titleEn: '',
                  description: '',
                  descriptionEn: '',
                })
              }
            >
              <Plus className="mr-2 h-4 w-4" />
              Add event
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
