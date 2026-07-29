import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

// ── Queries ────────────────────────────────────────────────────────────────

export const list = query({
  args: {
    type: v.optional(v.union(v.literal('movie'), v.literal('series'))),
    featured: v.optional(v.boolean()),
    trending: v.optional(v.boolean()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let movies = await ctx.db
      .query('movies')
      .withIndex('by_published', (q) => q.eq('is_published', true))
      .order('desc')
      .collect();
    if (args.type) movies = movies.filter((m) => m.type === args.type);
    if (args.featured) movies = movies.filter((m) => m.is_featured);
    if (args.trending) movies = movies.filter((m) => m.is_trending);
    if (args.limit) movies = movies.slice(0, args.limit);
    return movies;
  },
});

export const getFeatured = query({
  args: {},
  handler: async (ctx) => {
    const movies = await ctx.db
      .query('movies')
      .withIndex('by_published', (q) => q.eq('is_published', true))
      .collect();
    return movies.find((m) => m.is_featured) ?? movies[0] ?? null;
  },
});

export const getTrending = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const movies = await ctx.db
      .query('movies')
      .withIndex('by_published', (q) => q.eq('is_published', true))
      .collect();
    return movies
      .filter((m) => m.is_trending)
      .sort((a, b) => b._creationTime - a._creationTime)
      .slice(0, args.limit ?? 12);
  },
});

export const getRecent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('movies')
      .withIndex('by_published', (q) => q.eq('is_published', true))
      .order('desc')
      .take(args.limit ?? 12);
  },
});

export const getPopular = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const movies = await ctx.db
      .query('movies')
      .withIndex('by_published', (q) => q.eq('is_published', true))
      .order('desc')
      .take(args.limit ?? 12);
    return movies;
  },
});

export const getSeries = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const movies = await ctx.db
      .query('movies')
      .withIndex('by_published', (q) => q.eq('is_published', true))
      .order('desc')
      .collect();
    return movies.filter((m) => m.type === 'series').slice(0, args.limit ?? 12);
  },
});

export const getById = query({
  args: { id: v.id('movies') },
  handler: async (ctx, args) => ctx.db.get(args.id),
});

export const getRelated = query({
  args: { id: v.id('movies'), genre: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const movies = await ctx.db
      .query('movies')
      .withIndex('by_published', (q) => q.eq('is_published', true))
      .order('desc')
      .collect();
    return movies
      .filter((m) => m._id !== args.id && m.genre?.includes(args.genre))
      .slice(0, args.limit ?? 8);
  },
});

export const getByGenre = query({
  args: { genre: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const movies = await ctx.db
      .query('movies')
      .withIndex('by_published', (q) => q.eq('is_published', true))
      .order('desc')
      .collect();
    return movies
      .filter((m) => m.genre?.includes(args.genre))
      .slice(0, args.limit ?? 12);
  },
});

export const search = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    if (!args.query.trim()) return [];
    const q = args.query.toLowerCase();
    const movies = await ctx.db
      .query('movies')
      .withIndex('by_published', (q2) => q2.eq('is_published', true))
      .collect();
    return movies
      .filter((m) => {
        const titleMatch = m.title.toLowerCase().includes(q);
        const descMatch = m.description?.toLowerCase().includes(q);
        const genreMatch = m.genre?.some(g => g.toLowerCase().includes(q));
        const yearMatch = m.release_year?.toString().includes(q);
        const languageMatch = m.language?.toLowerCase().includes(q);
        return titleMatch || descMatch || genreMatch || yearMatch || languageMatch;
      })
      .sort((a, b) => {
        const aScore = a.title.toLowerCase().startsWith(q) ? 2 : a.title.toLowerCase().includes(q) ? 1 : 0;
        const bScore = b.title.toLowerCase().startsWith(q) ? 2 : b.title.toLowerCase().includes(q) ? 1 : 0;
        return bScore - aScore;
      })
      .slice(0, 20);
  },
});

export const adminList = query({
  args: {},
  handler: async (ctx) => {
    // Auth disabled - allow access
    return await ctx.db.query('movies').order('desc').collect();
  },
});

export const adminStats = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query('movies').collect();
    const profiles = await ctx.db.query('profiles').collect();
    const totalViews = all.reduce((sum, m) => sum + (m.views_count || 0), 0);

    // Views by genre
    const genreMap: Record<string, number> = {};
    for (const m of all) {
      const views = m.views_count || 0;
      if (m.type === 'series') {
        genreMap['Series'] = (genreMap['Series'] || 0) + views;
      }
      for (const g of m.genre ?? []) {
        genreMap[g] = (genreMap[g] || 0) + views;
      }
    }
    const genreViews = Object.entries(genreMap)
      .map(([genre, views]) => ({ genre, views }))
      .sort((a, b) => b.views - a.views);

    return {
      movies: all.filter((m) => m.type === 'movie').length,
      series: all.filter((m) => m.type === 'series').length,
      users: profiles.length,
      views: totalViews,
      genreViews,
      recent: all
        .sort((a, b) => b._creationTime - a._creationTime)
        .slice(0, 8)
        .map((m) => ({ _id: m._id, title: m.title, type: m.type, is_published: m.is_published, _creationTime: m._creationTime })),
    };
  },
});

// ── Mutations ──────────────────────────────────────────────────────────────

const movieFields = {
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
  is_published: v.boolean(),
  is_featured: v.boolean(),
  is_trending: v.boolean(),
  is_new: v.optional(v.boolean()),
  interpreter_ids: v.optional(v.array(v.id('interpreters'))),
};

export const create = mutation({
  args: movieFields,
  handler: async (ctx, args) => {
    // Auth disabled - allow access
    return await ctx.db.insert('movies', { ...args, views_count: 0 });
  },
});

export const update = mutation({
  args: { id: v.id('movies'), ...movieFields },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    await ctx.db.patch(id, fields);
  },
});

export const togglePublish = mutation({
  args: { id: v.id('movies'), is_published: v.boolean() },
  handler: async (ctx, args) => {
    // Auth disabled - allow access
    await ctx.db.patch(args.id, { is_published: args.is_published });
  },
});

export const remove = mutation({
  args: { id: v.id('movies') },
  handler: async (ctx, args) => {
    // Auth disabled - allow access
    await ctx.db.delete(args.id);
  },
});

export const incrementViews = mutation({
  args: { id: v.id('movies') },
  handler: async (ctx, args) => {
    const movie = await ctx.db.get(args.id);
    if (!movie) return;
    await ctx.db.patch(args.id, { views_count: movie.views_count + 1 });
  },
});
