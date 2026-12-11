
import { useAuth as useAuthContext } from "../context/AuthContext";

export function useAuth() {
  const auth = useAuthContext();

  return {
    user: auth.user,
    loading: auth.loading,
    authError: auth.authError,
    isAuthenticated: auth.isAuthenticated,

    signup: auth.signup,
    login: auth.login,
    logout: auth.logout,
    updateProfile: auth.updateProfile,

    checkAuth: auth.checkAuth,
    setUser: auth.setUser
  };
}

export default useAuth;
