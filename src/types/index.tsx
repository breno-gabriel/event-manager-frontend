export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Event {
  id: string;
  name: string;
  date: string;
  location: string;
  status: 'active' | 'closed' | 'canceled';
  description?: string;
}