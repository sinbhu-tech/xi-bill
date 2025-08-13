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
    // It now expects clientId to be passed in the body
    const { username, clientId } = await req.json();
    if (!username || !clientId) {
      throw new Error("Username and ClientID are required.");
    }

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: employee, error } = await adminClient
      .from('employees')
      .select('email')
      .eq('username', username)
      .eq('client_id', clientId) // Uses the provided clientId
      .single();

    if (error || !employee) {
      throw new Error("Invalid username or client.");
    }

    return new Response(JSON.stringify({ email: employee.email }), {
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