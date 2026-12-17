"use client"

import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { CareerBanner } from "@/components/site/career-banner"
import type { EditState } from "@/lib/admin/edit-state"
import {
  CAREER_BANNER_FIELDS,
  CAREER_BANNER_LABEL,
  type CareerBannerData,
  careerBannerPublishSchema,
  TEXT_SCALE_MAX,
  TEXT_SCALE_MIN,
} from "@/lib/admin/entities/career-banner-schema"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import type { CareerBanner as CareerBannerView } from "@/lib/career-banner"
import { cn } from "@/lib/utils"

import { BannerImageField, useSiteImage } from "./banner-image-field"
import { BakedTextReminder } from "./baked-text-reminder"
import { EntityEditor } from "./entity-editor"
import { Field, FormCard } from "./form-field"

const MODES = [
  {
    value: "text",
    label: "Hình + chữ",
    hint: "Ảnh nền không có chữ; nhãn và tiêu đề là chữ thật trên mảng xanh. Sửa chữ không cần làm lại ảnh.",
  },
  { value: "image", label: "Chỉ hình", hint: "Ảnh đã thiết kế sẵn chữ. Bắt buộc có mô tả (alt) ghi đúng chữ trong ảnh." },
] as const

/** Trang sửa Banner nghề nghiệp (HOME-07, #168): chế độ, chữ + cỡ chữ (70–140%), ảnh, link; xem trước trực tiếp. */
export function CareerBannerForm({ state }: { state: EditState<CareerBannerData> }) {
  return (
    <EntityEditor<CareerBannerData>
      type="career-banner"
      state={state}
      isNew={false}
      empty={state.published!}
      publishSchema={careerBannerPublishSchema}
      fieldLabels={CAREER_BANNER_FIELDS}
      section={{ label: "Banner", href: ADMIN_SECTIONS.banners }}
      title={() => CAREER_BANNER_LABEL}
      untitled={CAREER_BANNER_LABEL}
      preview={{ path: () => "/" }}
      tabs={({ values, setValue, errors }) => [
        {
          id: "noi-dung",
          label: "Nội dung",
          fields: ["mode", "label", "title", "labelScale", "titleScale", "alt", "href"],
          content: (
            <div className="space-y-4">
              <LivePreview values={values} />
              <FormCard>
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium text-vtn-ink">{CAREER_BANNER_FIELDS.mode}</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {MODES.map((mode) => (
                      <label
                        key={mode.value}
                        className={cn(
                          "flex cursor-pointer gap-3 rounded-lg border p-3 text-sm",
                          values.mode === mode.value ? "border-vtn-primary bg-vtn-primary/5" : "border-neutral-200",
                        )}
                      >
                        <input
                          type="radio"
                          name="mode"
                          value={mode.value}
                          checked={values.mode === mode.value}
                          onChange={() => setValue("mode", mode.value)}
                          className="mt-1 accent-vtn-primary"
                        />
                        <span>
                          <span className="block font-bold text-vtn-ink">{mode.label}</span>
                          <span className="block text-xs text-neutral-500">{mode.hint}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {values.mode === "text" ? (
                  <>
                    <Field name="label" label={CAREER_BANNER_FIELDS.label} error={errors.label} hint="Dòng chữ nhỏ phía trên tiêu đề.">
                      {(control) => <Input {...control} value={values.label} onChange={(e) => setValue("label", e.target.value)} />}
                    </Field>
                    <ScaleField
                      name="labelScale"
                      label={CAREER_BANNER_FIELDS.labelScale}
                      value={values.labelScale}
                      onChange={(value) => setValue("labelScale", value)}
                      error={errors.labelScale}
                    />
                    <Field
                      name="title"
                      label={CAREER_BANNER_FIELDS.title}
                      error={errors.title}
                      hint="Tối đa 2 dòng: xuống dòng ở đâu thì banner ngắt dòng ở đó. Chữ dài quá tự thu nhỏ cho vừa mảng xanh."
                    >
                      {(control) => <Textarea {...control} rows={2} value={values.title} onChange={(e) => setValue("title", e.target.value)} />}
                    </Field>
                    <ScaleField
                      name="titleScale"
                      label={CAREER_BANNER_FIELDS.titleScale}
                      value={values.titleScale}
                      onChange={(value) => setValue("titleScale", value)}
                      error={errors.titleScale}
                    />
                  </>
                ) : (
                  <>
                    <BakedTextReminder hiddenTitle={false} />
                    <Field
                      name="alt"
                      label={`${CAREER_BANNER_FIELDS.alt} *`}
                      error={errors.alt}
                      hint="Chép đúng chữ in trong ảnh. Đổi ảnh có chữ khác thì sửa lại câu này."
                    >
                      {(control) => <Input {...control} required maxLength={300} value={values.alt} onChange={(e) => setValue("alt", e.target.value)} />}
                    </Field>
                  </>
                )}

                <Field name="href" label={CAREER_BANNER_FIELDS.href} error={errors.href} hint="Bấm banner mở trang này. Mặc định /khoa-hoc.">
                  {(control) => <Input {...control} value={values.href} onChange={(e) => setValue("href", e.target.value)} />}
                </Field>
              </FormCard>
            </div>
          ),
        },
        {
          id: "anh",
          label: "Ảnh",
          fields: ["image", "mobileImage"],
          content: (
            <FormCard>
              <BannerImageField
                name="image"
                label={CAREER_BANNER_FIELDS.image}
                preset="banner-nghe-nghiep"
                value={values.image}
                error={errors.image}
                hint={values.mode === "text" ? "Ảnh nền không có chữ: chữ và mảng xanh do site vẽ lên bên trái." : undefined}
                onChange={(image, pickedAlt) => {
                  setValue("image", image)
                  if (values.mode === "image" && !values.alt.trim() && pickedAlt) setValue("alt", pickedAlt)
                }}
              />
              <BannerImageField
                name="mobileImage"
                label={CAREER_BANNER_FIELDS.mobileImage}
                preset="anh-vuong"
                value={values.mobileImage}
                error={errors.mobileImage}
                hint="Ảnh riêng cho màn hình ≤ 767px, khung vuông."
                onChange={(mobileImage) => setValue("mobileImage", mobileImage)}
              />
            </FormCard>
          ),
        },
      ]}
    />
  )
}

