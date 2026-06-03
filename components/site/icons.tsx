import type { SVGProps } from "react"

export function StarLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <polygon
        points="12,2 15.5,9 23,10 17.5,15.5 19,23 12,19 5,23 6.5,15.5 1,10 8.5,9"
        fill="currentColor"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="0.5"
      />
    </svg>
  )
}

export function LogoMark({ compact = false }: { compact?: boolean }) {
  return compact ? (
    <div className="logo-grid" aria-hidden="true">
      <span style={{ background: "#5142f3" }} />
      <span style={{ background: "#0d47a1" }} />
      <span style={{ background: "#ef493d" }} />
      <span style={{ background: "#d4f500" }} />
    </div>
  ) : (
    <div className="grid h-[34px] w-[34px] place-items-center rounded-[7px] bg-vtn-purple text-white">
      <StarLogo className="h-5 w-5" />
    </div>
  )
}

export function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" {...props}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

export function GlobeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  )
}
