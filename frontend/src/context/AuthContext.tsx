import { createContext, useContext, useState, type ReactNode } from "react";

interface User {
  id: number;
  name: string | null;
  email: string;
}

interface AuthContextData {
  token: string | null;
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("cooplist-token")
  );

  const [user, setUser] = useState<User | null>(() => {
    try {
      return JSON.parse(
        localStorage.getItem("cooplist-user") || "null"
      );
    } catch {
      return null;
    }
  });

  function login(newToken: string, newUser: User) {
    localStorage.setItem("cooplist-token", newToken);
    localStorage.setItem("cooplist-user", JSON.stringify(newUser));

    setToken(newToken);
    setUser(newUser);
  }

  function logout() {
    localStorage.removeItem("cooplist-token");
    localStorage.removeItem("cooplist-user");

    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}