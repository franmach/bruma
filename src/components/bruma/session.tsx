import { createContext, useContext, useState, type ReactNode } from "react";
import { experiences, type Experience } from "@/lib/catalog";
interface Session {
  items: Experience[];
  favorites: string[];
  toggleFavorite: (id: string) => void;
  publish: (item: Experience) => void;
}
const SessionContext = createContext<Session | null>(null);
export function SessionProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState(experiences);
  const [favorites, setFavorites] = useState<string[]>([]);
  return (
    <SessionContext.Provider
      value={{
        items,
        favorites,
        toggleFavorite: (id) =>
          setFavorites((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
          ),
        publish: (item) => setItems((prev) => [...prev, item]),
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
