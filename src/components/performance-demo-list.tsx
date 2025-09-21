"use client";

import { useState, useMemo, useDeferredValue } from "react";
import { PerformanceDemoItem } from "./performance-demo-item";

// Generate a large dataset
const generateItems = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    name: `Item ${i}`,
    description: `This is a description for item ${i}. It contains some text that makes each item unique.`,
    price: Math.floor(Math.random() * 1000) + 10,
    category: `Category ${i % 10}`,
    tags: [`tag${i % 5}`, `tag${(i + 1) % 5}`, `tag${(i + 2) % 5}`],
    inStock: Math.random() > 0.3,
    rating: Math.floor(Math.random() * 5) + 1,
  }));
};

const ITEMS = generateItems(5000); // 5000 items to cause performance issues

// Generate categories once when module loads - never changes
const CATEGORIES = ["all", ...Array.from(new Set(ITEMS.map(item => item.category)))];

export function PerformanceDemoList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [showInStockOnly, setShowInStockOnly] = useState(false);

  // Defer all filter values so filtering doesn't happen on every change
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const deferredSelectedCategory = useDeferredValue(selectedCategory);
  const deferredSortBy = useDeferredValue(sortBy);
  const deferredShowInStockOnly = useDeferredValue(showInStockOnly);

  // Show loading when any filter is being deferred
  const isFiltering = searchTerm !== deferredSearchTerm ||
                     selectedCategory !== deferredSelectedCategory ||
                     sortBy !== deferredSortBy ||
                     showInStockOnly !== deferredShowInStockOnly;

  // Use useMemo to prevent recalculations on every render
  const processedItems = useMemo(() => {
    // Filter items using all deferred values
    const filtered = ITEMS.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(deferredSearchTerm.toLowerCase()) ||
                           item.description.toLowerCase().includes(deferredSearchTerm.toLowerCase());
      const matchesCategory = deferredSelectedCategory === "all" || item.category === deferredSelectedCategory;
      const matchesStock = !deferredShowInStockOnly || item.inStock;

      return matchesSearch && matchesCategory && matchesStock;
    });

    // Sort filtered items using deferred sort value
    const sorted = [...filtered].sort((a, b) => {
      switch (deferredSortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "price":
          return a.price - b.price;
        case "rating":
          return b.rating - a.rating;
        default:
          return 0;
      }
    });

    return sorted;
  }, [deferredSearchTerm, deferredSelectedCategory, deferredSortBy, deferredShowInStockOnly]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-lg shadow space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search items..."
                className="w-full px-3 py-2 pr-8 text-black border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {/* Have added some loading spinners to this page, but they disappear so quickly they probably aren't needed */}
              {isFiltering && (
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                  <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 text-black border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sort by
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 text-black border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="name">Name</option>
              <option value="price">Price</option>
              <option value="rating">Rating</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={showInStockOnly}
                onChange={(e) => setShowInStockOnly(e.target.checked)}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">In stock only</span>
            </label>
          </div>
        </div>

        <div className="text-sm text-gray-600 flex items-center gap-2">
          {isFiltering ? (
            <>
              <div className="animate-spin h-3 w-3 border border-gray-400 border-t-transparent rounded-full"></div>
              <span>Filtering...</span>
            </>
          ) : (
            <span>Showing {processedItems.length} of {ITEMS.length} items</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {processedItems.map((item) => (
          <PerformanceDemoItem
            key={item.id}
            item={item}
            searchTerm={searchTerm} // This is okay now we have the deferred values above
          />
        ))}
      </div>
    </div>
  );
}
