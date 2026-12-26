import type {
  FieldErrors,
  UseFieldArrayReturn,
  UseFormRegister,
} from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { WeddingSiteFormData } from '../../lib/validations';

interface ScheduleSectionProps {
  register: UseFormRegister<WeddingSiteFormData>;
  errors: FieldErrors<WeddingSiteFormData>;
  enabled: boolean;
  scheduleItemsArray: UseFieldArrayReturn<
    WeddingSiteFormData,
    'scheduleItems',
    'id'
  >;
}

export function ScheduleSection({
  register,
  errors,
  enabled,
  scheduleItemsArray,
}: ScheduleSectionProps) {
  const { fields, append, remove, move } = scheduleItemsArray;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle>Wedding Program</CardTitle>
            <CardDescription>
              Add the schedule rows guests will see on the invitation.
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
        <CardContent className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium">
              Program title (Spanish)
              <Input {...register('scheduleTitle')} required />
            </label>
            <label className="space-y-2 text-sm font-medium">
              Program title (English)
              <Input {...register('scheduleTitleEn')} />
            </label>
          </div>

          {fields.map((field, index) => (
            <div key={field.id} className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-medium">Schedule item {index + 1}</h4>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Move schedule item ${index + 1} up`}
                    disabled={index === 0}
                    onClick={() => move(index, index - 1)}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Move schedule item ${index + 1} down`}
                    disabled={index === fields.length - 1}
                    onClick={() => move(index, index + 1)}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Remove schedule item ${index + 1}`}
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
                <label className="space-y-2 text-sm font-medium">
                  Time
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
                  Title (Spanish)
                  <Input
                    {...register(`scheduleItems.${index}.title`)}
                    required
                  />
                  {errors.scheduleItems?.[index]?.title && (
                    <p className="text-sm text-red-500">
                      {errors.scheduleItems[index]?.title?.message}
                    </p>
                  )}
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-medium">
                  Description (Spanish)
                  <Textarea
                    {...register(`scheduleItems.${index}.description`)}
                    rows={2}
                  />
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Description (English)
                  <Textarea
                    {...register(`scheduleItems.${index}.descriptionEn`)}
                    rows={2}
                  />
                </label>
              </div>

              <label className="block space-y-2 text-sm font-medium">
                Title (English)
                <Input {...register(`scheduleItems.${index}.titleEn`)} />
              </label>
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
            Add program row
          </Button>
        </CardContent>
      )}
    </Card>
  );
}
