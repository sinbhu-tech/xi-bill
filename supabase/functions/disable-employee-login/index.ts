import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { v4 as uuidv4 } from 'npm:uuid';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { userId } = await req.json()
    if (!userId) throw new Error('User ID is required.');

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Step 1: Invalidate the user's password, effectively locking them out
    const { error: updateUserError } = await supabaseAdmin.auth.admin.updateUserById(
      userId,
      { password: uuidv4() } // Set a new, random, unknown password
    );
    if (updateUserError) throw new Error(`Auth Error: ${updateUserError.message}`);

    // Step 2: Set is_active to false for application-level checks
    const { error: updateDbError } = await supabaseAdmin
      .from('employees')
      .update({ is_active: false })
      .eq('user_id', userId);
    if (updateDbError) throw new Error(`DB Error: ${updateDbError.message}`);
    
    return new Response(JSON.stringify({ message: 'User disabled successfully' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
})