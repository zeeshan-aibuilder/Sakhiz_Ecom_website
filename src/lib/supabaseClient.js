import { createClient } from "@supabase/supabase-js";
import { getCloudCredentials } from "./cloudinary.js";

let supabaseClient;
let clientConfig;

export function getSupabaseClient() {
  const { supabaseUrl, supabaseAnonKey } = getCloudCredentials();
  if (!supabaseUrl || !supabaseAnonKey) return null;
  const nextConfig = `${supabaseUrl}\u0000${supabaseAnonKey}`;

  if (!supabaseClient || clientConfig !== nextConfig) {
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
      },
    });
    clientConfig = nextConfig;
  }

  return supabaseClient;
}
