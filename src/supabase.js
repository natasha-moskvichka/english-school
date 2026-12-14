import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dusjrczechyezhbucoay.supabase.co';
const supabaseKey = 'sb_publishable_YzcOFxLySYobCxMyesCdQQ_m5v7ucl8';

export const supabase = createClient(supabaseUrl, supabaseKey);
