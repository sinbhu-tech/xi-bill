import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // --- AUTHORIZATION CHECK ---
    const { data: { user: requestingUser } } = await adminClient.auth.getUser(req.headers.get('Authorization')!.replace('Bearer ', ''));
    const permissions = requestingUser?.user_metadata?.permissions || [];
    if (!permissions.includes('employee:manage_login')) {
        throw new Error('You do not have the required permission (employee:manage_login) to perform this action.');
    }
    // --- END AUTHORIZATION CHECK ---
    
    const { employeeId, employeeName, role_id, role_name, client_id } = await req.json();
    if (!employeeId || !employeeName || !role_id || !role_name || !client_id) {
      throw new Error("Missing required employee or role information.");
    }
    
    // The rest of the function logic remains the same...
    const { data: clientData, error: clientError } = await adminClient.from('clients').select('subdomain').eq('id', client_id).single();
    if (clientError) throw clientError;
    if (!clientData?.subdomain) throw new Error(`Subdomain not found for client ID: ${client_id}`);
    const subdomain = clientData.subdomain;

    // ... (username generation logic)
    const nameParts = employeeName.trim().toLowerCase().split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
    const lastNameInitial = lastName ? lastName.charAt(0) : '';
    const baseUsername = (`${lastNameInitial}${firstName}`).substring(0, 10);
    let finalUsername = baseUsername;
    let counter = 1;
    let isUnique = false;

    while (!isUnique) {
      const emailToCheck = `${finalUsername}@${subdomain}.local`;
      const { data: { users }, error: lookupError } = await adminClient.auth.admin.listUsers({ email: emailToCheck });
      if (lookupError) throw lookupError;
      if (users.length > 0) {
        const truncatedBase = baseUsername.substring(0, 10 - String(counter).length);
        finalUsername = `${truncatedBase}${counter}`;
        counter++;
      } else {
        isUnique = true;
      }
    }

    const finalEmail = `${finalUsername}@${subdomain}.local`;
    const tempPassword = `temp_${Math.random().toString(36).slice(-8)}`;

    const { data: permissionList, error: permissionsError } = await adminClient.from('role_permissions').select('permissions ( action )').eq('role_id', role_id);
    if (permissionsError) throw permissionsError;
    const permissions = permissionList.map((p: any) => p.permissions.action);

    const { data: authUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: finalEmail,
      password: tempPassword,
      app_metadata: { client_id: client_id, requires_password_change: true },
      user_metadata: { full_name: employeeName, role: role_name, permissions: permissions },
      email_confirm: true,
    });
    if (createError) throw createError;

    await adminClient.from('employees').update({ user_id: authUser.user.id, email: finalEmail }).eq('id', employeeId);
    
    return new Response(JSON.stringify({ username: finalEmail, tempPassword: tempPassword }), {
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