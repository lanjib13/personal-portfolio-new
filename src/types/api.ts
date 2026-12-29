export type ContentStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface Profile {
  id: string;
  name: string;
  headline: string;
  bio: string;
  photoUrl: string | null;
  cvUrl: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  updatedAt: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  sortOrder: number;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  icon: string | null;
  sortOrder: number;
}

export interface Technology {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

export interface ProjectImage {
  id: string;
  projectId: string;
  imageUrl: string;
  caption: string | null;
  sortOrder: number;
}

export interface ProjectTechnology {
  projectId: string;
  technologyId: string;
  technology: Technology;
}

export interface ProjectExtraLink {
  label: string;
  url: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  category: string | null;
  thumbnailUrl: string | null;
  githubUrl: string | null;
  githubFrontendUrl?: string | null;
  githubBackendUrl?: string | null;
  demoUrl: string | null;
  extraLinks?: ProjectExtraLink[];
  status: ContentStatus;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  images: ProjectImage[];
  technologies: ProjectTechnology[];
}

export interface Experience {
  id: string;
  organization: string;
  position: string;
  description: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
}

export interface Education {
  id: string;
  institution: string;
  major: string;
  description: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  organizer: string | null;
  achievementDate: string;
  imageUrl: string | null;
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface HeroSlide {
  id: string;
  subtitle: string | null;
  title: string;
  description: string | null;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  site_name?: string;
  favicon_url?: string;
  hero_bg_url?: string;
  seo_title?: string;
  seo_description?: string;
  accent_color?: string;
  lanyard_color?: string;
  default_theme?: 'light' | 'dark' | 'system';
  privacy_policy_content?: string;
  [key: string]: string | undefined;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: PaginationMeta;
}

export interface AdminUser {
  id: string;
  email: string;
  isActive: boolean;
  createdAt?: string;
}

export type MessageStatus = 'UNREAD' | 'READ' | 'REPLIED';

export interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  status: MessageStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalProjects: number;
  projectsByStatus: {
    draft: number;
    published: number;
    archived: number;
  };
  totalSkills: number;
  totalExperiences: number;
  totalAchievements: number;
  unreadMessages: number;
  totalMessages: number;
}

export interface RecentProjectSummary {
  id: string;
  title: string;
  slug: string;
  status: ContentStatus;
  isFeatured: boolean;
  thumbnailUrl: string | null;
  updatedAt: string;
}
