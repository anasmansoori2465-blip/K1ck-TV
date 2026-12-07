import React from "react";

export function Row({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="row">
      <div className="row-header">
        <h2 className="row-title">{title}</h2>
        {subtitle && <span className="row-sub">{subtitle}</span>}
      </div>
      <div className="row-track">{children}</div>
    </section>
  );
}
