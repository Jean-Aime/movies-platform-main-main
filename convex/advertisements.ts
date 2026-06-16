import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

export const getActiveBanner = query({
  args: {},
  handler: async (ctx) => {
    const ads = await ctx.db
      .query('advertisements')
      .withIndex('by_active', (q) => q.eq('is_active', true))
      .collect();
    return ads.find((a) => a.type === 'banner') ?? null;
  },
});

export const getActivePreroll = query({
  args: {},
  handler: async (ctx) => {
    const ads = await ctx.db
      .query('advertisements')
      .withIndex('by_active', (q) => q.eq('is_active', true))
      .collect();
    return ads.find((a) => a.type === 'preroll') ?? null;
  },
});

export const adminList = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    return await ctx.db.query('advertisements').order('desc').collect();
  },
});

export const update = mutation({
  args: {
    id: v.id('advertisements'),
    title: v.optional(v.string()),
    type: v.optional(v.union(v.literal('preroll'), v.literal('banner'), v.literal('midroll'))),
    media_url: v.optional(v.string()),
    click_url: v.optional(v.string()),
    image_url: v.optional(v.string()),
    duration_seconds: v.optional(v.number()),
    is_active: v.optional(v.boolean()),
    skip_after_seconds: v.optional(v.number()),
    position: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    const { id, ...fields } = args;
    const patch = Object.fromEntries(Object.entries(fields).filter(([, val]) => val !== undefined));
    await ctx.db.patch(id, patch);
  },
});

export const toggleActive = mutation({
  args: { id: v.id('advertisements'), is_active: v.boolean() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    await ctx.db.patch(args.id, { is_active: args.is_active });
  },
});

export const remove = mutation({
  args: { id: v.id('advertisements') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    await ctx.db.delete(args.id);
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    type: v.union(v.literal('preroll'), v.literal('banner'), v.literal('midroll')),
    media_url: v.optional(v.string()),
    click_url: v.optional(v.string()),
    image_url: v.optional(v.string()),
    duration_seconds: v.number(),
    is_active: v.boolean(),
    skip_after_seconds: v.number(),
    position: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    return await ctx.db.insert('advertisements', { ...args, clicks_count: 0 });
  },
});
