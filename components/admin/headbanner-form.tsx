"use client"

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { EditState } from "@/lib/admin/edit-state"
import {
  HEADBANNER_FIELDS,
  type HeadbannerData,
  type HeadbannerSlideData,
  headbannerLabel,
  headbannerPublishSchema,
  MAX_SLIDES,
  newSlide,
} from "@/lib/admin/entities/headbanner-schema"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { type HeadbannerPage, headbannerPageInfo } from "@/lib/db/banner-entities"

import { BannerImageField } from "./banner-image-field"
import { BakedTextReminder } from "./baked-text-reminder"
import { EntityEditor } from "./entity-editor"
import { Field, FormCard } from "./form-field"

/**
 * Trang sửa Headbanner của một trang (#168, CONTEXT.md → Headbanner): `<h1>` ẩn + danh sách slide (thêm, bỏ,
 * đổi thứ tự). Mỗi slide: ảnh máy tính, ảnh điện thoại (≤ 767px), alt (chép đúng chữ in trong ảnh), link.
 */
export function HeadbannerForm({ state, page }: { state: EditState<HeadbannerData>; page: HeadbannerPage }) {
  const info = headbannerPageInfo(page)
  const name = headbannerLabel(page)
  return (
    <EntityEditor<HeadbannerData>
      type="headbanner"
      state={state}
      isNew={false}
      empty={{ page, title: "", slides: [] }}
      publishSchema={headbannerPublishSchema}
      fieldLabels={HEADBANNER_FIELDS}
      section={{ label: "Banner", href: ADMIN_SECTIONS.banners }}
      title={() => name}
      untitled={name}
      preview={{ path: () => info.path }}
      tabs={({ values, setValue, errors }) => {
        const slides = values.slides
        const setSlides = (next: HeadbannerSlideData[]) => setValue("slides", next)
        const update = (index: number, patch: Partial<HeadbannerSlideData>) =>
          setSlides(slides.map((slide, i) => (i === index ? { ...slide, ...patch } : slide)))
        const move = (index: number, delta: number) => {
          const next = slides.slice()
          const [slide] = next.splice(index, 1)
          next.splice(index + delta, 0, slide)
          setSlides(next)
        }
        // Lỗi chung của danh sách (vd chưa có slide nào), khi không có lỗi của một slide cụ thể.
        const listError = errors.slides && !Object.keys(errors).some((key) => key.startsWith("slides.")) ? errors.slides : undefined
        return [
          {
            id: "slide",
            label: `Slide (${slides.length})`,
            fields: ["title", "slides"],
            content: (
              <div className="space-y-4">
                <BakedTextReminder hiddenTitle={info.hiddenTitle} />
                {info.hiddenTitle ? (
                  <FormCard>
                    <Field
                      name="title"
                      label={HEADBANNER_FIELDS.title}
                      error={errors.title}
                      hint="Khách không thấy dòng này; Google và trình đọc màn hình đọc nó thay cho headline in trong ảnh. Chép đúng headline của slide đầu."
                    >
                      {(control) => <Input {...control} value={values.title} onChange={(e) => setValue("title", e.target.value)} />}
                    </Field>
                  </FormCard>
                ) : null}

                {slides.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-6 text-center text-sm text-neutral-600">
                    Chưa có slide nào. Trang sẽ không có Headbanner; cần ít nhất một slide mới Xuất bản được.
                  </p>
                ) : null}
                {listError ? <p className="text-xs font-medium text-vtn-accent-ink">{listError}</p> : null}

                {slides.map((slide, index) => {
                  const err = (field: string) => errors[`slides.${index}.${field}`]
                  const number = index + 1
                  return (
                    <section
                      key={slide.key}
                      aria-label={`Slide ${number}`}
                      className="space-y-4 rounded-lg border border-neutral-200 bg-white p-5"
                    >
                      <header className="flex flex-wrap items-center gap-2">
                        <h2 className="mr-auto text-base font-bold text-vtn-ink">
                          Slide {number}
                          {index === 0 ? <span className="ml-2 text-xs font-medium text-neutral-500">hiện đầu tiên</span> : null}
                        </h2>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={index === 0}
                          onClick={() => move(index, -1)}
                          aria-label={`Đưa slide ${number} lên trước`}
                        >
                          <ArrowUp aria-hidden />
                          Lên
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={index === slides.length - 1}
                          onClick={() => move(index, 1)}
                          aria-label={`Đưa slide ${number} xuống sau`}
                        >
                          <ArrowDown aria-hidden />
                          Xuống
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-vtn-accent-ink hover:text-vtn-accent-ink"
                          onClick={() => setSlides(slides.filter((_, i) => i !== index))}
                          aria-label={`Bỏ slide ${number}`}
                        >
                          <Trash2 aria-hidden />
                          Bỏ slide
                        </Button>
                      </header>

                      <BannerImageField
                        name={`slides.${index}.image`}
                        label="Ảnh máy tính"
                        preset={info.preset}
                        value={slide.image}
                        error={err("image")}
                        onChange={(image, pickedAlt) => update(index, { image, ...(!slide.alt.trim() && pickedAlt ? { alt: pickedAlt } : {}) })}
                      />
                      <Field
                        name={`slides.${index}.alt`}
                        label="Mô tả ảnh (alt) *"
                        error={err("alt")}
                        hint="Chép đúng chữ in trong ảnh (headline, tagline). Đổi ảnh có chữ khác thì sửa lại câu này."
                      >
                        {(control) => (
                          <Input {...control} required maxLength={300} value={slide.alt} onChange={(e) => update(index, { alt: e.target.value })} />
                        )}
                      </Field>
                      <BannerImageField
                        name={`slides.${index}.mobileImage`}
                        label="Ảnh điện thoại (màn hình ≤ 767px)"
                        preset={info.mobilePreset}
                        value={slide.mobileImage}
                        error={err("mobileImage")}
                        hint="Ảnh riêng cho điện thoại, không cắt từ ảnh máy tính. Dùng chung mô tả (alt) ở trên, nên chữ trong hai ảnh phải giống nhau."
                        onChange={(mobileImage) => update(index, { mobileImage })}
                      />
                      <Field
                        name={`slides.${index}.href`}
                        label="Link khi bấm vào slide"
                        error={err("href")}
                        hint="Bỏ trống thì slide chỉ là ảnh. Trang của site ghi dạng /khoa-hoc; trang ngoài ghi đủ https://…"
                      >
                        {(control) => (
                          <Input {...control} value={slide.href} placeholder="Ví dụ: /khoa-hoc" onChange={(e) => update(index, { href: e.target.value })} />
                        )}
                      </Field>
                    </section>
                  )
                })}

                <div className="flex flex-wrap items-center gap-3">
                  <Button type="button" variant="outline" disabled={slides.length >= MAX_SLIDES} onClick={() => setSlides([...slides, newSlide()])}>
                    <Plus aria-hidden />
                    Thêm slide
                  </Button>
                  <p className="text-xs text-neutral-500">
                    {slides.length >= MAX_SLIDES
                      ? `Tối đa ${MAX_SLIDES} slide.`
                      : "Từ hai slide trở lên, banner tự chuyển slide mỗi 5 giây và có chấm, mũi tên để khách chọn."}
                  </p>
                </div>
              </div>
            ),
          },
        ]
      }}
    />
  )
}
