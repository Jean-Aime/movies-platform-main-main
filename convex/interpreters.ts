import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

// ── Public Queries ─────────────────────────────────────────────────────────

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query('interpreters').collect();
  },
});

export const getById = query({
  args: { id: v.id('interpreters') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getWithMovieCount = query({
  args: {},
  handler: async (ctx) => {
    const interpreters = await ctx.db.query('interpreters').collect();
    const movies = await ctx.db.query('movies').collect();
    
    return interpreters.map((interpreter) => {
      const movieCount = movies.filter((m) => 
        m.interpreter_ids?.includes(interpreter._id)
      ).length;
      
      // Use photo_url if image_url is not available (backwards compatibility)
      const imageUrl = interpreter.image_url || (interpreter as any).photo_url;
      
      return {
        ...interpreter,
        image_url: imageUrl,
        movie_count: movieCount,
      };
    });
  },
});

// ── Admin Queries ──────────────────────────────────────────────────────────

export const adminList = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    return await ctx.db.query('interpreters').order('desc').collect();
  },
});

// ── Mutations ──────────────────────────────────────────────────────────────

export const create = mutation({
  args: {
    name: v.string(),
    bio: v.optional(v.string()),
    image_url: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    
    return await ctx.db.insert('interpreters', {
      name: args.name,
      bio: args.bio,
      image_url: args.image_url,
      created_by: userId,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id('interpreters'),
    name: v.optional(v.string()),
    bio: v.optional(v.string()),
    image_url: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    
    const { id, ...fields } = args;
    const patch = Object.fromEntries(
      Object.entries(fields).filter(([, val]) => val !== undefined)
    );
    
    await ctx.db.patch(id, patch);
  },
});

export const remove = mutation({
  args: { id: v.id('interpreters') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    await ctx.db.delete(args.id);
  },
});
