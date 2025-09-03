import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
// polyfills are imported once in _layout.tsx or index.tsx

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,         // persist session on device
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,     // RN has no URL callback
  },
});
