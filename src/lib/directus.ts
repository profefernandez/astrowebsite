import { createDirectus, rest, readItems, readSingleton, staticToken } from '@directus/sdk';
import type { DirectusSchema, BlogPost, CaseStudy, Project, Service, Framework, Testimonial, TimelineEvent, SiteSettings, Tag, Agent } from './types';

const DIRECTUS_URL = import.meta.env.PUBLIC_DIRECTUS_URL || 'http://localhost:8055';
const DIRECTUS_TOKEN = import.meta.env.DIRECTUS_TOKEN || '';

const client = createDirectus<DirectusSchema>(DIRECTUS_URL)
  .with(staticToken(DIRECTUS_TOKEN))
  .with(rest());

// --- Site Settings ---
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    return await client.request(readSingleton('site_settings'));
  } catch {
    return getDefaultSiteSettings();
  }
}

// --- Blog Posts ---
export async function getBlogPosts(): Promise<BlogPost[]> {
  try {
    return await client.request(
      readItems('blog_posts', {
        filter: { status: { _eq: 'published' } },
        sort: ['-published_date'],
        fields: ['*', 'tags.tags_id.*'],
      })
    ) as BlogPost[];
  } catch {
    return [];
  }
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  try {
    const posts = await client.request(
      readItems('blog_posts', {
        filter: { slug: { _eq: slug }, status: { _eq: 'published' } },
        fields: ['*', 'tags.tags_id.*'],
        limit: 1,
      })
    ) as BlogPost[];
    return posts[0] || null;
  } catch {
    return null;
  }
}

export async function getBlogPostsByTag(tagSlug: string): Promise<BlogPost[]> {
  try {
    return await client.request(
      readItems('blog_posts', {
        filter: {
          status: { _eq: 'published' },
          tags: { tags_id: { slug: { _eq: tagSlug } } },
        },
        sort: ['-published_date'],
        fields: ['*', 'tags.tags_id.*'],
      })
    ) as BlogPost[];
  } catch {
    return [];
  }
}

// --- Case Studies ---
export async function getCaseStudies(): Promise<CaseStudy[]> {
  try {
    return await client.request(
      readItems('case_studies', {
        filter: { status: { _eq: 'published' } },
        fields: ['*'],
      })
    ) as CaseStudy[];
  } catch {
    return [];
  }
}

export async function getCaseStudy(slug: string): Promise<CaseStudy | null> {
  try {
    const studies = await client.request(
      readItems('case_studies', {
        filter: { slug: { _eq: slug }, status: { _eq: 'published' } },
        limit: 1,
      })
    ) as CaseStudy[];
    return studies[0] || null;
  } catch {
    return null;
  }
}

// --- Projects ---
export async function getProjects(): Promise<Project[]> {
  try {
    return await client.request(
      readItems('projects', {
        filter: { status: { _eq: 'published' } },
        fields: ['*'],
      })
    ) as Project[];
  } catch {
    return [];
  }
}

export async function getFeaturedProjects(): Promise<Project[]> {
  try {
    return await client.request(
      readItems('projects', {
        filter: { status: { _eq: 'published' }, featured: { _eq: true } },
        fields: ['*'],
        limit: 6,
      })
    ) as Project[];
  } catch {
    return [];
  }
}

export async function getProject(slug: string): Promise<Project | null> {
  try {
    const projects = await client.request(
      readItems('projects', {
        filter: { slug: { _eq: slug }, status: { _eq: 'published' } },
        limit: 1,
      })
    ) as Project[];
    return projects[0] || null;
  } catch {
    return null;
  }
}

// --- Services ---
export async function getServices(): Promise<Service[]> {
  try {
    return await client.request(
      readItems('services', {
        sort: ['sort'],
        fields: ['*'],
      })
    ) as Service[];
  } catch {
    return [];
  }
}

