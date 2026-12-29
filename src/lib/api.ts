import type {
  Achievement,
  ApiResponse,
  Education,
  Experience,
  GalleryItem,
  HeroSlide,
  PaginatedResponse,
  PaginationMeta,
  Profile,
  Project,
  SiteSettings,
  Skill,
  SocialLink,
  Technology,
} from '@/types/api';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || 'http://localhost:5000/api/v1';

interface FetchOptions {
  tags: string[];
  revalidate?: number;
}

const DEFAULT_META: PaginationMeta = {
  page: 1,
  limit: 9,
  total: 0,
  totalPages: 1,
};

export async function fetchApi<T>(
  endpoint: string,
  options: FetchOptions
): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      next: {
        tags: options.tags,
        revalidate: options.revalidate ?? 300,
      },
    });

    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<T>;
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function fetchPaginatedApi<T>(
  endpoint: string,
  options: FetchOptions
): Promise<{ data: T[]; meta: PaginationMeta }> {
  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      next: {
        tags: options.tags,
        revalidate: options.revalidate ?? 300,
      },
    });

    if (!res.ok) return { data: [], meta: DEFAULT_META };
    const json = (await res.json()) as PaginatedResponse<T>;
    return {
      data: Array.isArray(json.data) ? json.data : [],
      meta: json.meta ?? DEFAULT_META,
    };
  } catch {
    return { data: [], meta: DEFAULT_META };
  }
}

export async function getProfile(): Promise<Profile | null> {
  return fetchApi<Profile>('/profile', { tags: ['profile'] });
}

export async function getSocialLinks(): Promise<SocialLink[]> {
  return (await fetchApi<SocialLink[]>('/social-links', { tags: ['social-links'] })) ?? [];
}

export async function getSkills(): Promise<Skill[]> {
  return (await fetchApi<Skill[]>('/skills', { tags: ['skills'] })) ?? [];
}

export async function getTechnologies(): Promise<Technology[]> {
  return (await fetchApi<Technology[]>('/technologies', { tags: ['technologies'] })) ?? [];
}

export async function getFeaturedProjects(): Promise<Project[]> {
  return (await fetchApi<Project[]>('/projects/featured', { tags: ['projects'] })) ?? [];
}

export async function getProjects(params?: {
  page?: number;
  limit?: number;
  search?: string;
  technology?: string;
  category?: string;
}): Promise<{ data: Project[]; meta: PaginationMeta }> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  if (params?.search) qs.set('search', params.search);
  if (params?.technology) qs.set('technology', params.technology);
  if (params?.category) qs.set('category', params.category);

  const query = qs.toString();
  return fetchPaginatedApi<Project>(`/projects${query ? `?${query}` : ''}`, {
    tags: ['projects'],
  });
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  return fetchApi<Project>(`/projects/${encodeURIComponent(slug)}`, { tags: ['projects'] });
}

export async function getExperiences(): Promise<Experience[]> {
  return (await fetchApi<Experience[]>('/experiences', { tags: ['experiences'] })) ?? [];
}

export async function getEducations(): Promise<Education[]> {
  return (await fetchApi<Education[]>('/educations', { tags: ['educations'] })) ?? [];
}

export async function getAchievements(): Promise<Achievement[]> {
  return (await fetchApi<Achievement[]>('/achievements', { tags: ['achievements'] })) ?? [];
}

export async function getGallery(): Promise<GalleryItem[]> {
  return (await fetchApi<GalleryItem[]>('/gallery', { tags: ['gallery'] })) ?? [];
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  return (await fetchApi<HeroSlide[]>('/hero-slides', { tags: ['hero-slides'] })) ?? [];
}

export async function getSettings(): Promise<SiteSettings> {
  return (await fetchApi<SiteSettings>('/settings', { tags: ['settings'] })) ?? {};
}
