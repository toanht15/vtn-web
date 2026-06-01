export type NavItem = {
  label: string
  href: string
}

export type CourseCategory = {
  label: string
}

export type CourseSummary = {
  title: string
  meta: string
  tag?: string
}

export type ImageAsset = {
  src: string
  alt: string
}

export type BlogPost = {
  title: string
  meta: string
  excerpt?: string
  tag?: string
  slug?: string
  body?: string
  image?: ImageAsset
}

export type OfferItem = {
  title: string
  meta: string
  tag: string
  image: ImageAsset
}

export type FaqItem = {
  question: string
  answer: string
}

export type FooterContact = {
  label: string
  value: string
}

export type PartnerBadge = {
  label: string
  size: number
  background: string
  fontSize: number
}
