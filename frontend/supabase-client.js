import { createClient } from "https://esm.sh/@supabase/supabase-js@2.105.0";

const supabaseUrl = "https://ldzunowpaqmdnobcebjo.supabase.co";
const supabasePublishableKey = "sb_publishable_zBUjadaSaKDqhSD_KqGcPg_ESo9zW8W";

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});
