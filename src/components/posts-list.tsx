"use client";

import { useState, useMemo } from "react";
import { List, type RowComponentProps } from "react-window";
import { LikeButton } from "./like-button";
import { Post, PublicUser } from "@/lib/db/types";

/*
 * Might make more sense to do this search on the server, you'ld have more options with SQL.
 */

interface PostsListProps {
  posts: (Post & {
    author: PublicUser;
  })[];
}

type RowProps = {
  posts: (Post & { author: PublicUser })[];
};

// Using react-window to only render the visible rows
function RowComponent({ index, posts, style }: RowComponentProps<RowProps>) {
  const post = posts[index];

  return (
    <div style={style} className="px-2">
      <div className="bg-white shadow rounded-lg p-4 h-full">
        <div className="flex justify-between items-start h-full">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {post.title}
            </h3>
            <p className="text-gray-600 mt-1 text-sm line-clamp-2">
              {post.content}
            </p>
            <div className="mt-2 flex items-center text-xs text-gray-500">
              <span>By {post.author?.username || "Unknown"}</span>
              <span className="mx-2">•</span>
              <span>{new Date(post.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="flex items-center text-sm text-gray-500 ml-2">
            <LikeButton
              postId={post.id}
              initialLikeCount={post.likeCount}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function rowHeight() {
  return 120;
}

export function PostsList({ posts }: PostsListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "likes">("date");

  const processedPosts = useMemo(() => {
    let filtered = posts;

    // Filter by search term
    if (searchTerm) {

      // You wouldn't put a complex calculation here, its run for each post, so that x10000 times.
      // You'ld pre-calculate this something like this and store it in the database.
      //const complexCalculation = Array.from({ length: 1000 }, (_, i) => {
      //  return Math.sqrt(i * Math.PI) + Math.sin(i) + Math.cos(i);
      //}).reduce((sum, val) => sum + val, 0);

      const searchValue = searchTerm.toLowerCase();
      filtered = posts.filter(post =>
        post.title.toLowerCase().includes(searchValue) ||
        post.content.toLowerCase().includes(searchValue) ||
        post.author?.username.toLowerCase().includes(searchValue)
      );
    }

    // Sort the filtered results
    const sorted = [...filtered];
    if (sortBy === "likes") {
      sorted.sort((a, b) => b.likeCount - a.likeCount);
    } else {
      sorted.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return sorted;
  }, [posts, searchTerm, sortBy]);

  function handleSearchTermChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSearchTerm(e.target.value);
  }

  function handleSortByChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setSortBy(e.target.value as "date" | "likes");
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Search posts..."
          value={searchTerm}
          onChange={handleSearchTermChange}
          className="flex-1 px-3 py-2 text-black border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={sortBy}
          onChange={handleSortByChange}
          className="px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="date">Sort by Date</option>
          <option value="likes">Sort by Likes</option>
        </select>
      </div>

      <div className="h-96">
        <List<RowProps>
          rowComponent={RowComponent}
          rowCount={processedPosts.length}
          rowHeight={rowHeight}
          rowProps={{ posts: processedPosts }}
        />
      </div>
    </div>
  );
}
