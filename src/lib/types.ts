export interface SiteSettings {
  id: number;
  hero_title: string;
  hero_subtitle: string;
  hero_cta_text: string;
  hero_cta_link: string;
  bio_short: string;
  mission: string;
  vision: string;
  social_linkedin: string;
  social_twitter: string;
  social_substack: string;
  social_github: string;
  chatbot_embed_code: string;
  contact_email: string;
  phone: string;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featured_image: string;
  published_date: string;
  status: 'published' | 'draft' | 'archived';
  ai_disclosure: string;
  tags: TagRelation[];
}

export interface TagRelation {
  id: number;
  blog_posts_id: number;
  tags_id: Tag;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface CaseStudy {
  id: number;
  title: string;
  slug: string;
  client_name: string;
  client_type: string;
  challenge: string;
  approach: string;
  solution: string;
  results: string;
  testimonial: string;
  testimonial_author: string;
  testimonial_title: string;
  featured_image: string;
  gallery: string[];
  external_link: string;
  status: 'published' | 'draft';
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  description: string;
  featured_image: string;
  category: string;
  technologies: string[];
  featured: boolean;
  external_link: string;
  status: 'published' | 'draft';
}

export interface Service {
  id: number;
  title: string;
  description: string;
  pricing: string;
  features: string[];
  audience: string;
  cta_text: string;
  cta_link: string;
  icon: string;
  sort: number;
}

export interface Framework {
  id: number;
  title: string;
  slug: string;
  description: string;
  content: string;
  icon: string;
  sort: number;
}

export interface Testimonial {
  id: number;
  quote: string;
  author_name: string;
  author_title: string;
  organization: string;
  featured: boolean;
}

export interface TimelineEvent {
  id: number;
  year: string;
  title: string;
  description: string;
  sort: number;
}

export interface Agent {
  id: number;
  name: string;
  assistant_id: string;
  description: string;
  placeholder: string;
  sort: number;
  status: 'published' | 'draft';
}

export interface DirectusSchema {
  site_settings: SiteSettings;
  blog_posts: BlogPost[];
  case_studies: CaseStudy[];
  projects: Project[];
  services: Service[];
  frameworks: Framework[];
  testimonials: Testimonial[];
  timeline_events: TimelineEvent[];
  tags: Tag[];
  agents: Agent[];
}
