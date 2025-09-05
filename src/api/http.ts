import axios from 'axios';

const BASE = import.meta.env.VITE_AIRTABLE_BASE_ID;

export const http = axios.create({
  baseURL: `https://api.airtable.com/v0/${BASE}`,
  timeout: 10_000,
  headers: {
    Authorization: `Bearer ${import.meta.env.VITE_AIRTABLE_API_KEY}`,
    'Content-Type': 'application/json'
  }
});

http.interceptors.response.use(
  (r) => r,
  (err) => {
    const msg =
      err?.response?.data?.error?.message ??
      err?.message ?? 'Request failed';
    return Promise.reject(new Error(msg));
  }
);

export type AirtableRecord<T> = { id: string; fields: T; createdTime?: string };
export type AirtableListResponse<T> = { records: AirtableRecord<T>[]; offset?: string };