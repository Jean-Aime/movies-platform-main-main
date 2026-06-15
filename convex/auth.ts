import { convexAuth } from '@convex-dev/auth/server';
import { Password } from '@convex-dev/auth/providers/Password';
import { DataModel } from './_generated/dataModel';
import { MutationCtx } from './_generated/server';

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Password],
  callbacks: {
    async afterUserCreatedOrUpdated(ctx: MutationCtx, args: { userId: string; existingUserId?: string }) {
      const userId = args.userId as DataModel['users']['_id'];
      const existing = await ctx.db
        .query('profiles')
        .withIndex('by_userId', (q) => q.eq('userId', userId))
        .unique();
      if (!existing) {
        // get the user email
        const user = await ctx.db.get(userId);
        await ctx.db.insert('profiles', {
          userId,
          email: (user as any)?.email ?? '',
          role: 'user',
          preferred_language: 'en',
        });
      }
    },
  },
});
