import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const generatePassword = () => {
  return Math.random().toString(36).substring(2, 10);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // --- AUTHORIZATION CHECK ---
    const { data: { user: requestingUser } } = await adminClient.auth.getUser(req.headers.get('Authorization')!.replace('Bearer ', ''));
    const permissions = requestingUser?.user_metadata?.permissions || [];
    if (!permissions.includes('employee:reset_password')) {
        throw new Error('You do not have the required permission (employee:reset_password) to perform this action.');
    }
    // --- END AUTHORIZATION CHECK ---

    const { employeeId } = await req.json()
    if (!employeeId) throw new Error("employeeId is required.");

    const { data: employee, error: empError } = await adminClient
      .from('employees').select('user_id').eq('id', employeeId).single();
      
    if (empError || !employee || !employee.user_id) {
      throw new Error(`Could not find a login account for this employee.`);
    }

    const tempPassword = generatePassword();
    const userId = employee.user_id;

    const { data: updatedUser, error: updateError } = await adminClient.auth.admin.updateUserById(
      userId,
      { 
        password: tempPassword,
        app_metadata: { requires_password_change: true }
      }
    )

    if (updateError) throw updateError;

    return new Response(JSON.stringify({ success: true, tempPassword: tempPassword }), {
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