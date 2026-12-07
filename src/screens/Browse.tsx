import React, { useEffect, useMemo, useState } from "react";
import type { Category } from "../lib/types";
import { getCategories } from "../lib/kick";
import { filterCategories } from "../lib/content";
import { useSettings } from "../lib/settings";
import { CategoryCard } from "../ui/Card";

export function Browse({ navigate }: { navigate: (s: string, p?: any) => void }) {
  const { settings } = useSettings();
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let c = false;
    (async () => {
      const r = await getCategories();
      if (c) return;
      setCats(r.categories);
      setLoading(false);
    })();
    return () => {
      c = true;
    };
  }, []);

  const filtered = useMemo(() => filterCategories(cats, settings), [cats, settings]);

  if (loading) return <div className="screen-pad empty">Loading categories…</div>;

  return (
    <div className="screen-pad">
      <h1 className="page-title">Browse</h1>
      <div className="cat-grid">
        {filtered.map((c, i) => (
          <CategoryCard
            key={c.id}
            category={c}
            focusKey={`browse-${i}`}
            autoFocus={i === 0}
            onSelect={() => navigate("category", { slug: c.slug, name: c.name })}
          />
        ))}
      </div>
      <div className="screen-pad-bottom" />
    </div>
  );
}
