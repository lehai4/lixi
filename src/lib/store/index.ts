import "server-only";
import { memoryStore } from "./memory";
import { supabaseStore } from "./supabase";
import type { Store } from "./types";

export const usingSupabase = Boolean(
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
);

/** Có biến môi trường Supabase thì dùng Supabase, không thì lưu tạm trong bộ nhớ. */
export const store: Store = usingSupabase ? supabaseStore : memoryStore;

export type * from "./types";
