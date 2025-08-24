import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';
import { useNotification } from '../../context/NotificationContext';
import { useCategories } from '../../hooks/categories/useCategories';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { UploadCloud, FileText, X, AlertTriangle, CheckCircle } from 'lucide-react';
import LoadingSpinner from '../ui/LoadingSpinner';
import Papa from 'papaparse';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ImportStep = 'upload' | 'review' | 'committing' | 'complete';

const BulkImportModal: React.FC<BulkImportModalProps> = ({ isOpen, onClose }) => {
  const { user } = useUser();
  const { showNotification } = useNotification();
  const { categories } = useCategories();
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState<ImportStep>('upload');
  const [validationResults, setValidationResults] = useState<{ validRows: any[], invalidRows: any[] }>({ validRows: [], invalidRows: [] });
  const [isLoading, setIsLoading] = useState(false);

  const resetState = () => {
    setFile(null);
    setStep('upload');
    setValidationResults({ validRows: [], invalidRows: [] });
    setIsLoading(false);
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, multiple: false, accept: { 'text/csv': ['.csv'] } });
  
  const handleDownloadTemplate = () => {
    const templateData = [{ product_name: "Example Tee", description: "Comfortable cotton", category_name: "T-Shirts", retail_price: 1299, cost_price: 450, wholesale_price: 899, rack: "A4", size: "M", color: "Blue", initial_stock: 50, low_stock_threshold: 10 }];
    const csv = Papa.unparse(templateData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'product_import_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleValidate = async () => {
    if (!file || !user?.client_id) return;
    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const csvData = event.target?.result as string;
      try {
        const { data, error } = await supabase.functions.invoke('bulk-product-import-validate', {
          body: { csvData, clientId: user.client_id },
        });
        if (error) throw error;
        setValidationResults(data);
        setStep('review');
      } catch (err: any) {
        showNotification(`Validation failed: ${err.message}`, 'error');
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const handleCommit = async () => {
    if (!user?.client_id || validationResults.validRows.length === 0) return;
    setStep('committing');
    try {
      const { data, error } = await supabase.functions.invoke('bulk-product-import-commit', {
        body: { validRows: validationResults.validRows, clientId: user.client_id },
      });
      if (error) throw error;
      showNotification(`Successfully imported ${data.createdCount} new products!`, 'success');
      setStep('complete');
    } catch (err: any) {
      showNotification(`Import failed: ${err.message}`, 'error');
      setStep('review'); // Go back to review step on failure
    }
  };

  const handleClose = () => {
    resetState();
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Bulk Product Import" size="5xl">
        {step === 'upload' && (
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                    <div className="text-sm p-4 bg-gray-50 rounded-lg">
                      <h3 className="font-semibold text-gray-800">How to Import</h3>
                      <ol className="list-decimal list-inside mt-2 space-y-1 text-gray-600">
                          <li>Download the CSV template.</li>
                          <li>Fill it out. The <span className="font-semibold">`category_name`</span> must exactly match one of your existing categories (see list).</li>
                          <li>`SKU` and `Barcode` will be auto-generated. Do not include them in the file.</li>
                          <li>Upload the completed file below.</li>
                      </ol>
                    </div>
                    <button onClick={handleDownloadTemplate} className="text-purple-600 hover:underline font-medium">Download product creation template</button>
                    <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer ${isDragActive ? 'border-purple-600 bg-purple-50' : 'border-gray-300 hover:border-gray-400'}`}>
                        <input {...getInputProps()} />
                        <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="mt-2 text-gray-600">Drag & drop a CSV file here, or click to select</p>
                    </div>
                    {file && ( <div className="flex items-center justify-between bg-gray-100 p-2 rounded-md"><div className="flex items-center space-x-2"><FileText className="h-5 w-5 text-gray-500" /> <span className="text-sm font-medium">{file.name}</span></div><button onClick={() => setFile(null)} className="p-1 rounded-full hover:bg-gray-200"><X className="h-4 w-4 text-gray-600" /></button></div>)}
                </div>
                <div className="md:col-span-1"><h3 className="font-semibold text-gray-800 mb-2">Available Categories</h3><div className="bg-gray-50 p-3 rounded-md max-h-64 overflow-y-auto text-sm space-y-1">{categories.map(cat => <p key={cat.id}>{cat.name}</p>)}</div></div>
            </div>
        )}

        {step === 'review' && (
            <div className="space-y-6">
                <div><h3 className="text-lg font-semibold flex items-center gap-2"><CheckCircle className="text-green-500" />Ready to Import ({validationResults.validRows.length} rows)</h3><p className="text-sm text-gray-600">Review the valid rows below. Invalid rows will be ignored.</p></div>
                <div className="max-h-64 overflow-y-auto border rounded-lg"><Table>
                    <TableHeader><TableRow><TableHead>Product Name</TableHead><TableHead>Category</TableHead><TableHead>Size</TableHead><TableHead>Color</TableHead></TableRow></TableHeader>
                    <TableBody>{validationResults.validRows.map((row, i) => (<TableRow key={i}><TableCell>{row.product_name}</TableCell><TableCell>{row.category_name}</TableCell><TableCell>{row.size}</TableCell><TableCell>{row.color}</TableCell></TableRow>))}</TableBody>
                </Table></div>
                {validationResults.invalidRows.length > 0 && (
                    <div><h3 className="text-lg font-semibold flex items-center gap-2"><AlertTriangle className="text-red-500" />Skipped Rows ({validationResults.invalidRows.length} rows)</h3><p className="text-sm text-gray-600">These rows contained errors and will not be imported.</p></div>
                )}
                <div className="max-h-64 overflow-y-auto border rounded-lg"><Table>
                    <TableHeader><TableRow><TableHead>Row #</TableHead><TableHead>Product Name</TableHead><TableHead>Error</TableHead></TableRow></TableHeader>
                    <TableBody>{validationResults.invalidRows.map((row, i) => (<TableRow key={i} className="bg-red-50"><TableCell>{row.row_number}</TableCell><TableCell>{row.data.product_name}</TableCell><TableCell className="text-red-600">{row.error}</TableCell></TableRow>))}</TableBody>
                </Table></div>
            </div>
        )}

        {(step === 'committing' || step === 'complete') && (
            <div className="text-center p-8">
                {step === 'committing' ? <LoadingSpinner /> : <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />}
                <p className="mt-4 text-lg font-medium">{step === 'committing' ? 'Importing products...' : 'Import Complete!'}</p>
            </div>
        )}

        <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleClose}>
                {step === 'review' ? 'Cancel' : 'Close'}
            </Button>
            {step === 'upload' && <Button onClick={handleValidate} disabled={!file || isLoading}>{isLoading ? <LoadingSpinner /> : 'Upload & Validate'}</Button>}
            {step === 'review' && <Button onClick={handleCommit} disabled={validationResults.validRows.length === 0}>Commit {validationResults.validRows.length} Products</Button>}
        </div>
    </Modal>
  );
};

export default BulkImportModal;