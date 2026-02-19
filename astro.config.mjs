// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';

// https://astro.build/config
export default defineConfig({
  site: 'https://60wattsofclarity.com',
  output: 'server',
  adapter: node({ mode: 'standalone' }),

  vite: {
    plugins: [tailwindcss()],
  },

  image: {
    domains: ['localhost'],
  },

  redirects: {
    '/portfolio': '/work',
    '/portfolio/[slug]': '/work/[slug]',
    '/case-studies': '/work',
    '/case-studies/[slug]': '/work/[slug]',
    '/blog': '/insights',
    '/blog/[slug]': '/insights/[slug]',
    '/blog/tag/[tag]': '/insights/tag/[tag]',
  },

  integrations: [sitemap()],
});