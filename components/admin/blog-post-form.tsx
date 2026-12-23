"use client"

import { Select } from "@/lib/admin-kit/ui/select"
import { Input } from "@/lib/admin-kit/ui/input"
import { Textarea } from "@/lib/admin-kit/ui/textarea"
import { MarkdownEditor } from "@/lib/admin-kit/ui/markdown-editor"
import type { EditState } from "@/lib/admin/edit-state"
import type { BlogCategoryOption } from "@/lib/admin/entities/blog-post"
import {
  BLOG_POST_FIELDS,
  type BlogPostData,
  blogPostPath,
  blogPostPublishSchema,
  EMPTY_BLOG_POST,
  HASHTAG_MAX,
} from "@/lib/admin/entities/blog-post-schema"
import { formatAdminDate } from "@/lib/admin/format"
import { mediaPreset } from "@/lib/admin/media-presets"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { HOT_OFFER_CATEGORY } from "@/lib/db/blog-entity"

import { EntityEditor } from "./entity-editor"
import { CheckboxField, Field, FormCard } from "./form-field"
import { HashtagField } from "./hashtag-field"
import { LiveTile } from "./live-tile"
import { MediaField } from "./media-field"
import { SlugField } from "./slug-field"

/**
 * Trang sửa Bài viết (#166): Thông tin chung · Nội dung (Markdown) · Ảnh · Lịch sử. Gỡ xuống thay cho xoá (D18):
 * đổi trạng thái trên form, Xuất bản mới rời site; bài chưa từng lên site thì xoá được nháp.
 */
