import { type NextPage } from "next";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { PostList } from "~/components/PostCard";
import { PostComposer } from "~/components/PostComposer";
import { api } from "~/utils/api";
import { HiBookOpen, HiHeart, HiUserGroup, HiCollection } from "react-icons/hi";

const TABS = ["All", "Testimonies", "Prayer Requests", "Devotionals"] as const;

const Home: NextPage = () => {
  const [selectedTab, setSelectedTab] = useState<(typeof TABS)[number]>("All");
  const session = useSession();

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-dove-200 bg-white/80 backdrop-blur-sm">
        <div className="px-4 py-3">
          <h1 className="font-serif text-xl font-bold text-dove-800">Home</h1>
        </div>

        {/* Tabs */}
        {session.status === "authenticated" && (
          <div className="flex border-t border-dove-100">
            {TABS.map((tab) => (
              <button
                key={tab}
                className={`flex-1 py-3 text-sm font-medium transition-colors hover:bg-dove-50 ${
                  tab === selectedTab
                    ? "border-b-2 border-primary-500 text-primary-600"
                    : "text-dove-500"
                }`}
                onClick={() => setSelectedTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Verse of the Day - Mobile Only */}
      <div className="border-b border-dove-200 bg-gradient-to-r from-primary-50 to-gold-50 p-4 lg:hidden">
        <div className="flex items-start gap-3">
          <span className="text-2xl">✝️</span>
          <div>
            <p className="text-sm font-medium text-primary-700">
              Verse of the Day
            </p>
            <p className="mt-1 italic text-primary-600">
              &ldquo;For I know the plans I have for you, declares the LORD,
              plans to prosper you and not to harm you, plans to give you hope
              and a future.&rdquo;
            </p>
            <p className="mt-1 text-xs font-medium text-gold-700">
              — Jeremiah 29:11
            </p>
          </div>
        </div>
      </div>

      {/* Quick Access Tiles - Mobile Only */}
      <div className="grid grid-cols-4 gap-2 border-b border-dove-200 p-4 lg:hidden">
        <a
          href="/bible"
          className="flex flex-col items-center gap-1 rounded-lg bg-primary-50 p-3 text-center transition-colors hover:bg-primary-100"
        >
          <HiBookOpen className="h-6 w-6 text-primary-600" />
          <span className="text-xs font-medium text-primary-700">Bible</span>
        </a>
        <a
          href="/prayer-wall"
          className="flex flex-col items-center gap-1 rounded-lg bg-primary-50 p-3 text-center transition-colors hover:bg-primary-100"
        >
          <HiHeart className="h-6 w-6 text-primary-600" />
          <span className="text-xs font-medium text-primary-700">Prayer</span>
        </a>
        <a
          href="/testimonies"
          className="flex flex-col items-center gap-1 rounded-lg bg-gold-50 p-3 text-center transition-colors hover:bg-gold-100"
        >
          <HiCollection className="h-6 w-6 text-gold-600" />
          <span className="text-xs font-medium text-gold-700">
            Testimonies
          </span>
        </a>
        <a
          href="/fellowship-rooms"
          className="flex flex-col items-center gap-1 rounded-lg bg-sage-50 p-3 text-center transition-colors hover:bg-sage-100"
        >
          <HiUserGroup className="h-6 w-6 text-sage-600" />
          <span className="text-xs font-medium text-sage-700">Rooms</span>
        </a>
      </div>

      {/* Post Composer */}
      <PostComposer />

      {/* Feed */}
      {selectedTab === "All" ? (
        <AllPosts />
      ) : selectedTab === "Testimonies" ? (
        <FilteredPosts type="testimony" />
      ) : selectedTab === "Prayer Requests" ? (
        <FilteredPosts type="prayer_request" />
      ) : (
        <FilteredPosts type="devotional" />
      )}
    </>
  );
};

function AllPosts() {
  const posts = api.post.infiniteFeed.useInfiniteQuery(
    {},
    { getNextPageParam: (lastPage) => lastPage.nextCursor }
  );

  return (
    <PostList
      posts={posts.data?.pages.flatMap((page) => page.posts) ?? []}
      isError={posts.isError}
      isLoading={posts.isLoading}
      hasMore={posts.hasNextPage}
      fetchNewPosts={posts.fetchNextPage}
    />
  );
}

function FilteredPosts({ type }: { type: string }) {
  const posts = api.post.infiniteFeed.useInfiniteQuery(
    { type },
    { getNextPageParam: (lastPage) => lastPage.nextCursor }
  );

  return (
    <PostList
      posts={posts.data?.pages.flatMap((page) => page.posts) ?? []}
      isError={posts.isError}
      isLoading={posts.isLoading}
      hasMore={posts.hasNextPage}
      fetchNewPosts={posts.fetchNextPage}
    />
  );
}

export default Home;
