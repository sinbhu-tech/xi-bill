// supabase/functions/create-employee/index.ts

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Define CORS headers to be used in all responses
const corsHeaders = {
  'Access-Control-Allow-Origin': '*', // Allow any origin
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // This is a preflight request. We need to handle it successfully.
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // Ensure the request method is POST for actual data processing
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: corsHeaders })
  }

  try {
    const { employeeData } = await req.json()
    const { name, username, password, role_name, phone } = employeeData

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { data: { user } } = await adminClient.auth.getUser(req.headers.get('Authorization')!.replace('Bearer ', ''))
    const clientId = user?.app_metadata?.client_id;
    const creatingUserRole = user?.app_metadata?.role;

    if (!clientId || creatingUserRole !== 'admin') {
      throw new Error('Not authorized to create employees.');
    }

    const email = `${username}@${clientId}.local`;

    const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password,
      app_metadata: {
        client_id: clientId,
        role: role_name
      },
      email_confirm: true
    })

    if (authError) throw authError;

    const { data: employeeProfile, error: profileError } = await adminClient
      .from('employees')
      .insert({
        id: authData.user.id,
        client_id: clientId,
        name,
        username,
        email,
        phone,
        role_name
      })
      .select()
      .single();

    if (profileError) throw profileError;

    return new Response(JSON.stringify({ employee: employeeProfile }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, // Add CORS headers to success response
      status: 201,
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, // Add CORS headers to error response
      status: 400,
    })
  }
})