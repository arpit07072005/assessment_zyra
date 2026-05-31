import { useState } from "react";
import type { Message } from "../types";
import { MessageModal } from "./MessageModal";

interface Props {
  messages: Message[];
  unreadCount: number;
}

export function MessageBadge({ messages, unreadCount }: Props) {
  const [selected, setSelected] = useState<Message | null>(null);

  return (
    <>
      <section className="card" aria-labelledby="messages-heading">
        <div className="card__header">
          <h2 id="messages-heading" className="card__title">Messages</h2>
          {unreadCount > 0 && (
            <span
              className="badge badge--urgent"
              aria-label={`${unreadCount} unread messages`}
            >
              {unreadCount} unread
            </span>
          )}
        </div>

        {messages.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state__icon">✉</span>
            No messages.
          </div>
        ) : (
          <ul className="message-list" role="list">
            {messages.map((msg) => (
              <li
                key={msg.id}
                className={[
                  "message-item",
                  "message-item--clickable",
                  msg.read ? "" : "message-item--unread",
                ].filter(Boolean).join(" ")}
                onClick={() => setSelected(msg)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(msg);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Open message: ${msg.subject}`}
              >
                <div className="message-item__meta">
                  <span className="message-item__from">
                    {!msg.read && (
                      <span className="message-item__unread-dot" aria-hidden="true" />
                    )}{" "}
                    {msg.from}
                  </span>
                  <time className="message-item__time" dateTime={msg.receivedAt}>
                    {new Date(msg.receivedAt).toLocaleDateString()}
                  </time>
                </div>
                <p className="message-item__subject">{msg.subject}</p>
                <p className="message-item__preview">{msg.preview}</p>
                {!msg.read && <span className="sr-only">Unread</span>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {selected && (
        <MessageModal message={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
