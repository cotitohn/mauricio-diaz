import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const problem = z.object({
  title: z.string(),
  problem: z.string(),
  result: z.string(),
});

const layer = z.object({
  id: z.string(),
  node: z.string(),
  size: z.enum(['large', 'mid', 'small']),
  heading: z.string(),
  text: z.string(),
});

const site = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/site' }),
  schema: z.object({
    locale: z.enum(['es', 'en']),
    htmlLang: z.string(),
    ogLocale: z.string(),
    title: z.string(),
    description: z.string(),
    ogAlt: z.string(),
    skip: z.string(),
    positioning: z.string(),
    jobTitle: z.string(),
    knowsAbout: z.array(z.string()).min(1),
    nav: z.array(z.object({ href: z.string(), label: z.string() })).min(1),
    hero: z.object({
      node: z.string(),
      studio: z.string(),
      cta: z.string(),
      seeking: z.string(),
      waMessage: z.string(),
    }),
    solves: z.object({
      id: z.string(),
      node: z.string(),
      heading: z.string(),
      lede: z.string(),
      problemLabel: z.string(),
      resultLabel: z.string(),
      items: z.array(problem).min(3).max(4),
      nda: z.string(),
    }),
    plan: z.object({
      id: z.string(),
      lede: z.string(),
      layers: z.array(layer).min(4).max(4),
    }),
    agents: z.object({
      id: z.string(),
      node: z.string(),
      heading: z.string(),
      text: z.string(),
    }),
    log: z.object({
      id: z.string(),
      heading: z.string(),
      lede: z.string(),
      repo: z.string(),
      pages: z.string(),
      pushed: z.string(),
      asPublished: z.string(),
    }),
    faq: z.object({
      id: z.string(),
      heading: z.string(),
      lede: z.string(),
      items: z.array(z.object({ q: z.string(), a: z.string() })).min(5).max(6),
    }),
    facts: z.object({
      id: z.string(),
      heading: z.string(),
      updated: z.string(),
      items: z.array(z.object({ term: z.string(), detail: z.string() })).min(1),
    }),
    contact: z.object({
      id: z.string(),
      node: z.string(),
      heading: z.string(),
      lede: z.string(),
      noHours: z.string(),
      messageLabel: z.string(),
      phoneLabel: z.string(),
    }),
    footer: z.object({
      portfolio: z.string(),
      updated: z.string(),
      monogram: z.string(),
      fonts: z.string(),
      langLabel: z.string(),
    }),
    cotas: z.object({
      version: z.string(),
      build: z.string(),
      weight: z.string(),
      js: z.string(),
      seedLive: z.string(),
      seedFixed: z.string(),
    }),
    labels: z.object({
      node: z.string(),
    }),
  }),
});

export const collections = { site };
