import { signIn, signOut, useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import {
  HiHome,
  HiBookOpen,
  HiHeart,
  HiUserGroup,
  HiCollection,
  HiUser,
  HiCog,
  HiLogin,
  HiLogout,
} from "react-icons/hi";

export function SideNav() {
  const session = useSession();
  const user = session.data?.user;

  return (
    <nav className="sticky top-0 flex h-screen w-64 flex-col border-r border-dove-200 bg-white p-4">
      {/* Logo */}
      <Link href="/" className="mb-6 flex items-center gap-3 px-4">
        <span className="text-3xl">✝️</span>
        <span className="font-serif text-xl font-bold text-primary-700">
          Christian Social
        </span>
      </Link>

      {/* Navigation Links */}
      <ul className="flex flex-1 flex-col gap-1">
        <li>
          <Link href="/" className="nav-link">
            <HiHome className="h-6 w-6" />
            <span className="hidden md:inline">Home</span>
          </Link>
        </li>
        <li>
          <Link href="/bible" className="nav-link">
            <HiBookOpen className="h-6 w-6" />
            <span className="hidden md:inline">Bible</span>
          </Link>
        </li>
        <li>
          <Link href="/prayer-wall" className="nav-link">
            <HiHeart className="h-6 w-6" />
            <span className="hidden md:inline">Prayer Wall</span>
          </Link>
        </li>
        <li>
          <Link href="/testimonies" className="nav-link">
            <HiCollection className="h-6 w-6" />
            <span className="hidden md:inline">Testimonies</span>
          </Link>
        </li>
        <li>
          <Link href="/fellowship-rooms" className="nav-link">
            <HiUserGroup className="h-6 w-6" />
            <span className="hidden md:inline">Fellowship Rooms</span>
          </Link>
        </li>
        <li>
          <Link href="/groups" className="nav-link">
            <HiUserGroup className="h-6 w-6" />
            <span className="hidden md:inline">Groups</span>
          </Link>
        </li>

        {/* Divider */}
        <li className="my-2 border-t border-dove-200" />

        {user != null && (
          <>
            <li>
              <Link href={`/profiles/${user.id}`} className="nav-link">
                <HiUser className="h-6 w-6" />
                <span className="hidden md:inline">Profile</span>
              </Link>
            </li>
            <li>
              <Link href="/settings" className="nav-link">
                <HiCog className="h-6 w-6" />
                <span className="hidden md:inline">Settings</span>
              </Link>
            </li>
          </>
        )}
      </ul>

      {/* Auth Button */}
      <div className="mt-auto border-t border-dove-200 pt-4">
        {user == null ? (
          <button onClick={() => void signIn()} className="nav-link w-full">
            <HiLogin className="h-6 w-6 text-sage-600" />
            <span className="hidden text-lg text-sage-600 md:inline">
              Sign In
            </span>
          </button>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-3 px-4 py-2">
              <div className="h-10 w-10 overflow-hidden rounded-full bg-dove-200">
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name || "User"}
                    width={40}
                    height={40}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-dove-500">
                    <HiUser className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="hidden flex-1 md:block">
                <p className="text-sm font-medium text-dove-800">{user.name}</p>
                <p className="text-xs text-dove-500">{user.email}</p>
              </div>
            </div>
            <button
              onClick={() => void signOut()}
              className="nav-link w-full text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <HiLogout className="h-6 w-6" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
