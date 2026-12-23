"use client"

import { Input } from "@/lib/admin-kit/ui/input"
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
import { LiveTile } from "./live-tile"
import { moved, SubListAdd, SubListEmpty, SubListItem } from "./sub-list"

/**
 * Trang sửa Headbanner của một trang (#168, CONTEXT.md → Headbanner): `<h1>` ẩn + danh sách slide (thêm, bỏ,
 * đổi thứ tự). Mỗi slide: ảnh máy tính, ảnh điện thoại (≤ 767px), alt (chép đúng chữ in trong ảnh), link.
 */
export function HeadbannerForm({
  state,
  page,
  liveImage,
}: {
  state: EditState<HeadbannerData>
  page: HeadbannerPage
  /** Ảnh máy tính của slide đầu trên site (URL), rỗng khi chưa có. */
  liveImage: string
}) {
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
      live={({ published, dirty, badge }) =>
        published ? (
          <LiveTile
            image={liveImage}
            title={name}
            meta={`${published.slides.length} slide`}
            differs={dirty || badge === "changed"}
            href={info.path}
          />
        ) : null
      }
      tabs={({ values, setValue, errors }) => {
        const slides = values.slides
        const setSlides = (next: HeadbannerSlideData[]) => setValue("slides", next)
        const update = (index: number, patch: Partial<HeadbannerSlideData>) =>
          setSlides(slides.map((slide, i) => (i === index ? { ...slide, ...patch } : slide)))
        // Lỗi chung của danh sách (vd chưa có slide nào), khi không có lỗi của một slide cụ thể.
        const listError = errors.slides && !Object.keys(errors).some((key) => key.startsWith("slides.")) ? errors.slides : undefined
        return [
          {
            id: "slide",
            label: "Slide",
            count: slides.length,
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
                  <SubListEmpty>Chưa có slide nào. Trang sẽ không có Headbanner; cần ít nhất một slide mới Xuất bản được.</SubListEmpty>
                ) : null}
                {listError ? <p className="px-1.5 text-sm font-medium text-ad-red">{listError}</p> : null}

                {slides.map((slide, index) => {
                  const err = (field: string) => errors[`slides.${index}.${field}`]
                  return (
                    <SubListItem
                      key={slide.key}
                      name="Slide"
                      heading={
                        <>
                          Slide {index + 1}
                          {index === 0 ? <span className="ml-2 text-sm font-medium text-ad-m">hiện đầu tiên</span> : null}
                        </>
                      }
                      removeLabel="Bỏ slide"
                      index={index}
                      count={slides.length}
                      onMove={(delta) => setSlides(moved(slides, index, delta))}
                      onRemove={() => setSlides(slides.filter((_, i) => i !== index))}
                    >
                      {/* Hai ảnh cạnh nhau, dưới là alt và link dùng chung cho cả hai. */}
                      <div className="grid gap-6 *:min-w-0 md:grid-cols-2 md:gap-5">
                        <BannerImageField
                          name={`slides.${index}.image`}
                          label="Ảnh máy tính"
                          preset={info.preset}
                          value={slide.image}
                          error={err("image")}
                          onChange={(image, pickedAlt) => update(index, { image, ...(!slide.alt.trim() && pickedAlt ? { alt: pickedAlt } : {}) })}
                        />
                        <BannerImageField
                          name={`slides.${index}.mobileImage`}
                          label="Ảnh điện thoại (màn hình ≤ 767px)"
                          preset={info.mobilePreset}
                          value={slide.mobileImage}
                          error={err("mobileImage")}
                          hint="Ảnh riêng cho điện thoại, không cắt từ ảnh máy tính."
                          onChange={(mobileImage) => update(index, { mobileImage })}
                        />
                      </div>
                      <Field
                        name={`slides.${index}.alt`}
                        label="Mô tả ảnh (alt) *"
                        error={err("alt")}
                        hint="Một câu cho cả hai ảnh, nên chữ trong hai ảnh phải giống nhau. Chép đúng chữ in trong ảnh (headline, tagline); đổi ảnh có chữ khác thì sửa lại câu này."
                      >
                        {(control) => (
                          <Input {...control} required maxLength={300} value={slide.alt} onChange={(e) => update(index, { alt: e.target.value })} />
                        )}
                      </Field>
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
                    </SubListItem>
                  )
                })}

                <SubListAdd
                  label="Thêm slide"
                  disabled={slides.length >= MAX_SLIDES}
                  onClick={() => setSlides([...slides, newSlide()])}
                  hint={
                    slides.length >= MAX_SLIDES
                      ? `Tối đa ${MAX_SLIDES} slide.`
                      : "Từ hai slide trở lên, banner tự chuyển slide mỗi 5 giây và có chấm, mũi tên để khách chọn."
                  }
                />
              </div>
            ),
          },
        ]
      }}
    />
  )
}
