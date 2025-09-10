import { http } from './http';
import type { AirtableListResponse, AirtableRecord } from './http';

const path = (table: string) => `/${encodeURIComponent(table)}`;

export async function list<T>(table: string, params?: Record<string, any>): Promise<AirtableListResponse<T>> {
  const res = await http.get<AirtableListResponse<T>>(path(table), { params });
  return res.data;
}

export async function create<T>(table: string, fields: T): Promise<AirtableRecord<T>> {
  const res = await http.post(path(table), { fields });
  return res.data as AirtableRecord<T>;
}

export async function update<T>(table: string, id: string, fields: Partial<T>): Promise<AirtableRecord<T>> {
  const res = await http.patch(`${path(table)}/${id}`, { fields });
  return res.data as AirtableRecord<T>;
}
