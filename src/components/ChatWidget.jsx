import React, { Suspense, lazy, useState } from "react";
import { useTranslation } from "react-i18next";

// The panel (streaming client, Turnstile, chat UI) is only downloaded when first needed.
const loadPanel = () => import("./ChatPanel");
const ChatPanel = lazy(loadPanel);

const Launcher = ({ onClick, busy = false }) => {
  const { t } = useTranslation();
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        type="button"
        onClick={onClick}
        // Start the download as soon as the visitor shows intent.
        onPointerEnter={loadPanel}
        onFocus={loadPanel}
        aria-label={t("chat.launcherAria")}
        aria-busy={busy || undefined}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white shadow-lg hover:bg-accent-muted"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path
            d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
};

/** Floating chat launcher. Prerendered pages only contain this button. */
const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return <Launcher onClick={() => setIsOpen(true)} />;
  }

  return (
    <Suspense fallback={<Launcher busy />}>
      <ChatPanel onClose={() => setIsOpen(false)} />
    </Suspense>
  );
};

export default ChatWidget;
