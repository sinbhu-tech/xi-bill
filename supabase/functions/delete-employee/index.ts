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
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: { user: requestingUser } } = await adminClient.auth.getUser(req.headers.get('Authorization')!.replace('Bearer ', ''));
    const permissions = requestingUser?.user_metadata?.permissions || [];
    if (!permissions.includes('employee:delete')) {
        throw new Error('You do not have the required permission (employee:delete) to perform this action.');
    }

    const { employeeId } = await req.json();
    if (!employeeId) throw new Error("Employee ID is required.");

    const { data: employee, error: findError } = await adminClient.from('employees').select('user_id').eq('id', employeeId).single();
    if (findError) throw findError;

    if (employee.user_id) {
      const { error: deleteAuthError } = await adminClient.auth.admin.deleteUser(employee.user_id);
      if (deleteAuthError && deleteAuthError.message !== "User not found") {
        throw deleteAuthError;
      }
    }

    const { error: deleteEmployeeError } = await adminClient.from('employees').delete().eq('id', employeeId);
    if (deleteEmployeeError) throw deleteEmployeeError;

    return new Response(JSON.stringify({ message: "Employee deleted successfully." }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});