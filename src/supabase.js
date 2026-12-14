import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://supabase.co';
const supabaseKey = 'ВСТАВЬ_СЮДА_СВОЙ_ANON_PUBLIC_КЛЮЧ';

export const supabase = createClient(supabaseUrl, supabaseKey);
