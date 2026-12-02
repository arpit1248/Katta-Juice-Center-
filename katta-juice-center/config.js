// =============================================================
// KATTA JUICE CENTER - Shared Configuration
// =============================================================
// 1. Local Demo Mode (Default):
//    Leave SUPABASE_URL and SUPABASE_ANON_KEY as empty strings "".
//    customer.html and owner.html will sync automatically across
//    tabs on the same browser/computer!
//
// 2. Live Cloud Mode (Phone <-> Computer):
//    Create a free project at https://supabase.com, run
//    supabase_setup.sql, and paste your Project URL & Anon Key below.
// =============================================================

window.KATTA_CONFIG = {
  STALL_NAME: "KATTA JUICE CENTER",
  STALL_TAGLINE: "Fresh Nimbu Pani, Chilled Soda & Mojitos",
  UPI_ID: "", // Optional: e.g. "yourname@okicici" (shows on UPI checkout)
  OWNER_PIN: "1234", // PIN to unlock owner.html (change this to your own 4-digit PIN)

  // Paste your Supabase credentials here for live Phone <-> Computer sync:
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: ""
};
