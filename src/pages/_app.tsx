import { type AppType } from "next/app";
import { type Session } from "next-auth";
import { SessionProvider } from "next-auth/react";

import { api } from "~/utils/api";

import "~/styles/globals.css";
import Head from "next/head";
import { SideNav } from "~/components/SideNav";

const MyApp: AppType<{ session: Session | null }> = ({
  Component,
  pageProps: { session, ...pageProps },
}) => {
  return (
    <SessionProvider session={session}>
      <Head>
        <title>Christian Social - Faith, Fellowship &amp; Spiritual Growth</title>
        <meta
          name="description"
          content="A faith-centered social platform for fellowship, prayer, and spiritual growth"
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <div className="min-h-screen bg-cream">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-start">
            <SideNav />
            <main className="min-h-screen flex-grow border-x border-dove-200 bg-white">
              <Component {...pageProps} />
            </main>
            <aside className="hidden w-80 flex-shrink-0 p-4 lg:block">
              <div className="sticky top-4 space-y-4">
                {/* Verse of the Day Widget */}
                <div className="verse-card">
                  <h3 className="mb-2 font-serif text-lg font-semibold text-primary-800">
                    Verse of the Day
                  </h3>
                  <p className="italic text-primary-700">
                    &ldquo;For I know the plans I have for you, declares the
                    LORD, plans to prosper you and not to harm you, plans to
                    give you hope and a future.&rdquo;
                  </p>
                  <p className="mt-2 text-sm font-medium text-gold-700">
                    — Jeremiah 29:11
                  </p>
                </div>

                {/* Quick Links */}
                <div className="card">
                  <h3 className="mb-3 font-serif text-lg font-semibold text-dove-800">
                    Quick Links
                  </h3>
                  <ul className="space-y-2">
                    <li>
                      <a
                        href="/bible"
                        className="flex items-center gap-2 text-primary-600 hover:text-primary-700"
                      >
                        <span>📖</span> Read the Bible
                      </a>
                    </li>
                    <li>
                      <a
                        href="/prayer-wall"
                        className="flex items-center gap-2 text-primary-600 hover:text-primary-700"
                      >
                        <span>🙏</span> Prayer Wall
                      </a>
                    </li>
                    <li>
                      <a
                        href="/fellowship-rooms"
                        className="flex items-center gap-2 text-primary-600 hover:text-primary-700"
                      >
                        <span>🎥</span> Fellowship Rooms
                      </a>
                    </li>
                    <li>
                      <a
                        href="/testimonies"
                        className="flex items-center gap-2 text-primary-600 hover:text-primary-700"
                      >
                        <span>✝️</span> Testimonies
                      </a>
                    </li>
                  </ul>
                </div>

                {/* Footer */}
                <div className="rounded-xl bg-dove-50 p-4 text-center text-sm text-dove-500">
                  <p>&copy; 2026 Christian Social</p>
                  <p className="mt-1 italic">
                    &ldquo;Where two or three gather in my name, there am I with
                    them.&rdquo; — Matthew 18:20
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </SessionProvider>
  );
};

export default api.withTRPC(MyApp);
