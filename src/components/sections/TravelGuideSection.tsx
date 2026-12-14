import type {
  Control,
  UseFieldArrayReturn,
  UseFormRegister,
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
import { Button } from '../ui/button';
import { ImageUpload } from '../ImageUpload';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { WeddingSiteFormData } from '../../lib/validations';

interface TravelGuideSectionProps {
  register: UseFormRegister<WeddingSiteFormData>;
  control: Control<WeddingSiteFormData>;
  guideSectionsArray: UseFieldArrayReturn<
    WeddingSiteFormData,
    'guideSections',
    'id'
  >;
  enabled: boolean;
}

export function TravelGuideSection({
  register,
  control,
  guideSectionsArray,
  enabled,
}: TravelGuideSectionProps) {
  const { fields, append, remove, move } = guideSectionsArray;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle>Travel Guide</CardTitle>
            <CardDescription>
              Add the welcome note, travel advice, places, food, and
              practical details. Guests can switch between Spanish and
              English.
            </CardDescription>
          </div>
          <label className="flex shrink-0 cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              {...register('guideEnabled')}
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
              Guide title (Spanish)
              <Input {...register('guideTitle')} />
            </label>
            <label className="space-y-2 text-sm font-medium">
              Guide title (English)
              <Input {...register('guideTitleEn')} />
            </label>
          </div>

          <p className="text-sm text-muted-foreground">
            Leave a section empty to hide it from guests. Paste full
            https:// links into the text to make them clickable.
          </p>

          {fields.map((field, index) => (
            <div key={field.id} className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-medium">Section {index + 1}</h4>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Move section ${index + 1} up`}
                    disabled={index === 0}
                    onClick={() => move(index, index - 1)}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Move section ${index + 1} down`}
                    disabled={index === fields.length - 1}
                    onClick={() => move(index, index + 1)}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Remove section ${index + 1}`}
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-medium">
                  Section title (Spanish)
                  <Input {...register(`guideSections.${index}.title`)} />
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Section title (English)
                  <Input {...register(`guideSections.${index}.titleEn`)} />
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Text (Spanish)
                  <textarea
                    {...register(`guideSections.${index}.content`)}
                    rows={6}
                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                    placeholder="Write the Spanish version. Use a new line for each item."
                  />
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Text (English)
                  <textarea
                    {...register(`guideSections.${index}.contentEn`)}
                    rows={6}
                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                    placeholder="Write the English version."
                  />
                </label>
              </div>

              <Controller
                name={`guideSections.${index}.imageUrl`}
                control={control}
                render={({ field: imageField }) => (
                  <ImageUpload
                    label="Section photo (optional)"
                    value={imageField.value || ''}
                    onChange={imageField.onChange}
                    onClear={() => imageField.onChange('')}
                  />
                )}
              />
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() =>
              append({
                title: 'Nueva sección',
                titleEn: 'New section',
                content: '',
                contentEn: '',
                imageUrl: '',
              })
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Add guide section
          </Button>
        </CardContent>
      )}
    </Card>
  );
}
