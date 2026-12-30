import React, { createContext, useCallback, useContext, useState } from "react";
import { loginAdmin } from "../../service/AdminAuth";
import { authService } from "../../service/public-site-auth";

const AuthContext = createContext(null);


const ADMIN_ROLE= ['super_admin', 'admin', 'staff'];

const hasAdminrole = (role) => {
 return ADMIN_ROLE.includes(String(role ?? "").toLocaleLowerCase());

}

const AuthProvider = ({ children }) => {
  // ==============Admin Auth ===============

  const [adminUser, setAdminUser] = useState(() => {
    const saved = localStorage.getItem("admin_user");

    return saved ? JSON.parse(saved) : null;
  });



  const [adminToken, setAdminToken] = useState(() =>
    localStorage.getItem("admin_token"),
  );
  const isAdminAuthenticated = !!adminToken && hasAdminrole(adminUser?.role);

  const [user, setUser] = useState(() => {
    const saved =
      localStorage.getItem("public_user") || localStorage.getItem("user");

    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(
    () =>
      localStorage.getItem("public_token") ||
      localStorage.getItem("auth_token"),
  );
  const isAuthenticate = !!token;

  const login = async (credential) => {
    const data = await loginAdmin(credential);
    const role = String(data.user?.role ?? "").toLowerCase();

    if (!hasAdminrole(role)) {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
      setAdminToken(null);
      setAdminUser(null);

      throw new Error("This account does not have admin access.");
    }

    localStorage.setItem("admin_token", data.token);
    localStorage.setItem("admin_user", JSON.stringify(data.user));

    setAdminToken(data.token);
    setAdminUser(data.user);

    return data;
  };

  const loginPublic = async (credentials) => {
    const data = await authService.login(credentials);
    const role = String(data.user?.role ?? "").toLowerCase();

    localStorage.setItem("public_token", data.token);
    localStorage.setItem("public_user", JSON.stringify(data.user));
    localStorage.setItem("auth_token", data.token);
    localStorage.setItem("facebook_auth", data.token);

    if (hasAdminrole(role)) {
      localStorage.setItem("admin_token", data.token);
      localStorage.setItem("admin_user", JSON.stringify(data.user));
      setAdminToken(data.token);
      setAdminUser(data.user);
    } else {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
      setAdminToken(null);
      setAdminUser(null);
    }

    setToken(data.token);
    setUser(data.user);

    return data;
  };

  const logoutAdmin = useCallback(() => {
  localStorage.removeItem("admin_token");
  localStorage.removeItem("admin_user");
  localStorage.removeItem("velora_admin_notification");

  setAdminToken(null);
  setAdminUser(null);
});

  const logoutPublic = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Failed to revoke server session:", error);
    } finally {
      localStorage.removeItem("public_token");
      localStorage.removeItem("auth_token");
      localStorage.removeItem("public_user");
      localStorage.removeItem("user");
      localStorage.removeItem("oauth_token");
      localStorage.removeItem("facebook_auth");
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
      localStorage.removeItem("velora_admin_notification");
      setToken(null);
      setUser(null);
      setAdminToken(null);
      setAdminUser(null);
    }
  };

  const loginPublicWithToken = async (oauthtoekn) => {
    localStorage.setItem("public_token", oauthtoekn);
    localStorage.setItem("oauth_token", oauthtoekn);
     localStorage.setItem("facebook_auth", oauthtoekn);


    setToken(oauthtoekn);

    const userData = await authService.getCurrentuser(oauthtoekn);
    const resolvedUser = userData.user || userData;
    const role = String(resolvedUser?.role ?? "").toLowerCase();

    localStorage.setItem("public_user", JSON.stringify(resolvedUser));
    setUser(resolvedUser);

    if (hasAdminrole(role)) {
      localStorage.setItem("admin_token", oauthtoekn);
      localStorage.setItem("admin_user", JSON.stringify(resolvedUser));
      setAdminToken(oauthtoekn);
      setAdminUser(resolvedUser);
    } else {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
      setAdminToken(null);
      setAdminUser(null);
    }

    return resolvedUser;
  };

  //  const logoutPublic = async () => {
  //     try {
  //       if (token && authService.logout) {
  //         await authService.logout(token);
  //       }
  //     } finally {
  //       localStorage.removeItem('public_token');
  //       localStorage.removeItem('public_user');
  //       setToken(null);
  //       setUser(null);
  //     }
  //   };

  return (
    <AuthContext.Provider
      value={{
        // admin===
        adminUser,
        adminToken,
        isAdminAuthenticated,
        login,

        // ========public

        user,
        token,
        isAuthenticate,
        loginPublic,
        loginPublicWithToken,
        logoutPublic,
        logoutAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};

export default AuthProvider;
