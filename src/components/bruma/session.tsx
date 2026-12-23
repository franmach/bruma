import { createContext, useContext, useState, type ReactNode } from "react";
interface Session {
  favorites: string[];
  toggleFavorite: (id: string) => void;
}
const SessionContext = createContext<Session | null>(null);
export function SessionProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  return (
    <SessionContext.Provider
      value={{
        favorites,
        toggleFavorite: (id) =>
          setFavorites((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
          ),
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}
export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("La sesión no está disponible");
  return value;
}
