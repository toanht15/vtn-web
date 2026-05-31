export type NavItem = {
  label: string
  href: string
}

export type CourseCategory = {
  label: string
}

export type CourseDetail = {
  slug: string
  title: string
  category: string
  university: string
  cohort: string
  instructors: string[]
  openDate: string
  schedule: string
  tuition: number
  groupDiscount: number
  targetAudience: string
  syllabus: { title: string; description: string }[]
  certificateNote: string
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
