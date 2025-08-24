import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';
import { useNotification } from '../../context/NotificationContext';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { UploadCloud, FileText, X, AlertTriangle, CheckCircle } from 'lucide-react';
import LoadingSpinner from '../ui/LoadingSpinner';
import Papa from 'papaparse';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';

interface BulkUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ValidatedRow {
  barcode: string;
  sku: string;
  adjustment_quantity?: number;
  retail_price?: number;
  [key: string]: any;
}

interface InvalidRow {
  row_number: number;
  data: any;
  error: string;
}

interface ValidationResult {
  validRows: ValidatedRow[];
  invalidRows: InvalidRow[];
}

type UpdateStep = 'upload' | 'review' | 'committing' | 'complete';


const BulkUpdateModal: React.FC<BulkUpdateModalProps> = ({ isOpen, onClose }) => {
  const { user } = useUser();
  const { showNotification } = useNotification();
  
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState<UpdateStep>('upload');
  const [isLoading, setIsLoading] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);

  const resetState = () => {
    setFile(null);
    setValidationResult(null);
    setStep('upload');
    setIsLoading(false);
  };
  
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) setFile(acceptedFiles[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, multiple: false, accept: { 'text/csv': ['.csv'] } });

  const handleDownloadTemplate = () => {
    // FIX: Template now uses barcode instead of SKU as the key
    const templateData = [ { barcode: '123456789012', adjustment_quantity: 10, cost_price: 450.00, retail_price: 999.00, wholesale_price: 750.00, rack: 'A3-B', notes: 'New shipment' }];
    const csv = Papa.unparse(templateData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'inventory_update_template.csv');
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
        const { data, error } = await supabase.functions.invoke('bulk-inventory-validate', {
          body: { csvData, clientId: user.client_id },
        });
        if (error) throw error;
        setValidationResult(data);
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
    if (!validationResult || validationResult.validRows.length === 0 || !user?.client_id) return;
    setStep('committing');
    try {
      const { error } = await supabase.functions.invoke('bulk-inventory-commit', {
        body: {
          validRows: validationResult.validRows,
          clientId: user.client_id,
        },
      });
      if (error) throw error;
      showNotification('Bulk update committed successfully!', 'success');
      setStep('complete');
    } catch (err: any) {
      showNotification(`Commit failed: ${err.message}`, 'error');
      setStep('review');
    }
  };
  
  const handleClose = () => {
    resetState();
    onClose();
  };

  const renderContent = () => {
    switch(step) {
      case 'review':
        return (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-md text-center"><h3 className="text-lg font-semibold">Validation Complete</h3><p>Found <strong className="text-green-600">{validationResult?.validRows.length} valid rows</strong> and <strong className="text-red-600">{validationResult?.invalidRows.length} errors</strong>.</p></div>
            {validationResult?.validRows.length > 0 && (<div><h4 className="font-semibold text-green-700 mb-2 flex items-center"><CheckCircle className="h-5 w-5 mr-2"/>Ready to Update</h4><div className="overflow-auto border rounded-md max-h-48"><Table><TableHeader><TableRow><TableHead>Barcode</TableHead><TableHead>SKU</TableHead><TableHead>Adj. Qty</TableHead><TableHead>New Price</TableHead></TableRow></TableHeader><TableBody>{validationResult.validRows.map(row => (<TableRow key={row.barcode}><TableCell>{row.barcode}</TableCell><TableCell>{row.sku}</TableCell><TableCell>{row.adjustment_quantity || 'N/A'}</TableCell><TableCell>{row.retail_price ? `₹${row.retail_price.toFixed(2)}` : 'N/A'}</TableCell></TableRow>))}</TableBody></Table></div></div>)}
            {validationResult?.invalidRows.length > 0 && (<div><h4 className="font-semibold text-red-700 mb-2 flex items-center"><AlertTriangle className="h-5 w-5 mr-2"/>Rows with Errors</h4><div className="overflow-auto border rounded-md max-h-48"><Table><TableHeader><TableRow><TableHead>Row #</TableHead><TableHead>Barcode</TableHead><TableHead>Error</TableHead></TableRow></TableHeader><TableBody>{validationResult.invalidRows.map(row => (<TableRow key={row.row_number} className="bg-red-50"><TableCell>{row.row_number}</TableCell><TableCell>{row.data.barcode}</TableCell><TableCell className="text-red-600">{row.error}</TableCell></TableRow>))}</TableBody></Table></div></div>)}
          </div>
        );
      case 'committing':
      case 'complete':
        return (
          <div className="text-center p-8">
            {step === 'committing' ? <LoadingSpinner /> : <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />}
            <p className="mt-4 text-lg font-medium">{step === 'committing' ? 'Committing updates...' : 'Update Complete!'}</p>
          </div>
        );
      case 'upload':
      default:
        return (
           <div className="space-y-4">
            <div className="text-sm"><p>Download the template, fill it out with your stock and price updates using the product <span className="font-semibold">barcode</span>, and upload it here.</p><button onClick={handleDownloadTemplate} className="text-purple-600 hover:underline font-medium mt-2">Download inventory update template.</button></div>
            <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer ${isDragActive ? 'border-purple-600 bg-purple-50' : 'border-gray-300 hover:border-gray-400'}`}><input {...getInputProps()} /><UploadCloud className="mx-auto h-12 w-12 text-gray-400" /><p className="mt-2 text-gray-600">Drag & drop a CSV file here, or click to select</p></div>
            {file && (<div className="flex items-center justify-between bg-gray-100 p-2 rounded-md"><div className="flex items-center space-x-2"><FileText className="h-5 w-5 text-gray-500" /><span className="text-sm font-medium">{file.name}</span></div><button onClick={() => setFile(null)} className="p-1 rounded-full hover:bg-gray-200"><X className="h-4 w-4 text-gray-600" /></button></div>)}
          </div>
        );
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Bulk Inventory Update" size="4xl">
      <div>
        {renderContent()}
        <div className="flex justify-end space-x-3 pt-4 mt-6 border-t">
          <Button variant="outline" onClick={handleClose}>{step === 'review' ? 'Cancel' : 'Close'}</Button>
          {step === 'upload' && <Button onClick={handleValidate} disabled={!file || isLoading}>{isLoading ? <LoadingSpinner /> : 'Upload & Validate'}</Button>}
          {step === 'review' && <Button onClick={handleCommit} disabled={isLoading || !validationResult || validationResult.validRows.length === 0}>{isLoading ? <LoadingSpinner/> : `Commit ${validationResult?.validRows.length || 0} Updates`}</Button>}
        </div>
      </div>
    </Modal>
  );
};

export default BulkUpdateModal;