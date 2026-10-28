export interface UserSession {
  isLoggedIn: boolean;
  name: string;
  role: "patient" | "doctor" | "admin";
  avatar?: string;
  phone: string;
}

export interface TestProfile extends UserSession {
  title: string;
  subtitle: string;
  destination: string;
}

const COOKIE_NAME = "auth_user";
const STORAGE_KEY = "panah_auth_user";
export const AUTH_EVENT = "panah-auth-changed";

export const TEST_PROFILES: Record<
  "patient" | "doctor" | "admin",
  TestProfile
> = {
  patient: {
    isLoggedIn: true,
    name: "حاج رضا حسینی",
    title: "حاج رضا حسینی (۷۲ ساله)",
    subtitle: "بیمار و سالمند گرامی",
    role: "patient",
    phone: "09121111111",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
    destination: "/patient/dashboard",
  },
  doctor: {
    isLoggedIn: true,
    name: "دکتر مریم سلیمانی",
    title: "دکتر مریم سلیمانی",
    subtitle: "متخصص طب سالمندی و هیئت علمی",
    role: "doctor",
    phone: "09122222222",
    avatar:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200",
    destination: "/doctor/dashboard",
  },
  admin: {
    isLoggedIn: true,
    name: "مهندس علیرضا رضایی",
    title: "مهندس علیرضا رضایی",
    subtitle: "مدیر ارشد پلتفرم پناه",
    role: "admin",
    phone: "09123333333",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200",
    destination: "/admin/dashboard",
  },
};

/**
 * Persists the user session to cookies and localStorage, and notifies active listeners.
 */
export function setSession(user: UserSession): void {
  if (typeof window === "undefined") return;

  const payload = JSON.stringify(user);

  // Set cookies (7 days expiry)
  try {
    document.cookie = `auth_user=${encodeURIComponent(payload)}; path=/; max-age=604800; SameSite=Lax`;
    document.cookie = `panah_session=${encodeURIComponent(payload)}; path=/; max-age=604800; SameSite=Lax`;
  } catch (err) {
    console.error("Failed to set cookie", err);
  }

  // Set localStorage
  try {
    localStorage.setItem(STORAGE_KEY, payload);
    localStorage.setItem("auth_user", payload);
    localStorage.setItem("user_session", payload);
    localStorage.setItem("panah_session", payload);
  } catch (err) {
    console.error("Failed to set localStorage", err);
  }

  // Dispatch auth event to notify Navbar and other components
  window.dispatchEvent(new Event(AUTH_EVENT));
  window.dispatchEvent(new Event("storage"));
}

/**
 * Retrieves the currently active user session from cookies or localStorage.
 */
export function getSession(): UserSession | null {
  if (typeof window === "undefined") return null;

  // 1. Try reading from cookie (auth_user or panah_session)
  try {
    const cookies = document.cookie.split("; ");
    const userCookie = cookies.find((row) => row.startsWith("auth_user="));
    const sessionCookie = cookies.find((row) => row.startsWith("panah_session="));
    const targetCookie = userCookie || sessionCookie;

    if (targetCookie) {
      const val = decodeURIComponent(targetCookie.split("=")[1]);
      if (val) {
        return JSON.parse(val) as UserSession;
      }
    }
  } catch (err) {
    // Continue to fallback
  }

  // 2. Fallback to localStorage
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem("auth_user") ||
      localStorage.getItem("user_session") ||
      localStorage.getItem("panah_session");
    if (raw) {
      return JSON.parse(raw) as UserSession;
    }
  } catch (err) {
    return null;
  }

  return null;
}

/**
 * Clears the user session from both cookies and localStorage and triggers update event.
 */
export function clearSession(): void {
  if (typeof window === "undefined") return;

  // Invalidate cookies by setting explicit expiry in the past
  try {
    document.cookie = "auth_user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax;";
    document.cookie = "panah_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax;";
  } catch (err) {
    console.error("Failed to expire cookie", err);
  }

  // Clear user session from localStorage
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("auth_user");
    localStorage.removeItem("user_session");
    localStorage.removeItem("panah_session");
  } catch (err) {
    console.error("Failed to remove from localStorage", err);
  }

  // Notify all listeners
  window.dispatchEvent(new Event(AUTH_EVENT));
  window.dispatchEvent(new Event("storage"));
}

/**
 * Unified logout handler: clears credentials and immediately redirects to homepage.
 */
export function logout(redirectUrl: string = "/"): void {
  clearSession();
  if (typeof window !== "undefined") {
    window.location.href = redirectUrl;
  }
}

/**
 * Helper to check if a valid logged-in session exists.
 */
export function isAuthenticated(): boolean {
  const session = getSession();
  return !!(session && session.isLoggedIn);
}
