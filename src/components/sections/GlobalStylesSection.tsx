import type {
  Control,
  FieldErrors,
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
import { FormField } from '../FormField';
import type { WeddingSiteFormData } from '../../lib/validations';

interface GlobalStylesSectionProps {
  register: UseFormRegister<WeddingSiteFormData>;
  errors: FieldErrors<WeddingSiteFormData>;
  control: Control<WeddingSiteFormData>;
}

const colorFields = [
  {
    name: 'envelopeColor',
    label: 'Envelope Color',
    description: 'Frame, text, and button on the opening screen before opening the invitation.',
  },
  {
    name: 'contentColor',
    label: 'Content Accent Color',
    description: 'Titles, subtitles, buttons, borders, and icons inside the invitation (cover photo text stays white).',
  },
  {
    name: 'backgroundColor',
    label: 'Background Color',
    description: 'Page background for the invitation, Wedding Details, and Travel Guide.',
  },
  {
    name: 'backgroundGradientColor',
    label: 'Gradient & Floating Dots Color',
    description: 'Soft gradient overlay and floating decorative circles across the invitation and guide.',
  },
  {
    name: 'photoFrameColor',
    label: 'Photo Frame Color',
    description: 'Border color around Our Story, Gallery, and Travel Guide photos.',
  },
] as const;

export function GlobalStylesSection({
  register,
  errors,
  control,
}: GlobalStylesSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Global Styles</CardTitle>
        <CardDescription>
          Customize the colors and fonts for your wedding website
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {colorFields.map(({ name, label, description }) => (
            <Controller
              key={name}
              name={name}
              control={control}
              render={({ field }) => (
                <div className="space-y-2 rounded-lg border p-3">
                  <div>
                    <label className="text-sm font-medium">{label}</label>
                    <p className="text-xs text-muted-foreground">{description}</p>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={
                        typeof field.value === 'string' &&
                        /^#[0-9A-Fa-f]{6}$/.test(field.value)
                          ? field.value
                          : '#7c035c'
                      }
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      className="h-10 w-16 p-1"
                    />
                    <Input
                      type="text"
                      value={field.value || ''}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="#7c035c"
                      className="flex-1 font-mono"
                    />
                  </div>
                  {errors[name] && (
                    <p className="text-sm text-red-500">
                      {errors[name]?.message}
                    </p>
                  )}
                </div>
              )}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Heading Font"
            name="headingFont"
            placeholder="e.g., Playfair Display"
            register={register}
            errors={errors}
            required
          />

          <FormField
            label="Body Font"
            name="bodyFont"
            placeholder="e.g., Lato"
            register={register}
            errors={errors}
            required
          />
        </div>
      </CardContent>
    </Card>
  );
}
