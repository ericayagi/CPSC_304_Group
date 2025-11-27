import { createContext, useState } from "react";
import type { ReactNode } from "react";

export interface User {
  role: "user" | "tech";
  id: number;
  name: string;
  phone?: string;
  isNew?: boolean;
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
}

export const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
});

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}
