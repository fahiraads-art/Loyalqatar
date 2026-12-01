import React from "react";
import { SvgIcon } from "./Icons";

interface ErrorCardProps {
  title: string;
  message: string;
  retryLabel: string;
  onRetry: () => void;
}

export function ErrorCard({ title, message, retryLabel, onRetry }: ErrorCardProps) {
  return (
    <div className="err-card" role="alert">
      <div className="empty-ic">
        <SvgIcon name="alert" size={22} />
      </div>
      <div className="empty-t">{title}</div>
      <p className="empty-d">{message}</p>
      <button type="button" className="btn pri" onClick={onRetry}>
        {retryLabel}
      </button>
    </div>
  );
}
