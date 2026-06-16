import { convexAuth } from '@convex-dev/auth/server';
import { Password } from '@convex-dev/auth/providers/Password';
import { Id } from './_generated/dataModel';
import { MutationCtx } from './_generated/server';

const ADMIN_EMAIL = 'admin@streamvault.com';

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Password],
  callbacks: {
    async afterUserCreatedOrUpdated(
      ctx: MutationCtx,
      args: { userId: Id<'users'>; existingUserId?: Id<'users'> | null }
    ) {
      // Guard against null userId (can happen during sign-in retrieve flow)
      const userId = args.userId ?? args.existingUserId;
      if (!userId) return;

      const user = await ctx.db.get(userId);
      if (!user) return;

      const email: string = (user as any).email ?? '';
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
    },
  },
});
