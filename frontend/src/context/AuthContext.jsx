import React, { createContext, useContext, useState, useEffect } from "react";
import { apiFetch } from "../utils/api";

const AuthContext = createContext();

const USER_CACHE_KEY = "spindro_user_cache";
const TOKEN_KEY = "spindro_token";
const QUOTA_STORAGE_PREFIX = "spindro_quota_";
export const FREE_TIER_LIMIT_BYTES = 20 * 1024 * 1024; // 20 MB

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const cached = localStorage.getItem(USER_CACHE_KEY);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);
  const [storageUsedBytes, setStorageUsedBytes] = useState(0);

  // User ke email/id ke hisaab se usage load karo
  const syncUserQuota = (userData) => {
    if (!userData) {
      setStorageUsedBytes(0);
      return;
    }
    const key = `${QUOTA_STORAGE_PREFIX}${userData._id || userData.id || userData.email}`;
    const localUsed = Number(localStorage.getItem(key) || 0);
    const serverUsed = Number(userData.storageUsedBytes || 0);
    const effectiveUsed = Math.max(localUsed, serverUsed);
    localStorage.setItem(key, String(effectiveUsed));
    setStorageUsedBytes(effectiveUsed);
  };

  const persistSession = (res) => {
    if (res?.token) {
      localStorage.setItem(TOKEN_KEY, res.token);
    }
    if (res?.user) {
      setUser(res.user);
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(res.user));
      syncUserQuota(res.user);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      try {
        const res = await apiFetch("/api/auth/me");
        if (!isMounted) return;

        if (res?.user) {
          setUser(res.user);
          localStorage.setItem(USER_CACHE_KEY, JSON.stringify(res.user));
          syncUserQuota(res.user);
        }
      } catch (err) {
        if (!isMounted) return;
        // Sirf genuine 401/403 par session clear karo; refresh/network blip par cache preserve rakho
        const msg = (err.message || "").toLowerCase();
        if (msg.includes("401") || msg.includes("unauthorized") || msg.includes("token")) {
          setUser(null);
          localStorage.removeItem(USER_CACHE_KEY);
          localStorage.removeItem(TOKEN_KEY);
        } else if (user) {
          syncUserQuota(user);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    verifySession();
    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email, password) => {
    const res = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    persistSession(res);
    return res;
  };

  const register = async (name, email, password) => {
    const res = await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
    persistSession(res);
    return res;
  };

  const googleLogin = async (credential) => {
    const res = await apiFetch("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    });
    persistSession(res);
    return res;
  };

  const logout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Backend logout fail ho tab bhi client state clean karo
    }
    setUser(null);
    setStorageUsedBytes(0);
    localStorage.removeItem(USER_CACHE_KEY);
    localStorage.removeItem(TOKEN_KEY);
  };

  const canUploadBytes = (incomingBytes) => {
    return storageUsedBytes + incomingBytes <= FREE_TIER_LIMIT_BYTES;
  };

  const recordUploadBytes = (uploadedBytes) => {
    if (!user) return;
    const key = `${QUOTA_STORAGE_PREFIX}${user._id || user.id || user.email}`;
    const updated = Math.min(FREE_TIER_LIMIT_BYTES, storageUsedBytes + uploadedBytes);
    localStorage.setItem(key, String(updated));
    setStorageUsedBytes(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        googleLogin,
        logout,
        storageUsedBytes,
        storageLimitBytes: FREE_TIER_LIMIT_BYTES,
        canUploadBytes,
        recordUploadBytes,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);