import { getCookie, setCookie, deleteCookie } from "cookies-next";
import { useRouter } from "next/router";
import posthog from "posthog-js";
import { PostHogProvider } from "posthog-js/react";
import { createContext, useContext, useEffect, useState } from "react";

const UserContext = createContext();

if (process.env.NEXT_PUBLIC_POSTHOG) {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG);
}

// Mock user untuk guest (TIDAK PUNYA AKSES ADMIN)
const mockUser = {
  id: 'guest-123',
  name: 'Guest User',
  email: 'guest@example.com',
  isAdmin: false, // PENTING: Guest BUKAN admin
  role: 'guest',
  external_user: false,
  notifcations: [],
  language: 'en'
};

export const SessionProvider = ({ children }) => {
  const router = useRouter();
  const [user, setUser] = useState(mockUser); // Default ke guest
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = async () => {
    const token = getCookie("session");
    
    // HANYA fetch jika ada token
    if (token && token !== 'mock-session-token-12345') {
      try {
        const response = await fetch(`/api/v1/auth/profile`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        
        if (response.ok) {
          const res = await response.json();
          
          if (res.user) {
            // Set user dari API dengan isAdmin yang benar
            setUser({
              id: res.user.id,
              name: res.user.name,
              email: res.user.email,
              isAdmin: res.user.isAdmin === true || res.user.role === 'admin', // PERBAIKAN: Cek isAdmin DAN role
              role: res.user.role,
              external_user: res.user.external_user || false,
              notifcations: res.user.notifications || [],
              language: res.user.language || 'en',
            });
            console.log("User loaded from API:", res.user); // DEBUG
          } else {
            // Response tidak valid, kembali ke guest
            console.log("Invalid API response, using guest");
            deleteCookie("session");
            setUser(mockUser);
          }
        } else {
          // Token invalid atau expired, kembali ke guest
          console.log("Token invalid, using guest");
          deleteCookie("session");
          setUser(mockUser);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
        deleteCookie("session");
        setUser(mockUser);
      }
    } else {
      // Tidak ada token atau token mock, gunakan guest
      console.log("No valid token, using guest user");
      setUser(mockUser);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  // Fungsi logout untuk kembali ke guest
  const logout = () => {
    deleteCookie("session");
    setUser(mockUser);
    router.push("/");
  };

  return process.env.NEXT_PUBLIC_ENVIRONMENT === "production" &&
    process.env.NEXT_PUBLIC_TELEMETRY === "1" ? (
    <UserContext.Provider value={{ user, setUser, loading, fetchUserProfile, logout }}>
      <PostHogProvider client={posthog}>{children}</PostHogProvider>
    </UserContext.Provider>
  ) : (
    <UserContext.Provider value={{ user, setUser, loading, fetchUserProfile, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};