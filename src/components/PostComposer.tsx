import { useSession } from "next-auth/react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { api } from "~/utils/api";
import { ProfileImage } from "./ProfileImage";
import { HiBookOpen, HiPhotograph } from "react-icons/hi";

const POST_TYPES = [
  { value: "general", label: "General", icon: "💬" },
  { value: "testimony", label: "Testimony", icon: "✝️" },
  { value: "prayer_request", label: "Prayer Request", icon: "🙏" },
  { value: "devotional", label: "Devotional", icon: "📖" },
  { value: "verse_share", label: "Share a Verse", icon: "✨" },
] as const;

type PostType = typeof POST_TYPES[number]["value"];

function updateTextAreaSize(textArea?: HTMLTextAreaElement) {
  if (textArea == null) return;
  textArea.style.height = "0";
  textArea.style.height = `${textArea.scrollHeight}px`;
}

export function PostComposer() {
  const session = useSession();
  if (session.status !== "authenticated") return null;

  return <Form />;
}

function Form() {
  const session = useSession();
  const [inputValue, setInputValue] = useState("");
  const [postType, setPostType] = useState<PostType>("general");
  const [verseRef, setVerseRef] = useState("");
  const [showVerseInput, setShowVerseInput] = useState(false);
  const textAreaRef = useRef<HTMLTextAreaElement>();
  const inputRef = useCallback((textArea: HTMLTextAreaElement) => {
    updateTextAreaSize(textArea);
    textAreaRef.current = textArea;
  }, []);
  const trpcUtils = api.useContext();

  useLayoutEffect(() => {
    updateTextAreaSize(textAreaRef.current);
  }, [inputValue]);

  const createPost = api.post.create.useMutation({
    onSuccess: (newPost) => {
      setInputValue("");
      setPostType("general");
      setVerseRef("");
      setShowVerseInput(false);

      if (session.status !== "authenticated") return;

      trpcUtils.post.infiniteFeed.setInfiniteData({}, (oldData) => {
        if (oldData == null || oldData.pages[0] == null) return;

        const newCachePost = {
          ...newPost,
          prayerCount: 0,
          commentCount: 0,
          prayedByMe: false,
          author: {
            id: session.data.user.id,
            name: session.data.user.name || null,
            image: session.data.user.image || null,
          },
        };

        return {
          ...oldData,
          pages: [
            {
              ...oldData.pages[0],
              posts: [newCachePost, ...oldData.pages[0].posts],
            },
            ...oldData.pages.slice(1),
          ],
        };
      });
    },
  });

  if (session.status !== "authenticated") return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (inputValue.trim() === "") return;

    createPost.mutate({
      content: inputValue,
      type: postType,
      verseReference: verseRef || undefined,
    });
  }

  return (
    <div className="border-b border-dove-200 bg-white p-4">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-4">
          <ProfileImage src={session.data.user.image} />
          <div className="flex-1">
            <textarea
              ref={inputRef}
              style={{ height: 0 }}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="textarea-auto min-h-[80px] w-full text-lg text-dove-800 placeholder-dove-400"
              placeholder="Share what's on your heart..."
            />

            {/* Verse Reference Input */}
            {showVerseInput && (
              <div className="mt-2 rounded-lg border border-primary-200 bg-primary-50 p-3">
                <label className="mb-1 block text-sm font-medium text-primary-700">
                  Bible Verse Reference
                </label>
                <input
                  type="text"
                  value={verseRef}
                  onChange={(e) => setVerseRef(e.target.value)}
                  placeholder="e.g., John 3:16, Psalm 23:1-6"
                  className="input-field bg-white text-sm"
                />
              </div>
            )}

            {/* Actions Bar */}
            <div className="mt-3 flex items-center justify-between border-t border-dove-100 pt-3">
              <div className="flex items-center gap-2">
                {/* Post Type Selector */}
                <select
                  value={postType}
                  onChange={(e) => setPostType(e.target.value as PostType)}
                  className="rounded-lg border border-dove-200 bg-dove-50 px-3 py-1.5 text-sm text-dove-700 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                >
                  {POST_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>

                {/* Toggle Verse Input */}
                <button
                  type="button"
                  onClick={() => setShowVerseInput(!showVerseInput)}
                  className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                    showVerseInput
                      ? "bg-primary-100 text-primary-700"
                      : "text-dove-500 hover:bg-dove-100"
                  }`}
                >
                  <HiBookOpen className="h-4 w-4" />
                  <span className="hidden sm:inline">Verse</span>
                </button>

                {/* Image Upload (placeholder) */}
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-dove-500 hover:bg-dove-100"
                >
                  <HiPhotograph className="h-4 w-4" />
                  <span className="hidden sm:inline">Photo</span>
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={createPost.isLoading || inputValue.trim() === ""}
                className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {createPost.isLoading ? "Posting..." : "Share Post"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
