"use client";

import { ReactNode, useEffect, useState } from "react";

export function ClientOnly({ children }: { children: ReactNode }) {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setHasMounted(true);
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  if (!hasMounted) {
    return <div className="min-h-screen bg-gray-100" />;
  }

  return <>{children}</>;
}
