import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Message } from "../types";

interface Props {
  message: Message;
  onClose: () => void;
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MessageModal({ message, onClose }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  /* Focus the close button when the modal opens */
  useEffect(() => {
    closeBtnRef.current?.focus();
  }, []);

  /* Close on Escape */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  /* Lock body scroll */
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  /* Trap focus inside the modal */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable || focusable.length === 0) return;
    const first = focusable[0]!;
    const last  = focusable[focusable.length - 1]!;
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
    }
  };

  return createPortal(
    <div
      className="modal-backdrop"
      onClick={onClose}
      aria-hidden="true"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="msg-modal-subject"
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* ── Header ── */}
        <div className="modal__header">
          <div className="modal__header-left">
            <div className="modal__avatar" aria-hidden="true">
              {message.from.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="modal__from">{message.from}</p>
              <time className="modal__time" dateTime={message.receivedAt}>
                {formatDateTime(message.receivedAt)}
              </time>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="modal__close"
            onClick={onClose}
            aria-label="Close message"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* ── Subject ── */}
        <div className="modal__subject-row">
          <h2 id="msg-modal-subject" className="modal__subject">
            {message.subject}
          </h2>
          {!message.read && (
            <span className="badge badge--urgent" aria-label="Unread">Unread</span>
          )}
        </div>

        {/* ── Divider ── */}
        <div className="modal__divider" aria-hidden="true" />

        {/* ── Body ── */}
        <div className="modal__body">
          <p className="modal__body-text">{message.preview}</p>
        </div>

        {/* ── Footer ── */}
        <div className="modal__footer">
          <button type="button" className="modal__btn modal__btn--ghost" onClick={onClose}>
            Close
          </button>
          <button type="button" className="modal__btn modal__btn--primary">
            Reply
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
