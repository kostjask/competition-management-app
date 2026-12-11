import { createContext, useContext, useEffect } from "react";

export const OrganizerEventNameContext = createContext<((name: string) => void) | null>(null);

export function useOrganizerEventName(name: string | undefined) {
  const setEventName = useContext(OrganizerEventNameContext);
  useEffect(() => {
    if (name) setEventName?.(name);
  }, [name, setEventName]);
}
