export type CalSource = "manual" | "google" | "outlook" | "ics";
export type CalEvent = {
  id: string;                 // stable (providerId or generated)
  source: CalSource;          // d’où vient l’event
  calendarId?: string;        // id calendrier côté provider
  calendarName?: string;
  title: string;
  start: string;              // ISO
  end?: string;               // ISO
  location?: string;
  attendees?: { email:string; name?:string }[];
  updatedAt?: string;         // pour le merge
};