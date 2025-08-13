import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { newPassword } = await req.json();
    if (!newPassword || newPassword.length < 6) {
      throw new Error("Password must be at least 6 characters long.");
    }

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get the user object directly from the request's authorization token.
    // This securely identifies the user making the request.
    const { data: { user }, error: authError } = await adminClient.auth.getUser(
      req.headers.get('Authorization')!.replace('Bearer ', '')
    );
    if (authError || !user) throw new Error("Invalid user session. Cannot update password.");

    // Prepare the new metadata by removing the flag.
    const newUserData = { ...user.user_metadata };
    delete newUserData.requires_password_change;

    // Use the user's ID to perform a single, atomic update for both password and metadata.
    const { error: updateError } = await adminClient.auth.admin.updateUserById(
      user.id,
      { 
        password: newPassword,
        user_metadata: newUserData
      }
    );
    if (updateError) throw updateError;

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})