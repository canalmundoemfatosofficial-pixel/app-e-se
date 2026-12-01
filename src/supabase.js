import { createClient } from '@supabase/supabase-js'

const URL  = 'https://dgtysmccgkosrutyzacn.supabase.co'
const ANON = 'sb_publishable_Y-Hf2V8OnfqO0qy-Gm2uXg_aB7pKA6r'

export const supabase = createClient(URL, ANON)