export function BlogPostForm({
  state,
  isNew,
  categories,
  today,
  liveImage,
}: {
  state: EditState<BlogPostData>
  isNew: boolean
  categories: BlogCategoryOption[]
  /** Hôm nay theo giờ Việt Nam: ngày đăng mặc định của bài mới. */
  today: string
  /** Ảnh của bản đang trên site (URL), rỗng khi chưa có. */
  liveImage: string
}) {
  const hotLabel = categories.find((c) => c.slug === HOT_OFFER_CATEGORY)?.label ?? "Ưu đãi"
  return (
    <EntityEditor<BlogPostData>
      type="blog-post"
      state={state}
      isNew={isNew}
      empty={{ ...EMPTY_BLOG_POST, publishedAt: today }}
      publishSchema={blogPostPublishSchema}
      fieldLabels={BLOG_POST_FIELDS}
      section={{ label: "Bài viết", href: ADMIN_SECTIONS.blogPosts }}
      title={(values) => values.title}
      untitled="Bài viết mới"
      live={({ published, dirty, badge }) =>
        // Bài Gỡ xuống không còn trang nào: khách không thấy gì để hiện ở đây.
        published?.status === "dang_hien" ? (
          <LiveTile
            image={liveImage}
            title={published.title}
            meta={`Đăng ngày ${formatAdminDate(published.publishedAt, today)}`}
            differs={dirty || badge === "changed"}
            href={blogPostPath(published.slug)}
          />
        ) : null
      }
      preview={{ path: (values) => (values.status === "go_xuong" ? "/blog" : blogPostPath(values.slug || state.published?.slug || "")) }}
      badge={(form) => (form.badge === "published" && form.values.status === "go_xuong" ? "unpublished" : null)}
      danger={
        state.published
          ? undefined
          : {
              label: "Xoá bài viết",
              consequence: () => "Nháp của bài này bị xoá. Bài chưa từng lên site.",
              inUse: (count) => `Không xoá được: ${count} mục đang dùng bài này.`,
              deleted: "Đã xoá bài viết.",
            }
      }
      dangerActions={({ values, setValue, published }) =>
        published
          ? [
              values.status === "dang_hien"
                ? {
                    label: "Gỡ xuống",
                    consequence:
                      "Sau khi Xuất bản, bài rời trang Blog, trang chủ, Ô tìm kiếm và sitemap; link của bài báo không tìm thấy. Nội dung vẫn ở đây, hiện lại được bất cứ lúc nào.",
                    pendingLabel: "Đang đổi…",
                    run: async () => {
                      setValue("status", "go_xuong")
                      return { ok: true }
                    },
                  }
                : {
                    label: "Hiện lại trên site",
                    consequence: "Sau khi Xuất bản, bài trở lại trang Blog, trang chủ, Ô tìm kiếm và sitemap ở đúng link cũ.",
                    pendingLabel: "Đang đổi…",
                    run: async () => {
                      setValue("status", "dang_hien")
                      return { ok: true }
                    },
                  },
            ]
          : []
      }
      tabs={({ values, setValue, errors, published }) => [
        {
          id: "chung",
          label: "Thông tin chung",
          fields: ["title", "slug", "category", "publishedAt", "excerpt", "hotOffer", "hashtags", "status"],
          content: (
            <div className="space-y-4">
              {values.status === "go_xuong" ? (
                <p role="status" className="rounded-[18px] bg-ad-s px-5 py-4 font-medium text-ad-red">
                  {published?.status === "go_xuong"
                    ? "Bài đang Gỡ xuống: khách không thấy bài ở đâu trên site. Bấm “Hiện lại trên site” ở Vùng nguy hiểm rồi Xuất bản để đưa bài trở lại."
                    : "Bài sẽ rời site khi bạn bấm Xuất bản. Khách vẫn thấy bài cho tới lúc đó."}
                </p>
              ) : null}
              <FormCard>
                <Field name="title" label={BLOG_POST_FIELDS.title} error={errors.title}>
                  {(control) => <Input {...control} value={values.title} onChange={(e) => setValue("title", e.target.value)} />}
                </Field>
                <SlugField value={values.slug} onChange={(slug) => setValue("slug", slug)} source={values.title} redirect={{ published: published?.slug ?? null, path: blogPostPath }} error={errors.slug} />
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field name="category" label={BLOG_POST_FIELDS.category} error={errors.category}>
                    {(control) => (
                      <Select {...control} value={values.category} onChange={(e) => setValue("category", e.target.value)}>
                        <option value="">Chọn chuyên mục…</option>
                        {categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.label}
                          </option>
                        ))}
                      </Select>
                    )}
                  </Field>
                  <Field name="publishedAt" label={BLOG_POST_FIELDS.publishedAt} error={errors.publishedAt} hint="Site xếp bài mới nhất lên trước theo ngày này.">
                    {(control) => <Input {...control} type="date" value={values.publishedAt} onChange={(e) => setValue("publishedAt", e.target.value)} />}
                  </Field>
                </div>
                <Field name="excerpt" label={BLOG_POST_FIELDS.excerpt} error={errors.excerpt} hint="Hai ba câu trên thẻ bài, cũng là mô tả khi chia sẻ link.">
                  {(control) => <Textarea {...control} rows={3} value={values.excerpt} onChange={(e) => setValue("excerpt", e.target.value)} />}
                </Field>
                <CheckboxField
                  name="hotOffer"
                  label="Ưu đãi hot"
                  hint={`Hiện ở khối “Ưu đãi hot” trên trang chủ và trang Blog. Chỉ dùng cho bài thuộc chuyên mục ${hotLabel}.`}
                  checked={values.hotOffer}
                  onChange={(checked) => setValue("hotOffer", checked)}
                  error={errors.hotOffer}
                />
                <HashtagField
                  label={BLOG_POST_FIELDS.hashtags}
                  value={values.hashtags}
                  onChange={(tags) => setValue("hashtags", tags)}
                  max={HASHTAG_MAX}
                  hint="Hiện cuối bài; bấm vào ra danh sách bài cùng chủ đề. Bài trùng chuyên mục và hashtag được gợi ý là bài liên quan."
                  error={errors.hashtags}
                />
              </FormCard>
            </div>
          ),
        },
        {
          id: "noi-dung",
          label: "Nội dung",
          fields: ["body"],
          content: (
            <FormCard>
              <Field name="body" label={BLOG_POST_FIELDS.body} error={errors.body}>
                {(control) => (
                  <MarkdownEditor {...control} label={BLOG_POST_FIELDS.body} value={values.body} onChange={(markdown) => setValue("body", markdown)} minHeight={360} />
                )}
              </Field>
            </FormCard>
          ),
        },
        {
          id: "anh",
          label: "Ảnh",
          fields: ["image", "imagePath"],
          content: (
            <FormCard>
              <MediaField
                name="image"
                label={BLOG_POST_FIELDS.image}
                value={values.image}
                onChange={(image) => {
                  // Bỏ ảnh có sẵn (không thuộc Thư viện) → xoá đường dẫn; chọn ảnh Thư viện → ảnh có sẵn không dùng nữa.
                  if (image || values.image === null) setValue("imagePath", "")
                  setValue("image", image)
                }}
                expected={mediaPreset("anh-bai-viet")!}
                legacy={values.imagePath ? { url: values.imagePath, label: "Ảnh có sẵn từ bản dựng site" } : undefined}
                hint="Hiện trên thẻ bài (cắt vừa khung) và đầu trang bài. Mô tả ảnh (alt) bắt buộc."
                error={errors.image}
              />
            </FormCard>
          ),
        },
      ]}
    />
  )
}
