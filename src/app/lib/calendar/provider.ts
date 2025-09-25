export interface CalendarProvider {
  listCalendars(): Promise<{id:string; name:string}[]>;
  listEvents(params: {from:string; to:string; calendars?:string[]}): Promise<CalEvent[]>;
}

export class MockProvider implements CalendarProvider {
  async listCalendars() { return [{id:"personal", name:"Personal"}]; }
  async listEvents({from,to}) {
    // retourne des events factices dans la fenêtre [from,to]
    return [{
      id: "mock-1",
      source: "manual",
      calendarId: "personal",
      calendarName: "Personal",
      title: "Design Review",
      start: `${from}T10:00:00`,
      end: `${from}T11:00:00`,
    }];
  }
}