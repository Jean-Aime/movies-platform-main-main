import { convexAuth } from '@convex-dev/auth/server';
import { Password } from '@convex-dev/auth/providers/Password';
import { DataModel } from './_generated/dataModel';
import { MutationCtx } from './_generated/server';

const ADMIN_EMAIL = 'admin@streamvault.com';

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Password],
  callbacks: {
    async afterUserCreatedOrUpdated(ctx: MutationCtx, args: { userId: string; existingUserId?: string }) {
      const userId = args.userId as DataModel['users']['_id'];
      const existing = await ctx.db
        .query('profiles')
        .withIndex('by_userId', (q) => q.eq('userId', userId))
        .unique();

      const user = await ctx.db.get(userId);
      const email = (user as any)?.email ?? '';
      const role = email === ADMIN_EMAIL ? 'admin' : 'user';

      if (!existing) {
        await ctx.db.insert('profiles', {
          userId,
          email,
          role,
          preferred_language: 'en',
        });
      } else if (existing.role !== role) {
        // promote/demote if email matches admin
        await ctx.db.patch(existing._id, { role });
      }
    },
  },
});
