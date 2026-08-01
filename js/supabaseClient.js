// Supabase project credentials — safe to expose in client-side code,
// the anon key only allows what your Row Level Security rules permit.
const SUPABASE_URL = "https://riboudpnsbomuscvildq.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJpYm91ZHBuc2JvbXVzY3ZpbGRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU1NjExOTMsImV4cCI6MjEwMTEzNzE5M30.871R9gGYWzRmwm3dalfDBQyP33dOD8K3vZR6fSOlgtc";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
