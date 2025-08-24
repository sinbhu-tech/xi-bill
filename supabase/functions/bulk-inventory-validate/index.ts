import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Papa from 'https://esm.sh/papaparse@5.4.1'

// Define the expected structure of a row from the CSV
interface CsvRow {
  barcode: string; // The key is now barcode
  adjustment_quantity?: string;
  cost_price?: string;
  retail_price?: string;
  wholesale_price?: string;
  rack?: string;
  notes?: string;
}

interface ValidatedRow {
  barcode: string;
  sku: string; // We'll still pass the SKU along for display
  product_id: string;
  product_variant_id: string;
  adjustment_quantity?: number;
  cost_price?: number;
  retail_price?: number;
  wholesale_price?: number;
  rack?: string;
  notes?: string;
}

interface InvalidRow {
  row_number: number;
  data: CsvRow;
  error: string;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { csvData, clientId } = await req.json();
    if (!csvData || !clientId) throw new Error('Missing csvData or clientId');

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: parsedRows } = Papa.parse<CsvRow>(csvData, { header: true, skipEmptyLines: true });

    const validRows: ValidatedRow[] = [];
    const invalidRows: InvalidRow[] = [];

    // Fetch all product variants for the client to build a barcode map
    const { data: allVariants, error: variantError } = await supabaseAdmin
      .from('product_variants')
      .select('id, product_id, sku, barcode')
      .eq('client_id', clientId)
      .not('barcode', 'is', null); // Only fetch variants that have a barcode

    if (variantError) throw variantError;
    
    // Create a map for quick barcode lookups
    const barcodeMap = new Map(allVariants.map(v => [v.barcode, { 
      product_variant_id: v.id, 
      product_id: v.product_id,
      sku: v.sku 
    }]));

    for (let i = 0; i < parsedRows.length; i++) {
      const row = parsedRows[i];
      const rowNumber = i + 2;
      let hasError = false;

      // Rule 1: Barcode must exist
      if (!row.barcode || !barcodeMap.has(row.barcode)) {
        invalidRows.push({ row_number: rowNumber, data: row, error: `Barcode "${row.barcode || ''}" not found.` });
        continue;
      }
      
      const { product_variant_id, product_id, sku } = barcodeMap.get(row.barcode)!;
      const validatedRow: ValidatedRow = { barcode: row.barcode, product_variant_id, product_id, sku };

      // Rule 2: Validate numerical fields
      const fieldsToValidate: (keyof CsvRow)[] = ['adjustment_quantity', 'cost_price', 'retail_price', 'wholesale_price'];
      for (const field of fieldsToValidate) {
        if (row[field] && row[field]?.trim() !== '') {
          const numValue = parseFloat(row[field]!);
          if (isNaN(numValue)) {
            invalidRows.push({ row_number: rowNumber, data: row, error: `Invalid number format for ${field}.` });
            hasError = true;
            break;
          }
          (validatedRow as any)[field] = numValue;
        }
      }
      if (hasError) continue;

      validatedRow.rack = row.rack;
      validatedRow.notes = row.notes;
      validRows.push(validatedRow);
    }

    return new Response(JSON.stringify({ validRows, invalidRows }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});