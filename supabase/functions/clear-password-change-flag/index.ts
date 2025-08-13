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
    // UPDATED: Get userId from the request body
    const { userId } = await req.json();
    if (!userId) throw new Error("User ID is required.");

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Fetch the user's latest metadata using admin rights
    const { data: { user }, error: getUserError } = await adminClient.auth.admin.getUserById(userId);
    if(getUserError) throw getUserError;

    // Remove the flag from the metadata
    const newUserData = user.user_metadata || {};
    delete newUserData.requires_password_change;

    // Update the user with the modified metadata
    const { error: updateError } = await adminClient.auth.admin.updateUserById(
      userId,
      { user_metadata: newUserData }
    )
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