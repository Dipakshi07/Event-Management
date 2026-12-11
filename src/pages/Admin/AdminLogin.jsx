
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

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

  if (!response.ok) {
    throw new Error(
      data?.message ||
      data?.error ||
      `Request failed (${response.status})`
    );
  }

  return data;
}

const createRequestOptions = (body, method = "POST") => {
  const isFormData = body instanceof FormData;

  return {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(isFormData
        ? {}
        : { "Content-Type": "application/json" })
    },
    ...(body !== undefined && {
      body: isFormData ? body : JSON.stringify(body)
    })
  };
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  // Check existing organization session
  const checkAuth = useCallback(async () => {
    setLoading(true);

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
        return null;
      }

      const data = await parseResponse(response);
      const currentUser = getUserFromResponse(data);

      setUser(currentUser);
      return currentUser;
    } catch (error) {
      console.error("Authentication check failed:", error);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Signup
  const signup = async (formData) => {
    setAuthError("");

    try {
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
    setAuthError("");

    try {
      const response = await fetch(
        `${API_URL}/api/auth/login`,
        createRequestOptions(credentials)
      );

      const data = await parseResponse(response);
      const loggedInUser = getUserFromResponse(data);

      if (!loggedInUser) {
        throw new Error(
          "Login successful, but user details were not returned."
        );
      }

      setUser(loggedInUser);

      return data;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  // Logout
  const logout = async () => {
    setAuthError("");

    try {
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

  // Update organization profile
  const updateProfile = async (formData) => {
    setAuthError("");

    try {
      const response = await fetch(
        `${API_URL}/api/auth/profile`,
        createRequestOptions(formData, "PUT")
      );

      const data = await parseResponse(response);
      const updatedUser = getUserFromResponse(data);

      if (updatedUser) {
        setUser(updatedUser);
      }

      return data;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const value = useMemo(() => ({
    user,
    loading,
    authError,
    isAuthenticated: Boolean(user),

    // Only useful if your organization auth response includes a role.
    isAdmin: ["admin", "superadmin"].includes(
      String(user?.role || user?.userType || "").toLowerCase()
    ),

    signup,
    login,
    logout,
    updateProfile,
    checkAuth,
    setUser
  }), [user, loading, authError, checkAuth]);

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
