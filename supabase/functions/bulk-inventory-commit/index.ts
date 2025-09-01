import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface ValidatedRow {
  sku: string;
  product_id: string;
  product_variant_id: string;
  adjustment_quantity?: number;
  cost_price?: number;
  retail_price?: number;
  wholesale_price?: number;
  rack?: string;
  notes?: string;
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } });
  }

  try {
    const { validRows, clientId } = await req.json();

    if (!validRows || !clientId || !Array.isArray(validRows)) {
      return new Response(JSON.stringify({ error: 'Missing or invalid validRows/clientId.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // --- 1. Process Stock Adjustments (Existing Logic) ---
    const stockAdjustmentsToInsert = validRows
      .filter(row => row.adjustment_quantity)
      .map(row => ({
        client_id: clientId,
        product_variant_id: row.product_variant_id,
        adjustment: row.adjustment_quantity,
        reason: 'Bulk CSV Import',
        notes: row.notes || `Update for SKU: ${row.sku}`,
      }));

    if (stockAdjustmentsToInsert.length > 0) {
      const { error: stockError } = await supabaseAdmin
        .from('stock_adjustments')
        .insert(stockAdjustmentsToInsert);

      if (stockError) throw new Error(`Stock Adjustment Error: ${stockError.message}`);
    }

    // --- 2. Process Price and Rack Updates (Existing Logic) ---
    for (const row of validRows) {
      const fieldsToUpdate: { [key: string]: any } = {};

      if (row.cost_price) fieldsToUpdate.cost_price = row.cost_price;
      if (row.retail_price) fieldsToUpdate.price = row.retail_price;
      if (row.wholesale_price) fieldsToUpdate.wholesale_price = row.wholesale_price;
      if (row.rack) fieldsToUpdate.rack = row.rack;

      if (Object.keys(fieldsToUpdate).length > 0) {
        const { error: productError } = await supabaseAdmin
          .from('products')
          .update(fieldsToUpdate)
          .eq('id', row.product_id)
          .eq('client_id', clientId);

        if (productError) throw new Error(`Product Update Error for SKU ${row.sku}: ${productError.message}`);
      }
    }

    // --- 3. NEW: Reset 'last_ordered_at' for variants with stock updates ---
    const variantIdsToReset = validRows
      .filter(row => row.adjustment_quantity)
      .map(row => row.product_variant_id);

    if (variantIdsToReset.length > 0) {
      const { error: resetError } = await supabaseAdmin
        .from('product_variants')
        .update({ last_ordered_at: null })
        .in('id', variantIdsToReset)
        .eq('client_id', clientId);

      if (resetError) {
        throw new Error(`Failed to reset ordered status: ${resetError.message}`);
      }
    }
    
    return new Response(JSON.stringify({ message: 'Bulk update committed successfully!' }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      status: 200,
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      status: 500,
    });
  }
});