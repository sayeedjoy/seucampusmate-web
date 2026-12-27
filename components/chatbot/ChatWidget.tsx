'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { MessageCircle } from 'lucide-react';

const ChatWidgetLoaded = dynamic(() => import('./ChatWidgetLoaded'), { ssr: false });

export function ChatWidget() {
  const [activated, setActivated] = useState(false);

  if (activated) {
    return <ChatWidgetLoaded initialOpen />;
  }

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col items-end">
      <button
        type="button"
        onClick={() => setActivated(true)}
        aria-label="Open chat"
        className="relative size-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer"
      >
        <MessageCircle className="size-6" aria-hidden="true" />
      </button>
    </div>
  );
}
