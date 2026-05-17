export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  department: string;
  type: string;
  location: string;
  capacity: number;
}

export interface Registration {
  id: string;
  eventId: string;
  studentName: string;
  studentEmail: string;
  timestamp: string;
  event?: Event;
}

export interface EventStats {
  title: string;
  count: number;
  capacity: number;
}
