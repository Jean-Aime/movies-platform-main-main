export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: 'user' | 'admin';
  preferred_language: string;
  created_at: string;
  updated_at: string;
}

export interface Movie {
  id: string;
  title: string;
  title_fr?: string | null;
  title_rw?: string | null;
  title_sw?: string | null;
  description?: string | null;
  description_fr?: string | null;
  description_rw?: string | null;
  description_sw?: string | null;
  type: 'movie' | 'series';
  poster_url?: string | null;
  backdrop_url?: string | null;
  trailer_url?: string | null;
  bunny_video_id?: string | null;
  bunny_library_id?: string | null;
  release_year?: number | null;
  duration_minutes?: number | null;
  language?: string | null;
  genre?: string[] | null;
  rating?: number;
  views_count?: number;
  is_published: boolean;
  is_featured: boolean;
  is_trending: boolean;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Episode {
  id: string;
  movie_id: string;
  season_number: number;
  episode_number: number;
  title: string;
  description?: string | null;
  bunny_video_id?: string | null;
  bunny_library_id?: string | null;
  duration_minutes?: number | null;
  thumbnail_url?: string | null;
  created_at: string;
}

export interface WatchlistItem {
  id: string;
  user_id: string;
  movie_id: string;
  created_at: string;
  movie?: Movie;
}

export interface Advertisement {
  id: string;
  title: string;
  type: 'preroll' | 'banner' | 'midroll';
  media_url?: string | null;
  click_url?: string | null;
  image_url?: string | null;
  duration_seconds: number;
  is_active: boolean;
  skip_after_seconds: number;
  created_at: string;
}

export type Language = 'en' | 'fr' | 'rw' | 'sw';
