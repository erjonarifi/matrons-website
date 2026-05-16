export type Role = 'client' | 'admin';

export interface Profile {
  id: string;
  full_name: string;
  role: Role;
  created_at: string;
}

export interface FilterCategory {
  id: string;
  name: string;
  display_order: number;
  created_at: string;
  options?: FilterOption[];
}

export interface FilterOption {
  id: string;
  category_id: string;
  value: string;
  display_order: number;
  category?: FilterCategory;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  display_order: number;
  is_visible: boolean;
  created_at: string;
}

export type ContentBlockType =
  | 'heading'
  | 'paragraph'
  | 'button'
  | 'instagram_dm'
  | 'spacer'
  | 'image';

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  // heading
  text?: string;
  // paragraph (HTML from Tiptap)
  html?: string;
  // button
  label?: string;
  href?: string;
  variant?: 'filled' | 'outline';
  // image
  image_url?: string;
  cloudinary_public_id?: string;
  // spacer
  size?: 'sm' | 'md' | 'lg';
}

export interface DressImage {
  id: string;
  dress_id: string;
  image_url: string;
  cloudinary_public_id: string;
  display_order: number;
}

export interface Dress {
  id: string;
  title: string;
  collection_id: string | null;
  cover_image_url: string | null;
  cover_cloudinary_id: string | null;
  is_featured: boolean;
  is_visible: boolean;
  display_order: number;
  instagram_url: string | null;
  content_blocks: ContentBlock[];
  created_at: string;
  collection?: Collection;
  images?: DressImage[];
  filter_options?: FilterOption[];
}

export interface SavedDress {
  id: string;
  user_id: string;
  dress_id: string;
  created_at: string;
  dress?: Dress;
}

export interface SiteSettings {
  instagram_profile_url: string;
  homepage_headline: string;
  homepage_subtitle: string;
  about_text: string;
}

export type Locale = 'sq' | 'en' | 'mk' | 'de' | 'fr';
export const locales: Locale[] = ['sq', 'en', 'mk', 'de', 'fr'];
export const defaultLocale: Locale = 'sq';
