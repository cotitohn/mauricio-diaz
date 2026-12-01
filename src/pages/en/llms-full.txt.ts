import type { APIRoute } from 'astro';
import en from '../../content/site/en.json';
import facts from '../../generated/facts.json';
import { renderLlmsFull } from '../../lib/render-text.mjs';

export const GET: APIRoute = () =>
  new Response(renderLlmsFull(en, facts), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
