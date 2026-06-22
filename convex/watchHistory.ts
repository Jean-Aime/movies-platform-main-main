import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const getProgress = query({
  args: { movie_id: v.id('movies') },
  handler: async (ctx, args) => {
    // Auth disabled - return 0
    return 0;
  },
});

export const getContinueWatching = query({
  args: {},
  handler: async (ctx) => {
    // Auth disabled - return empty
    return [];
  },
});

export const getWatchCount = query({
  args: {},
  handler: async (ctx) => {
    // Auth disabled - return 0
    return 0;
  },
});

export const saveProgress = mutation({
  args: {
    movie_id: v.id('movies'),
    episode_id: v.optional(v.id('episodes')),
    progress_seconds: v.number(),
    completed: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    // Auth disabled - do nothing
  },
});
