"use client";

import { useMemo } from "react";
import { Post } from "@/lib/db/types";

interface LatestPostsProps {
  posts: Post[];
}

// This should update after a post is created

export function LatestPosts({ posts }: LatestPostsProps) {
  // Sort by date descending (newest first) - only when posts change
  const sortedPosts = useMemo(() =>
    [...posts].sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ), [posts]
  );

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-gray-900">Latest Posts</h3>
      {sortedPosts.slice(0, 5).map((post) => (
        <div key={post.id} className="p-3 bg-gray-50 rounded-md">
          <h4 className="font-medium text-gray-900">{post.title}</h4>
          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
            {post.content}
          </p>
          <div className="text-xs text-gray-500 mt-2">
            {post.likeCount} likes •{" "}
            {new Date(post.createdAt).toLocaleDateString()}
          </div>
        </div>
      ))}
    </div>
  );
}
