"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Ctx = { hidden: boolean; setHidden: (hidden: boolean) => void };
const CategoryNavVisibilityContext = createContext<Ctx | null>(null);

// The category nav bar lives in the shared public layout (every page gets
// it), but a Server Component layout has no way to know which page is
// currently rendering below it — it can't skip <CategoryNav /> just for one
// route. A page that doesn't want it signals up through this context
// instead (<HideCategoryNav />), and CategoryNavSlot (wrapping the layout's
// own <CategoryNav />, inside the same provider) reads that back down.
export function CategoryNavVisibilityProvider({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);
  return (
    <CategoryNavVisibilityContext.Provider value={{ hidden, setHidden }}>
      {children}
    </CategoryNavVisibilityContext.Provider>
  );
}

export function CategoryNavSlot({ children }: { children: ReactNode }) {
  const ctx = useContext(CategoryNavVisibilityContext);
  if (ctx?.hidden) return null;
  return <>{children}</>;
}

// Rendered by a page that doesn't want the category nav bar (e.g. the
// columnist bio page) — a mount-only signal, no visible output of its own.
export function HideCategoryNav() {
  const ctx = useContext(CategoryNavVisibilityContext);
  useEffect(() => {
    ctx?.setHidden(true);
    return () => ctx?.setHidden(false);
  }, [ctx]);
  return null;
}
