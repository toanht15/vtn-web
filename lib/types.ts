export type NavItem = {
  label: string
  href: string
}

export type CourseCategory = {
  label: string
}

export type CourseListing = {
  slug: string
  category: string
  university: string
  code: string
  title: string
  teachers: string
  schedule: string
  audience: string
  certificate: string
  format: string
  tuition: string
  image: string
  imageAlt: string
}

export type CourseSummary = {
  title: string
  meta: string
  tag?: string
}

export type BlogPost = {
  title: string
  meta: string
  excerpt?: string
  tag?: string
  slug?: string
  body?: string
  image?: string
  imageAlt?: string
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

export type SocialLink = {
  label: string
  href: string
}
