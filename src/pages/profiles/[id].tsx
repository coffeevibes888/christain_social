import type {
  GetStaticPaths,
  GetStaticPropsContext,
  InferGetStaticPropsType,
  NextPage,
} from "next";
import Head from "next/head";
import { ssgHelper } from "~/server/api/ssgHelper";
import { api } from "~/utils/api";
import ErrorPage from "next/error";
import Link from "next/link";
import { HiArrowLeft } from "react-icons/hi";
import { ProfileImage } from "~/components/ProfileImage";
import { PostList } from "~/components/PostCard";
import { useSession } from "next-auth/react";

const ProfilePage: NextPage<InferGetStaticPropsType<typeof getStaticProps>> = ({
  id,
}) => {
  const { data: profile } = api.profile.getById.useQuery({ id });
  const posts = api.post.infiniteProfileFeed.useInfiniteQuery(
    { userId: id },
    { getNextPageParam: (lastPage) => lastPage.nextCursor }
  );
  const trpcUtils = api.useContext();
  const toggleFollow = api.profile.toggleFollow.useMutation({
    onSuccess: ({ addedFollow }) => {
      trpcUtils.profile.getById.setData({ id }, (oldData) => {
        if (oldData == null) return;

        const countModifier = addedFollow ? 1 : -1;
        return {
          ...oldData,
          isFollowing: addedFollow,
          followersCount: oldData.followersCount + countModifier,
        };
      });
    },
  });

  if (profile == null || profile.name == null) {
    return <ErrorPage statusCode={404} />;
  }

  return (
    <>
      <Head>
        <title>{`Christian Social - ${profile.name}`}</title>
      </Head>

      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-dove-200 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center gap-4 px-4 py-3">
          <Link
            href=".."
            className="rounded-full p-2 transition-colors hover:bg-dove-100"
          >
            <HiArrowLeft className="h-5 w-5 text-dove-700" />
          </Link>
          <div>
            <h1 className="font-serif text-xl font-bold text-dove-800">
              {profile.name}
            </h1>
            <p className="text-sm text-dove-500">
              {profile.postsCount} posts
            </p>
          </div>
        </div>
      </header>

      {/* Profile Info */}
      <div className="border-b border-dove-200 bg-white p-4">
        <div className="flex items-start gap-4">
          <ProfileImage src={profile.image} className="h-20 w-20" />
          <div className="flex-1">
            <h2 className="font-serif text-2xl font-bold text-dove-800">
              {profile.name}
            </h2>
            {profile.email && (
              <p className="text-dove-500">{profile.email}</p>
            )}

            {/* Stats */}
            <div className="mt-3 flex gap-6">
              <div className="text-center">
                <p className="text-lg font-bold text-dove-800">
                  {profile.postsCount}
                </p>
                <p className="text-sm text-dove-500">Posts</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-dove-800">
                  {profile.followersCount}
                </p>
                <p className="text-sm text-dove-500">Followers</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-dove-800">
                  {profile.followsCount}
                </p>
                <p className="text-sm text-dove-500">Following</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-dove-800">
                  {profile.prayersCount}
                </p>
                <p className="text-sm text-dove-500">Prayers</p>
              </div>
            </div>

            {/* Follow Button */}
            <FollowButton
              isFollowing={profile.isFollowing}
              isLoading={toggleFollow.isLoading}
              userId={id}
              onClick={() => toggleFollow.mutate({ userId: id })}
            />
          </div>
        </div>
      </div>

      {/* User's Posts */}
      <PostList
        posts={posts.data?.pages.flatMap((page) => page.posts) ?? []}
        isError={posts.isError}
        isLoading={posts.isLoading}
        hasMore={posts.hasNextPage}
        fetchNewPosts={posts.fetchNextPage}
      />
    </>
  );
};

function FollowButton({
  userId,
  isFollowing,
  isLoading,
  onClick,
}: {
  userId: string;
  isFollowing: boolean;
  isLoading: boolean;
  onClick: () => void;
}) {
  const session = useSession();

  if (session.status !== "authenticated" || session.data.user.id === userId) {
    return null;
  }

  return (
    <button
      disabled={isLoading}
      onClick={onClick}
      className={`mt-4 rounded-full px-6 py-2 font-medium transition-colors ${
        isFollowing
          ? "border border-dove-300 bg-white text-dove-700 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
          : "bg-primary-500 text-white hover:bg-primary-600"
      }`}
    >
      {isLoading ? "..." : isFollowing ? "Unfollow" : "Follow"}
    </button>
  );
}

export const getStaticPaths: GetStaticPaths = () => {
  return {
    paths: [],
    fallback: "blocking",
  };
};

export async function getStaticProps(
  context: GetStaticPropsContext<{ id: string }>
) {
  const id = context.params?.id;

  if (id == null) {
    return {
      redirect: {
        destination: "/",
      },
    };
  }

  const ssg = ssgHelper();
  await ssg.profile.getById.prefetch({ id });

  return {
    props: {
      trpcState: ssg.dehydrate(),
      id,
    },
  };
}

export default ProfilePage;
