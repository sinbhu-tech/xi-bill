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
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
    
    // Authorization check can be added here if needed

    const { employeeId, employeeName, role_id, role_name, client_id } = await req.json();
    if (!employeeId || !employeeName || !role_id || !role_name || !client_id) {
      throw new Error("Missing required employee or role information.");
    }
    
    const { data: clientData, error: clientError } = await supabaseAdmin.from('clients').select('subdomain').eq('id', client_id).single();
    if (clientError) throw clientError;
    if (!clientData?.subdomain) throw new Error(`Subdomain not found for client ID: ${client_id}`);
    const subdomain = clientData.subdomain;

    const nameParts = employeeName.trim().toLowerCase().split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
    const lastNameInitial = lastName ? lastName.charAt(0) : '';
    const baseUsername = (`${lastNameInitial}${firstName}`).substring(0, 10);

    let finalUsername = baseUsername;
    let counter = 1;
    let isUnique = false;

    // --- FIX: This loop now uses a fast RPC call instead of the slow listUsers method ---
    while (!isUnique) {
      const emailToCheck = `${finalUsername}@${subdomain}.local`;
      
      const { data: emailExists, error: rpcError } = await supabaseAdmin
        .rpc('check_email_exists', { email_to_check: emailToCheck });
      
      if (rpcError) throw rpcError;

      if (emailExists) {
        const truncatedBase = baseUsername.substring(0, 10 - String(counter).length);
        finalUsername = `${truncatedBase}${counter}`;
        counter++;
      } else {
        isUnique = true;
      }
    }

    const finalEmail = `${finalUsername}@${subdomain}.local`;
    const tempPassword = `temp_${Math.random().toString(36).slice(-8)}`;

    const { data: permissionsList, error: permissionsError } = await supabaseAdmin.from('role_permissions').select('permissions ( action )').eq('role_id', role_id);
    if (permissionsError) throw permissionsError;
    const permissionsForNewUser = permissionsList.map((p: any) => p.permissions.action);

    const { data: authUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: finalEmail,
      password: tempPassword,
      app_metadata: { client_id: client_id, requires_password_change: true },
      user_metadata: { full_name: employeeName, role: role_name, permissions: permissionsForNewUser },
      email_confirm: true,
    });
    if (createError) throw createError;

    const { error: roleLinkError } = await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: authUser.user.id, role_id: role_id });
      
    if (roleLinkError) {
      await supabaseAdmin.auth.admin.deleteUser(authUser.user.id);
      throw roleLinkError;
    }

    await supabaseAdmin
      .from('employees')
      .update({ user_id: authUser.user.id, email: finalEmail })
      .eq('id', employeeId);
    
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
