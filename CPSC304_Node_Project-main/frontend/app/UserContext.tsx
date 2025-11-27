import { createContext } from "react";

export interface LoggedUser {
  id: number;
  name: string;
  role: "user" | "tech";
}

export const UserContext = createContext<{
  user: LoggedUser | null;
  setUser: (u: LoggedUser | null) => void;
}>({
  user: null,
  setUser: () => {},
});
