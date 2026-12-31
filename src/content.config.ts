import { glob } from "astro/loaders"
import { defineCollection, reference } from "astro:content"
import { z } from "astro/zod"

const authors = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.md",
    base: "./src/content/authors",
  }),
  schema: z.object({
    name: z.string(),
    pronouns: z.string().optional(),
    avatar: z.url().or(z.string().startsWith("/")).optional(),
    bio: z.string().optional(),
    mail: z.email().optional(),
    socials: z.record(z.string(), z.url()).optional(),
  }),
})

const blog = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.md",
    base: "./src/content/blog",
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      order: z.number().optional(),
      tags: z.array(z.string()).optional(),
      authors: z.array(reference("authors")),
      image: image().optional(),
      draft: z.boolean().optional(),
      featured: z.boolean().optional(),
    }),
})

const projects = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.md",
    base: "./src/content/projects",
  }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      description: z.string(),
      link: z.url(),
      tags: z.array(z.string()).optional(),
      image: image().optional(),
      startDate: z.coerce.date().optional(),
      endDate: z.coerce.date().optional(),
    }),
})

const slms = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.md",
    base: "./src/content/slms",
  }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    task: z.string(),
    accuracy: z.string(),
    gpu: z.string(),
    status: z.enum(["LIVE", "COMING SOON"]),
    industry: z.array(z.string()),
    modelUrl: z.url().optional(),
    codeUrl: z.url().optional(),
    description: z.string(),
    category: z.string(),
  }),
})

const architectures = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.md",
    base: "./src/content/architectures",
  }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    problem: z.string(),
    stack: z.array(z.string()),
    description: z.string(),
    category: z.string(),
  }),
})

const proofPoints = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.md",
    base: "./src/content/proof-points",
  }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    problem: z.string(),
    stack: z.array(z.string()),
    status: z.enum(["LIVE", "COMING SOON"]),
    videoUrl: z.url().optional(),
    codeUrl: z.url(),
    guideUrl: z.url().optional(),
    description: z.string(),
  }),
})

export const collections = {
  blog,
  authors,
  projects,
  slms,
  architectures,
  proofPoints,
}