// --- Frameworks ---
export async function getFrameworks(): Promise<Framework[]> {
  try {
    return await client.request(
      readItems('frameworks', {
        sort: ['sort'],
        fields: ['*'],
      })
    ) as Framework[];
  } catch {
    return [];
  }
}

export async function getFramework(slug: string): Promise<Framework | null> {
  try {
    const frameworks = await client.request(
      readItems('frameworks', {
        filter: { slug: { _eq: slug } },
        limit: 1,
      })
    ) as Framework[];
    return frameworks[0] || null;
  } catch {
    return null;
  }
}

// --- Testimonials ---
export async function getTestimonials(): Promise<Testimonial[]> {
  try {
    return await client.request(
      readItems('testimonials', {
        fields: ['*'],
      })
    ) as Testimonial[];
  } catch {
    return [];
  }
}

export async function getFeaturedTestimonials(): Promise<Testimonial[]> {
  try {
    return await client.request(
      readItems('testimonials', {
        filter: { featured: { _eq: true } },
        fields: ['*'],
      })
    ) as Testimonial[];
  } catch {
    return [];
  }
}

// --- Timeline Events ---
export async function getTimelineEvents(): Promise<TimelineEvent[]> {
  try {
    return await client.request(
      readItems('timeline_events', {
        sort: ['sort'],
        fields: ['*'],
      })
    ) as TimelineEvent[];
  } catch {
    return [];
  }
}

// --- Tags ---
export async function getTags(): Promise<Tag[]> {
  try {
    return await client.request(
      readItems('tags', {
        fields: ['*'],
      })
    ) as Tag[];
  } catch {
    return [];
  }
}

// --- Agents ---
export async function getAgents(): Promise<Agent[]> {
  try {
    return await client.request(
      readItems('agents', {
        filter: { status: { _eq: 'published' } },
        sort: ['sort'],
        fields: ['*'],
      })
    ) as Agent[];
  } catch {
    return [];
  }
}

export async function getAgent(assistantId: string): Promise<Agent | null> {
  try {
    const agents = await client.request(
      readItems('agents', {
        filter: { assistant_id: { _eq: assistantId }, status: { _eq: 'published' } },
        limit: 1,
      })
    ) as Agent[];
    return agents[0] || null;
  } catch {
    return null;
  }
}

// --- Preview: fetch any item by collection + ID (ignores status) ---
export async function getPreviewItem<T = Record<string, unknown>>(
  collection: string,
  id: string | number,
): Promise<T | null> {
  try {
    const items = await client.request(
      readItems(collection as keyof DirectusSchema, {
        filter: { id: { _eq: id } },
        fields: ['*', ...(collection === 'blog_posts' ? ['tags.tags_id.*'] : [])],
        limit: 1,
      } as any)
    );
    return (items as T[])[0] || null;
  } catch (e) {
    console.error(`[preview] Failed to fetch ${collection}/${id}:`, e);
    return null;
  }
}

// --- Asset URL Helper ---
export function getAssetURL(id: string): string {
  if (!id) return '/placeholder.svg';
  return `${DIRECTUS_URL}/assets/${id}?access_token=${DIRECTUS_TOKEN}`;
}

// --- Default Site Settings (fallback when Directus is unavailable) ---
function getDefaultSiteSettings(): SiteSettings {
  return {
    id: 1,
    hero_title: 'Ethical AI for Human-Centered Practice',
    hero_subtitle: 'Helping professionals implement and integrate AI using the Learn/Build/Deploy framework',
    hero_cta_text: 'Book a Consultation',
    hero_cta_link: '/book',
    bio_short: 'Jason Fernandez, MA, LMSW — Social worker, psychology professor, and AI implementation specialist with 11+ years of experience helping professionals harness technology ethically.',
    mission: 'To bridge the gap between AI technology and human-centered professional practice.',
    vision: 'A world where every helping professional can leverage AI ethically and effectively.',
    social_linkedin: '',
    social_twitter: '',
    social_substack: '',
    social_github: '',
    chatbot_embed_code: '',
    contact_email: '',
    phone: '',
  };
}
