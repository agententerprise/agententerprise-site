import type { SvgComponent } from "astro/types"
import GitHub from "@/assets/icons/github.svg"
import RSS from "@/assets/icons/rss.svg"

export const SITE = {
  title: "AgentEnterprise",
  description:
    "A repository of enterprise SLMs, architectures, and proof points",
  locale: "en-US",
  dir: "ltr",
  defaultPageImage: "/static/opengraph-image.png",
  defaultPostImage: "/static/1200x630.png",
} as const

export const NAVIGATION = [
  { href: "/architectures", label: "Architectures" },
  { href: "/slms", label: "SLMs" },
  { href: "/proof-points", label: "Proof Points" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
]

export const SOCIALS: { href: string; label: string; icon: SvgComponent }[] = [
  { href: "https://github.com/agententerprise", label: "GitHub", icon: GitHub },
  { href: "/rss.xml", label: "RSS", icon: RSS },
]
