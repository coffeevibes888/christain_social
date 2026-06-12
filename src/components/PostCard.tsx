import { useSession } from "next-auth/react";
import Link from "next/link";
import { ProfileImage } from "./ProfileImage";
import { HiHeart, HiChatAlt, HiShare, HiBookmark } from "react-icons/hi";
import { LoadingSpinner } from "./LoadingSpinner";
import type { RouterOutputs } from "~/utils/api";
import { api } from "~/utils/api";
import InfiniteScroll from "react-infinite-scroll-component";

type Post = RouterOutputs["post"]["infiniteFeed"]["posts"][number];

type PostCardProps = Post;

export function PostCard({
  id,
  content,
  type,
  verseReference,
  createdAt,
  author,
  prayerCount,
  commentCount,
  prayedByMe,
}: PostCardProps) {
  return (
    <article className="border-b border-dove-200 p-4 transition-colors hover:bg-dove-50">
      <div className="flex gap-4">
        <Link href={`/profiles/${author.id}`}>
          <ProfileImage src={author.image} />
        </Link>
        <div className="flex-1">
          {/* Header */}
          <div className="flex items-center gap-2">
            <Link
              href={`/profiles/${author.id}`}
              className="font-semibold text-dove-800 hover:underline"
            >
              {author.name}
            </Link>
            {type !== "general" && (
              <span className={`badge badge-${type}`}>
                {type === "testimony" && "✝️ Testimony"}
                {type === "prayer_request" && "🙏 Prayer Request"}
                {type === "devotional" && "📖 Devotional"}
                {type === "verse_share" && "✨ Verse"}
              </span>
            )}
            <span className="text-sm text-dove-500">·</span>
            <time className="text-sm text-dove-500">
              {formatDate(createdAt)}
            </time>
          </div>

          {/* Verse Reference */}
          {verseReference && (
            <div className="mt-2 rounded-lg border border-primary-200 bg-primary-50 px-3 py-2">
              <span className="text-sm font-medium text-primary-700">
                ✝️ {verseReference}
              </span>
            </div>
          )}

          {/* Content */}
          <p className="mt-2 whitespace-pre-wrap text-dove-800">{content}</p>

          {/* Actions */}
          <div className="mt-3 flex items-center gap-6">
            <PrayerButton
              postId={id}
              prayerCount={prayerCount}
              prayedByMe={prayedByMe}
            />
            <button className="flex items-center gap-2 text-dove-500 hover:text-primary-500">
              <HiChatAlt className="h-5 w-5" />
              <span className="text-sm">{commentCount}</span>
            </button>
            <button className="flex items-center gap-2 text-dove-500 hover:text-primary-500">
              <HiShare className="h-5 w-5" />
            </button>
            <button className="flex items-center gap-2 text-dove-500 hover:text-gold-500">
              <HiBookmark className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function PrayerButton({
  postId,
  prayerCount,
  prayedByMe,
}: {
  postId: string;
  prayerCount: number;
  prayedByMe: boolean;
}) {
  const session = useSession();
  const trpcUtils = api.useContext();

  const togglePrayer = api.post.togglePrayer.useMutation({
    onSuccess: ({ addedPrayer }) => {
      trpcUtils.post.infiniteFeed.setInfiniteData({}, (oldData) => {
        if (oldData == null) return;

        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            posts: page.posts.map((post) =>
              post.id === postId
                ? {
                    ...post,
                    prayerCount: post.prayerCount + (addedPrayer ? 1 : -1),
                    prayedByMe: addedPrayer,
                  }
                : post
            ),
          })),
        };
      });
    },
  });

  if (session.status !== "authenticated") {
    return (
      <div className="flex items-center gap-2 text-dove-500">
        <HiHeart className="h-5 w-5" />
        <span className="text-sm">{prayerCount}</span>
      </div>
    );
  }

  return (
    <button
      onClick={() => togglePrayer.mutate({ postId })}
      disabled={togglePrayer.isLoading}
      className={`flex items-center gap-2 transition-colors ${
        prayedByMe
          ? "text-primary-500"
          : "text-dove-500 hover:text-primary-500"
      }`}
    >
      <HiHeart
        className={`h-5 w-5 ${prayedByMe ? "fill-primary-500" : ""}`}
      />
      <span className="text-sm">
        {prayerCount > 0 && `${prayerCount} `}
        {prayerCount === 1 ? "Prayed" : prayerCount > 0 ? "Prayed" : "Pray"}
      </span>
    </button>
  );
}

function formatDate(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  if (days < 7) return `${days}d`;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "short",
  }).format(date);
}

type PostListProps = {
  posts: Post[];
  isLoading: boolean;
  isError: boolean;
  hasMore: boolean | undefined;
  fetchNewPosts: () => Promise<unknown>;
};

export function PostList({
  posts,
  isLoading,
  isError,
  hasMore,
  fetchNewPosts,
}: PostListProps) {
  if (isLoading) return <LoadingSpinner />;
  if (isError) return <h1>Error loading posts...</h1>;

  if (posts == null || posts.length === 0) {
    return (
      <div className="py-12 text-center">
        <span className="text-4xl">🕊️</span>
        <h2 className="mt-4 text-xl text-dove-500">No posts yet</h2>
        <p className="mt-2 text-dove-400">
          Be the first to share what&apos;s on your heart!
        </p>
      </div>
    );
  }

  return (
    <InfiniteScroll
      dataLength={posts.length}
      next={fetchNewPosts}
      hasMore={hasMore || false}
      loader={<LoadingSpinner />}
    >
      {posts.map((post) => (
        <PostCard key={post.id} {...post} />
      ))}
    </InfiniteScroll>
  );
}
