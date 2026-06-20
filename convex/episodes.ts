import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

export const getByMovie = query({
  args: { movie_id: v.id('movies') },
  handler: async (ctx, args) => {
    const eps = await ctx.db
      .query('episodes')
      .withIndex('by_movie', (q) => q.eq('movie_id', args.movie_id))
      .collect();
    return eps.sort((a, b) =>
      a.season_number !== b.season_number
        ? a.season_number - b.season_number
        : a.episode_number - b.episode_number
    );
  },
});

export const getById = query({
  args: { id: v.id('episodes') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getAllForAdmin = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    return await ctx.db.query('episodes').collect();
  },
});

export const update = mutation({
  args: {
    id: v.id('episodes'),
    season_number: v.optional(v.number()),
    episode_number: v.optional(v.number()),
    title: v.optional(v.string()),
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
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    const { id, ...fields } = args;
    const patch = Object.fromEntries(Object.entries(fields).filter(([, val]) => val !== undefined));
    await ctx.db.patch(id, patch);
  },
});

export const remove = mutation({
  args: { id: v.id('episodes') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    await ctx.db.delete(args.id);
  },
});

export const create = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    return await ctx.db.insert('episodes', args);
  },
});
