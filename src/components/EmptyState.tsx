import Link from "next/link";
import React from "react";
import { SvgIcon, type IconName } from "./Icons";

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description: string;
  hint?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
}

export function EmptyState({
  icon = "all",
  title,
  description,
  hint,
  actionLabel,
  onAction,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="empty" role="status">
      <div className="empty-ic">
        <SvgIcon name={icon} size={22} />
      </div>
      <div className="empty-t">{title}</div>
      <p className="empty-d">{description}</p>
      {hint ? <p className="empty-hint">{hint}</p> : null}
      {actionLabel && actionHref ? (
        <Link className="btn pri" href={actionHref}>
          {actionLabel}
        </Link>
      ) : null}
      {actionLabel && onAction ? (
        <button type="button" className="btn pri" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
