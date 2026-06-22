import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const getByMovie = query({
  args: { movie_id: v.id('movies') },
  handler: async (ctx, args) => {
    // Auth disabled - return empty comments
    return [];
  },
});

export const create = mutation({
  args: {
    movie_id: v.id('movies'),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    // Auth disabled - do nothing
  },
});

export const update = mutation({
  args: {
    id: v.id('comments'),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    // Auth disabled - do nothing
  },
});

export const remove = mutation({
  args: { id: v.id('comments') },
  handler: async (ctx, args) => {
    // Auth disabled - do nothing
  },
});