function ScaleField({
  name,
  label,
  value,
  onChange,
  error,
}: {
  name: string
  label: string
  value: number
  onChange(value: number): void
  error?: string
}) {
  return (
    <Field name={name} label={`${label}: ${value}%`} error={error} hint={`Từ ${TEXT_SCALE_MIN}% đến ${TEXT_SCALE_MAX}%; 100% là cỡ thiết kế.`}>
      {(control) => (
        <input
          {...control}
          type="range"
          min={TEXT_SCALE_MIN}
          max={TEXT_SCALE_MAX}
          step={5}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className="block w-full accent-vtn-primary"
        />
      )}
    </Field>
  )
}

/** Xem trước trực tiếp bằng đúng component của site (bản máy tính), đổi ngay theo chế độ, chữ, cỡ chữ, ảnh. */
function LivePreview({ values }: { values: CareerBannerData }) {
  const image = useSiteImage(values.image)
  const mobileImage = useSiteImage(values.mobileImage) ?? image
  const banner: CareerBannerView | null = image
    ? values.mode === "text"
      ? {
          mode: "text",
          href: values.href || "/",
          image,
          mobileImage: mobileImage ?? image,
          label: values.label,
          title: values.title,
          labelScale: values.labelScale,
          titleScale: values.titleScale,
        }
      : { mode: "image", href: values.href || "/", image, mobileImage: mobileImage ?? image, alt: values.alt }
    : null
  return (
    <section aria-label="Xem trước trực tiếp" className="space-y-2 rounded-lg border border-neutral-200 bg-white p-4">
      <h2 className="text-sm font-medium text-vtn-ink">Xem trước trực tiếp (máy tính)</h2>
      {banner ? (
        // inert: chỉ để xem — bấm vào không mở link.
        <div inert data-testid="career-live-preview" data-mode={banner.mode} className="overflow-hidden rounded-md">
          <CareerBanner banner={banner} />
        </div>
      ) : (
        <p className="text-sm text-neutral-500">Chọn ảnh máy tính ở tab Ảnh để xem trước.</p>
      )}
    </section>
  )
}
