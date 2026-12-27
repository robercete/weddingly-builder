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
    label: 'Envelope Border Color',
    description: 'Outer frame, text, and button on the opening screen before opening the invitation.',
  },
  {
    name: 'envelopeCardColor',
    label: 'Envelope Card Background Color',
    description: 'Background color inside the opening card (behind the logo and invitation text).',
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

          <Controller
            name="envelopeBorderWidth"
            control={control}
            render={({ field }) => (
              <div className="space-y-2 rounded-lg border p-3">
                <div>
                  <label className="text-sm font-medium">
                    Envelope Border Width (px)
                  </label>
                  <p className="text-xs text-muted-foreground">
                    Thickness of the outer frame around the opening card (0 to 48 px).
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={48}
                    step={1}
                    value={typeof field.value === 'number' ? field.value : 24}
                    onChange={(event) => field.onChange(Number(event.target.value))}
                    className="flex-1 accent-[#7c035c]"
                  />
                  <Input
                    type="number"
                    min={0}
                    max={48}
                    step={1}
                    value={field.value ?? 24}
                    onChange={(event) => field.onChange(Number(event.target.value))}
                    onBlur={field.onBlur}
                    className="w-20 font-mono"
                  />
                </div>
                {errors.envelopeBorderWidth && (
                  <p className="text-sm text-red-500">
                    {errors.envelopeBorderWidth.message}
                  </p>
                )}
              </div>
            )}
          />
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
