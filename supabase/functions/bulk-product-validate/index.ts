import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import Papa from 'https://esm.sh/papaparse@5.4.1';

// Define the expected structure of a row from the CSV
interface CsvRow {
  product_name: string;
  category_name: string;
  retail_price: string;
  size: string;
  color: string;
  sku: string;
  description?: string;
  cost_price?: string;
  wholesale_price?: string;
  rack?: string;
  barcode?: string;
  initial_stock?: string;
  low_stock_threshold?: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } });
  }

  try {
    const { csvData, clientId } = await req.json();
    if (!csvData || !clientId) throw new Error('Missing csvData or clientId');

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: parsedRows } = Papa.parse<CsvRow>(csvData, { header: true, skipEmptyLines: true });

    // Fetch existing SKUs and Categories for this client to check for duplicates/existence
    const { data: existingVariants } = await supabaseAdmin.from('product_variants').select('sku').eq('client_id', clientId);
    const { data: existingCategories } = await supabaseAdmin.from('categories').select('id, name').eq('client_id', clientId);
    
    const existingSkuSet = new Set(existingVariants?.map(v => v.sku));
    const categoryMap = new Map(existingCategories?.map(c => [c.name.toLowerCase(), c.id]));

    const validRows: any[] = [];
    const invalidRows: any[] = [];

    for (let i = 0; i < parsedRows.length; i++) {
      const row = parsedRows[i];
      const rowNumber = i + 2;
      let error = '';

      // Validation checks
      if (!row.product_name) error = 'product_name is required.';
      else if (!row.category_name) error = 'category_name is required.';
      else if (!categoryMap.has(row.category_name.toLowerCase())) error = `Category '${row.category_name}' not found.`;
      else if (!row.retail_price || isNaN(parseFloat(row.retail_price))) error = 'retail_price must be a valid number.';
      else if (!row.size) error = 'size is required.';
      else if (!row.color) error = 'color is required.';
      else if (!row.sku) error = 'sku is required.';
      else if (existingSkuSet.has(row.sku)) error = `SKU '${row.sku}' already exists.`;

      if (error) {
        invalidRows.push({ row_number: rowNumber, data: row, error });
      } else {
        // If valid, format the data for the next step
        validRows.push({
          ...row,
          category_id: categoryMap.get(row.category_name.toLowerCase()),
          retail_price: parseFloat(row.retail_price),
          cost_price: row.cost_price ? parseFloat(row.cost_price) : null,
          wholesale_price: row.wholesale_price ? parseFloat(row.wholesale_price) : null,
          initial_stock: row.initial_stock ? parseInt(row.initial_stock, 10) : 0,
          low_stock_threshold: row.low_stock_threshold ? parseInt(row.low_stock_threshold, 10) : 10,
        });
      }
    }

    return new Response(JSON.stringify({ validRows, invalidRows }), {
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