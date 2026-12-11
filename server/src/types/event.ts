export const EVENT_MODES = ["online", "offline"] as const;
export type EventMode = (typeof EVENT_MODES)[number];

export const EVENT_STATUSES = ["draft", "published", "closed"] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];
