-- Migration viết tay (drizzle-kit không sinh trigger). CONTEXT.md → Ưu đãi:
-- `hot_offer` chỉ hợp lệ cho bài thuộc chuyên mục `uu-dai`. CHECK không nhìn được sang bảng
-- blog_categories nên dùng trigger. zod ở Trang quản trị kiểm tra cùng quy tắc để báo lỗi sớm.
CREATE FUNCTION blog_posts_hot_offer_only_uu_dai() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.hot_offer AND NOT EXISTS (
    SELECT 1 FROM blog_categories WHERE id = NEW.category_id AND slug = 'uu-dai'
  ) THEN
    RAISE EXCEPTION 'hot_offer chỉ dùng cho bài thuộc chuyên mục uu-dai (bài %)', NEW.slug
      USING ERRCODE = 'check_violation', CONSTRAINT = 'blog_posts_hot_offer_only_uu_dai';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER blog_posts_hot_offer_only_uu_dai
  BEFORE INSERT OR UPDATE OF hot_offer, category_id ON blog_posts
  FOR EACH ROW EXECUTE FUNCTION blog_posts_hot_offer_only_uu_dai();
--> statement-breakpoint
-- Đổi slug chuyên mục `uu-dai` khi còn bài hot_offer cũng làm gãy quy tắc → chặn.
CREATE FUNCTION blog_categories_keep_uu_dai_slug() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.slug = 'uu-dai' AND NEW.slug <> 'uu-dai' AND EXISTS (
    SELECT 1 FROM blog_posts WHERE category_id = OLD.id AND hot_offer
  ) THEN
    RAISE EXCEPTION 'Không đổi slug chuyên mục uu-dai khi còn bài hot_offer'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'blog_categories_keep_uu_dai_slug';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER blog_categories_keep_uu_dai_slug
  BEFORE UPDATE OF slug ON blog_categories
  FOR EACH ROW EXECUTE FUNCTION blog_categories_keep_uu_dai_slug();
