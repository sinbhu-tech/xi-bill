import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { employeeId } = await req.json();
    if (!employeeId) {
        throw new Error("employeeId not provided in the request body.");
    }
    
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // --- The Correct Authorization Check ---
    // We get the user object to check their permissions list, not their role.
    const { data: { user: requestingUser } } = await adminClient.auth.getUser(req.headers.get('Authorization')!.replace('Bearer ', ''))
    const permissions = requestingUser?.user_metadata?.permissions || [];

    // We check if the required permission 'employee:delete' is in their list.
    if (!permissions.includes('employee:delete')) {
        throw new Error('You do not have the required permission (employee:delete) to perform this action.');
    }
    // --- End of Authorization Check ---

    // First, get the user_id from the employee record we want to delete.
    const { data: employee, error: findError } = await adminClient
      .from('employees')
      .select('user_id')
      .eq('id', employeeId)
      .single();
    
    if (findError) throw findError;

    // If the employee has a login account, delete it from Auth.
    if (employee.user_id) {
      const { error: authError } = await adminClient.auth.admin.deleteUser(employee.user_id);
      if (authError) throw authError;
    }

    // Finally, delete the employee profile from the public.employees table.
    const { error: profileError } = await adminClient
      .from('employees')
      .delete()
      .eq('id', employeeId);

    if (profileError) throw profileError;

    return new Response(JSON.stringify({ success: true, message: "Employee and login account deleted successfully." }), {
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