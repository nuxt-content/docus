import { z } from 'zod'

// A declared schema replaces inference in comark-content, so list every frontmatter field Docus reads.
export const docsSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  seo: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    ogImage: z.string().optional(),
  }).optional(),
  navigation: z.any().optional(),
  sitemap: z.boolean().optional(),
  modifiedAt: z.string().optional(),
  links: z.array(z.object({
    label: z.string(),
    icon: z.string(),
    to: z.string(),
    target: z.string().optional(),
  })).optional(),
})
