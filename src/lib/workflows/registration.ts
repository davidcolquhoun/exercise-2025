import { Effect } from "effect";
import { db } from "@/lib/db";
import { users, posts } from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth/utils";

/*
 * This could be done a lot simpler and safer with a db.transaction instead of Effect
 * Especially if notifications are added to a notification queue table in the db.
 * Note that the code below doesnt rollback the database changes, so if
 * the notification fails then the user is still created.
 */

interface NotificationResult {
  sent: boolean;
  messageId: string;
}

// Define error types
class PasswordHashError {
  constructor(
    readonly error: unknown,
    readonly message: string = "Failed to hash password"
  ) {}

  toString() {
    return `PasswordHashError: ${this.message}`;
  }
}

class UserCreationError {
  constructor(
    readonly error: unknown,
    readonly username: string,
    readonly message: string = "Failed to create user account"
  ) {}

  toString() {
    return `UserCreationError: ${this.message} for username "${this.username}"`;
  }
}

class PostCreationError {
  constructor(
    readonly error: unknown,
    readonly userId: number,
    readonly message: string = "Failed to create welcome post"
  ) {}

  toString() {
    return `PostCreationError: ${this.message} for user ${this.userId}`;
  }
}

class NotificationError {
  constructor(
    readonly error: unknown,
    readonly userId: number,
    readonly message: string = "Failed to send welcome notification"
  ) {}

  toString() {
    return `NotificationError: ${this.message} for user ${this.userId}`;
  }
}

// Convert async functions to Effects
const hashPasswordEffect = (password: string) =>
  Effect.tryPromise({
    try: () => hashPassword(password),
    catch: (error) => new PasswordHashError(error)
  });

const createUserEffect = (username: string, hashedPassword: string) =>
  Effect.tryPromise({
    try: () => db.insert(users).values({
      username,
      hashedPassword,
      createdAt: new Date(),
    }).returning(),
    catch: (error) => new UserCreationError(error, username)
  });

const createWelcomePostEffect = (username: string, userId: number) =>
  Effect.tryPromise({
    try: () => db.insert(posts).values({
      title: `Welcome ${username}!`,
      content: `Welcome to our platform, ${username}! We're excited to have you here.`,
      authorId: userId,
      likeCount: 0,
      createdAt: new Date(),
    }).returning(),
    catch: (error) => new PostCreationError(error, userId)
  });

const sendWelcomeNotificationEffect = (userId: number) =>
  Effect.tryPromise({
    try: () => new Promise<NotificationResult>((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() > 0.1) {
          resolve({
            sent: true,
            messageId: `msg_${userId}_${Date.now()}`,
          });
        } else {
          reject(new Error("Notification service unavailable"));
        }
      }, 500);
    }),
    catch: (error) => new NotificationError(error, userId)
  });

// Main registration Effect
const registerUserEffect = (username: string, password: string) =>
  Effect.gen(function* () {
    // Hash password
    const hashedPassword = yield* hashPasswordEffect(password);

    // Create user
    const [newUser] = yield* createUserEffect(username, hashedPassword);

    // Create welcome post
    const welcomePost = yield* createWelcomePostEffect(username, newUser.id);

    // Send notification
    const notification = yield* sendWelcomeNotificationEffect(newUser.id);

    return {
      success: true,
      user: newUser,
      welcomePost: welcomePost[0],
      notification,
    };
  });

// Convert Effect to Promise for compatibility
export async function registerUser(username: string, password: string) {
  return Effect.runPromise(registerUserEffect(username, password));
}
