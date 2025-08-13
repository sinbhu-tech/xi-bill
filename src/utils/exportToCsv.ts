import Papa from 'papaparse';

interface ExportOptions {
  filename: string;
  data: any[];
}

/**
 * Converts an array of objects into a CSV file and triggers a download.
 * @param {ExportOptions} options - The data and filename for the CSV.
 */
export const exportToCsv = ({ filename, data }: ExportOptions): void => {
  if (!data || data.length === 0) {
    console.warn("Export aborted: data is empty.");
    return;
  }

  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(link);
  
  link.click();
  
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};