'use client';

import { Message, ToolButton, ToolPage } from '@/components/tools/kit';

export default function HackathonError() {
  return (
    <ToolPage
      title="Hackathon Tracker Bangladesh"
      text="Hackathons across Bangladesh, with the date, the place and a link to register for each one."
    >
      <Message
        title="Couldn’t load the hackathons"
        text="Something went wrong on our side. Try again in a moment."
        action={<ToolButton onClick={() => window.location.reload()}>Try again</ToolButton>}
      />
    </ToolPage>
  );
}
