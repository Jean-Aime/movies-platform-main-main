import { convexAuth } from '@convex-dev/auth/server';
import { Password } from '@convex-dev/auth/providers/Password';
import { Id } from './_generated/dataModel';
import { MutationCtx } from './_generated/server';

const ADMIN_EMAIL = 'admin@streamvault.com';

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Password],
  callbacks: {
    async createOrUpdateUser(
      ctx: MutationCtx,
      args: {
        existingUserId: Id<'users'> | null;
        profile: { email?: string; name?: string };
      }
    ) {
      const { existingUserId, profile } = args;
      const email: string = profile.email ?? '';

      if (existingUserId) {
        // User already exists — ensure profile is up to date
        await ensureProfile(ctx, existingUserId, email);
        return existingUserId;
      }

      // Create new user
      const userId = await ctx.db.insert('users', {
        email,
        ...(profile.name ? { name: profile.name } : {}),
      });

      await ensureProfile(ctx, userId, email);
      return userId;
    },
  },
});

async function ensureProfile(
  ctx: MutationCtx,
  userId: Id<'users'>,
  email: string
) {
  const role: 'admin' | 'user' = email === ADMIN_EMAIL ? 'admin' : 'user';

  const existing = await ctx.db
    .query('profiles')
    .withIndex('by_userId', (q) => q.eq('userId', userId))
    .unique();

  if (!existing) {
    await ctx.db.insert('profiles', {
      userId,
      email,
      role,
      preferred_language: 'en',
    });
  } else if (existing.role !== role) {
    await ctx.db.patch(existing._id, { role });
  }
}
