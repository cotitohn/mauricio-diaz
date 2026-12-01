import type { APIRoute } from 'astro';
import es from '../content/site/es.json';
import facts from '../generated/facts.json';
import { renderLlmsFull } from '../lib/render-text.mjs';

export const GET: APIRoute = () =>
  new Response(renderLlmsFull(es, facts), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
