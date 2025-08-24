import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Papa from 'https://esm.sh/papaparse@5.4.1'
import { corsHeaders } from '../_shared/cors.ts' // Import your shared headers

serve(async (req) => {
  // This is the preflight request handler that solves the CORS error
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { csvData, clientId } = await req.json();
    if (!csvData || !clientId) throw new Error('Missing csvData or clientId');

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: parsedRows } = Papa.parse(csvData, { header: true, skipEmptyLines: true });

    // Fetch existing data for validation
    const { data: categories } = await supabaseAdmin.from('categories').select('id, name').eq('client_id', clientId);
    const categoryMap = new Map(categories?.map(c => [c.name.toLowerCase(), c.id]));

    const { data: products } = await supabaseAdmin.from('products').select('id, name').eq('client_id', clientId);
    const productMap = new Map(products?.map(p => [p.name.toLowerCase(), p.id]));
    
    const { data: variants } = await supabaseAdmin.from('product_variants').select('product_id, size, color').eq('client_id', clientId);
    const variantSet = new Set(variants?.map(v => `${v.product_id}-${v.size.toLowerCase()}-${v.color.toLowerCase()}`));

    const validRows: any[] = [];
    const invalidRows: any[] = [];

    for (let i = 0; i < parsedRows.length; i++) {
      const row: any = parsedRows[i];
      const rowNumber = i + 2;
      let error = '';

      // Validation checks
      if (!row.product_name) error = 'product_name is required.';
      else if (!row.category_name) error = 'category_name is required.';
      else if (!categoryMap.has(row.category_name.toLowerCase())) error = `Category '${row.category_name}' not found.`;
      else if (!row.size) error = 'size is required.';
      else if (!row.color) error = 'color is required.';
      
      const productId = productMap.get(row.product_name.toLowerCase());
      if (productId) {
        const variantKey = `${productId}-${row.size.toLowerCase()}-${row.color.toLowerCase()}`;
        if (variantSet.has(variantKey)) {
          error = 'This product variant (name, size, color) already exists.';
        }
      }

      if (error) {
        invalidRows.push({ row_number: rowNumber, data: row, error });
      } else {
        validRows.push(row);
      }
    }

    return new Response(JSON.stringify({ validRows, invalidRows }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200,
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400,
    });
  }
})