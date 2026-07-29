import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  users: defineTable({
    name: v.optional(v.string()),
    email: v.optional(v.string()),
  }),

  profiles: defineTable({
    userId: v.id('users'),
    email: v.string(),
    full_name: v.optional(v.string()),
    avatar_url: v.optional(v.string()),
    role: v.union(v.literal('user'), v.literal('admin')),
    preferred_language: v.string(),
  }).index('by_userId', ['userId']),

  movies: defineTable({
    title: v.string(),
    title_fr: v.optional(v.string()),
    title_rw: v.optional(v.string()),
    title_sw: v.optional(v.string()),
    description: v.optional(v.string()),
    description_fr: v.optional(v.string()),
    description_rw: v.optional(v.string()),
    description_sw: v.optional(v.string()),
    type: v.union(v.literal('movie'), v.literal('series')),
    poster_url: v.optional(v.string()),
    backdrop_url: v.optional(v.string()),
    trailer_url: v.optional(v.string()),
    bunny_video_id: v.optional(v.string()),
    bunny_library_id: v.optional(v.string()),
    release_year: v.optional(v.number()),
    duration_minutes: v.optional(v.number()),
    language: v.optional(v.string()),
    genre: v.optional(v.array(v.string())),
    rating: v.optional(v.number()),
    views_count: v.number(),
    is_published: v.boolean(),
    is_featured: v.boolean(),
    is_trending: v.boolean(),
    is_new: v.optional(v.boolean()),
    interpreter_ids: v.optional(v.array(v.id('interpreters'))),
    created_by: v.optional(v.id('users')),
  })
    .index('by_published', ['is_published'])
    .index('by_type', ['type'])
    .index('by_featured', ['is_featured'])
    .index('by_trending', ['is_trending']),

  episodes: defineTable({
    movie_id: v.id('movies'),
    season_number: v.number(),
    episode_number: v.number(),
    title: v.string(),
    title_fr: v.optional(v.string()),
    title_rw: v.optional(v.string()),
    title_sw: v.optional(v.string()),
    description: v.optional(v.string()),
    description_fr: v.optional(v.string()),
    description_rw: v.optional(v.string()),
    description_sw: v.optional(v.string()),
    bunny_video_id: v.optional(v.string()),
    bunny_library_id: v.optional(v.string()),
    duration_minutes: v.optional(v.number()),
    thumbnail_url: v.optional(v.string()),
  }).index('by_movie', ['movie_id']),

  watchlist: defineTable({
    user_id: v.id('users'),
    movie_id: v.id('movies'),
  })
    .index('by_user', ['user_id'])
    .index('by_user_movie', ['user_id', 'movie_id']),

  watch_history: defineTable({
    user_id: v.id('users'),
    movie_id: v.id('movies'),
    episode_id: v.optional(v.id('episodes')),
    progress_seconds: v.number(),
    last_watched_at: v.number(),
    completed: v.boolean(),
  })
    .index('by_user', ['user_id'])
    .index('by_user_movie', ['user_id', 'movie_id']),

  interpreters: defineTable({
    name: v.string(),
    bio: v.optional(v.string()),
    image_url: v.optional(v.string()),
    photo_url: v.optional(v.string()),
    created_by: v.optional(v.id('users')),
  }),

  comments: defineTable({
    user_id: v.optional(v.id('users')),
    guest_name: v.optional(v.string()),
    movie_id: v.id('movies'),
    content: v.string(),
    edited: v.optional(v.boolean()),
    updated_at: v.optional(v.number()),
  })
    .index('by_movie', ['movie_id'])
    .index('by_user', ['user_id']),

  advertisements: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    image_url: v.optional(v.string()),
    media_url: v.optional(v.string()),
    link_url: v.optional(v.string()),
    click_url: v.optional(v.string()),
    placement: v.optional(v.union(v.literal('banner'), v.literal('sidebar'), v.literal('popup'))),
    position: v.optional(v.string()),
    type: v.optional(v.union(v.literal('preroll'), v.literal('banner'), v.literal('midroll'))),
    is_active: v.boolean(),
    start_date: v.optional(v.number()),
    end_date: v.optional(v.number()),
    clicks_count: v.optional(v.number()),
    duration_seconds: v.optional(v.number()),
    skip_after_seconds: v.optional(v.number()),
    created_by: v.optional(v.id('users')),
  }).index('by_active', ['is_active']),
});
