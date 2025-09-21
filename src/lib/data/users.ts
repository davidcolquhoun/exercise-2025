import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { PublicUser } from "@/lib/db/types";

export async function getUserById(userId: number): Promise<PublicUser | undefined> {
  const [user] = await db
    .select({
      id: users.id,
      username: users.username,
      createdAt: users.createdAt,
      // hashedPassword is NOT selected, do not want to expose this to the client.
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return user;
}

// The users posts are never used, so this whole function isn't needed
/*
export async function getUserWithPosts(userId: number) {
  const user = await getUserById(userId);
  if (!user) return null;

  // And this could be one query that gets the user and their posts
  const userPosts = await db
    .select()
    .from(posts)
    .where(eq(posts.authorId, userId));

  return {
    id: user.id,
    username: user.username,
    createdAt: user.createdAt,
    // Dont expose the hashed_password
    posts: userPosts,
  };
}
*/
