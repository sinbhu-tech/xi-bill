import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { v4 as uuidv4 } from 'npm:uuid'; // NEW: Import the UUID library

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const generateSku = (productName: string, size: string, color: string) => {
  const namePart = productName.substring(0, 5).toUpperCase().replace(/\s/g, '');
  const sizePart = size.substring(0, 2).toUpperCase();
  const colorPart = color.substring(0, 3).toUpperCase();
  return `${namePart}-${sizePart}-${colorPart}-${Math.floor(100 + Math.random() * 900)}`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { validRows, clientId } = await req.json();
    if (!validRows || !clientId) throw new Error('Missing validRows or clientId');

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Fetch existing data again to be safe
    const { data: categories } = await supabaseAdmin.from('categories').select('id, name').eq('client_id', clientId);
    const categoryMap = new Map(categories?.map(c => [c.name.toLowerCase(), c.id]));
    const { data: products } = await supabaseAdmin.from('products').select('id, name').eq('client_id', clientId);
    const productMap = new Map(products?.map(p => [p.name.toLowerCase(), p.id]));

    let createdCount = 0;

    for (const row of validRows) {
      const productName = row.product_name.trim();
      let productId = productMap.get(productName.toLowerCase());

      // If product doesn't exist, create it
      if (!productId) {
        const { data: newProduct, error: newProdErr } = await supabaseAdmin
          .from('products')
          .insert({
            client_id: clientId,
            name: productName,
            description: row.description,
            category_id: categoryMap.get(row.category_name.toLowerCase()),
            price: row.retail_price,
            cost_price: row.cost_price,
            wholesale_price: row.wholesale_price,
            rack: row.rack,
          }).select('id').single();

        if (newProdErr) throw newProdErr;
        productId = newProduct.id;
        productMap.set(productName.toLowerCase(), productId); // Add to map to avoid re-creating
      }

      // Auto-generate SKU and barcode and create the variant
      const { data: newVariant, error: newVarErr } = await supabaseAdmin
        .from('product_variants')
        .insert({
          product_id: productId,
          client_id: clientId,
          size: row.size,
          color: row.color,
          sku: generateSku(productName, row.size, row.color),
          // MODIFIED: Use the standardized UUID-based barcode generator
          barcode: uuidv4().substring(0, 8).toUpperCase(),
          stock: row.initial_stock || 0,
          low_stock_threshold: row.low_stock_threshold || 10,
        });

      if (newVarErr) throw newVarErr;
      createdCount++;
    }

    return new Response(JSON.stringify({ createdCount }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200,
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400,
    });
  }
})