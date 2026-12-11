import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";

import "./AuthContext.css";

const AuthContext = createContext(null);

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const getUserFromResponse = (data) => {
  return (
    data?.user ||
    data?.data?.user ||
    data?.organization ||
    data?.data?.organization ||
    null
  );
};

async function parseResponse(response) {
  const contentType = response.headers.get("content-type") || "";

  let data = {};

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    const message = await response.text();
    data = { message };
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || data.error || `Request failed (${response.status})`
    );
  }

  return data;
}

const createRequestOptions = (body, method = "POST") => {
  const isFormData = body instanceof FormData;

  return {
    method,
    credentials: "include",
    headers: isFormData
      ? { Accept: "application/json" }
      : {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
    body: body === undefined
      ? undefined
      : isFormData
        ? body
        : JSON.stringify(body)
  };
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  // Check login session
  const checkAuth = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/auth/me`, {
        method: "GET",
        credentials: "include",
        headers: {
          Accept: "application/json"
        }
      });

      if (response.status === 401) {
        setUser(null);
        return;
      }

      const data = await parseResponse(response);
      const loggedInUser = getUserFromResponse(data);

      setUser(loggedInUser);
      setAuthError("");
    } catch (error) {
      console.error("Authentication check failed:", error);
      setUser(null);
      setAuthError(error.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Signup
  const signup = async (formData) => {
    try {
      setAuthError("");

      const response = await fetch(
        `${API_URL}/api/auth/signup`,
        createRequestOptions(formData)
      );

      const data = await parseResponse(response);
      const newUser = getUserFromResponse(data);

      if (newUser) {
        setUser(newUser);
      }

      return data;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  // Login
  const login = async (credentials) => {
    try {
      setAuthError("");

      const response = await fetch(
        `${API_URL}/api/auth/login`,
        createRequestOptions(credentials)
      );

      const data = await parseResponse(response);
      const loggedInUser = getUserFromResponse(data);

      if (!loggedInUser) {
        throw new Error("Login response did not contain user details.");
      }

      setUser(loggedInUser);
      setAuthError("");

      return data;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  // Logout
  const logout = async () => {
    try {
      setAuthError("");

      const response = await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json"
        }
      });

      const data = await parseResponse(response);

      setUser(null);

      return data;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  // Update profile
  const updateProfile = async (profileData) => {
    try {
      setAuthError("");

      const response = await fetch(
        `${API_URL}/api/auth/profile`,
        createRequestOptions(profileData, "PUT")
      );

      const data = await parseResponse(response);
      const updatedUser = getUserFromResponse(data);

      if (!updatedUser) {
        throw new Error(
          "Profile update response did not contain updated user details."
        );
      }

      // Immediately update the global user state
      setUser((previousUser) => ({
        ...previousUser,
        ...updatedUser
      }));

      setAuthError("");

      return data;
    } catch (error) {
      setAuthError(error.message || "Unable to update profile.");
      throw error;
    }
  };

  const value = {
    user,
    loading,
    authError,
    isAuthenticated: Boolean(user),
    signup,
    login,
    logout,
    updateProfile,
    checkAuth,
    setUser
  };

  if (loading) {
    return (
      <div className="auth-context-loading">
        <div className="auth-context-spinner" />
        <p>Checking your account...</p>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}

export default AuthContext;