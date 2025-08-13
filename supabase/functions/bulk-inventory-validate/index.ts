import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import Papa from 'https://esm.sh/papaparse@5.4.1';

// Define the expected structure of a row from the CSV
interface CsvRow {
  sku: string;
  adjustment_quantity?: string;
  cost_price?: string;
  retail_price?: string;
  wholesale_price?: string;
  rack?: string;
  notes?: string;
}

// Define the structure for a validated row, with numbers parsed
interface ValidatedRow {
  sku: string;
  product_id: string; // We'll need the parent product ID for price updates
  product_variant_id: string; // The specific variant ID for stock adjustments
  adjustment_quantity?: number;
  cost_price?: number;
  retail_price?: number;
  wholesale_price?: number;
  rack?: string;
  notes?: string;
}

// Define the structure for a row that failed validation
interface InvalidRow {
  row_number: number;
  data: CsvRow;
  error: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } });
  }

  try {
    const { csvData, clientId } = await req.json();

    if (!csvData || !clientId) {
      return new Response(JSON.stringify({ error: 'Missing csvData or clientId' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Use environment variables to create a Supabase client with the service_role key
    // This admin client can bypass RLS for validation purposes.
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Parse the CSV data
    const { data: parsedRows } = Papa.parse<CsvRow>(csvData, {
      header: true,
      skipEmptyLines: true,
    });

    const validRows: ValidatedRow[] = [];
    const invalidRows: InvalidRow[] = [];

    // Fetch all product variants for the client in one go to optimize
    const { data: allVariants, error: variantError } = await supabaseAdmin
      .from('product_variants')
      .select('id, product_id, sku')
      .eq('client_id', clientId);

    if (variantError) throw variantError;
    
    // Create a map for quick SKU lookups
    const skuMap = new Map(allVariants.map(v => [v.sku, { product_variant_id: v.id, product_id: v.product_id }]));

    // Validate each row
    for (let i = 0; i < parsedRows.length; i++) {
      const row = parsedRows[i];
      const rowNumber = i + 2; // (i + 1 for data row, + 1 for header row)
      let hasError = false;

      // Rule 1: SKU must exist
      if (!row.sku || !skuMap.has(row.sku)) {
        invalidRows.push({ row_number: rowNumber, data: row, error: `SKU "${row.sku || ''}" not found.` });
        continue; // Skip to next row
      }
      
      const { product_variant_id, product_id } = skuMap.get(row.sku)!;
      const validatedRow: ValidatedRow = { sku: row.sku, product_variant_id, product_id };

      // Rule 2: Validate numerical fields if they exist
      const fieldsToValidate: (keyof CsvRow)[] = ['adjustment_quantity', 'cost_price', 'retail_price', 'wholesale_price'];
      for (const field of fieldsToValidate) {
        if (row[field] && row[field]?.trim() !== '') {
          const numValue = parseFloat(row[field]!);
          if (isNaN(numValue)) {
            invalidRows.push({ row_number: rowNumber, data: row, error: `Invalid number format for ${field}.` });
            hasError = true;
            break; // Stop checking fields for this row
          }
          (validatedRow as any)[field] = numValue;
        }
      }
      if (hasError) continue;
      
      // Rule 3: If cost_price is updated, retail and wholesale must also be provided
      if (validatedRow.cost_price && (!validatedRow.retail_price || !validatedRow.wholesale_price)) {
          invalidRows.push({ row_number: rowNumber, data: row, error: 'If cost_price is provided, retail_price and wholesale_price are also required.' });
          continue;
      }

      // Add other non-numeric fields
      validatedRow.rack = row.rack;
      validatedRow.notes = row.notes;

      validRows.push(validatedRow);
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