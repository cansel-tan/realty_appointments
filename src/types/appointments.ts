export type Agent = { id: string; name: string; themeColor: string };
export type Contact = { id: string; fullName: string; email: string; phone: string };
export type AppointmentStatus = 'cancelled' | 'upcoming' | 'completed';
export type Appointment = {
  id: string;
  address: string;
  dateISO: string;           // ISO datetime
  status: AppointmentStatus; // normalized status in our domain
  agents: Agent[];
  contact: Contact;
};
export const isUpcoming = (iso: string) => Date.now() < new Date(iso).getTime();
export const isCompleted = (iso: string) => Date.now() > new Date(iso).getTime();
