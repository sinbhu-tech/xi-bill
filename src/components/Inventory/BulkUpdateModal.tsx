import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { supabase } from '../../lib/supabase';
import { useClientData } from '../../hooks/common/useClientData';
import { useNotification } from '../../context/NotificationContext';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { UploadCloud, FileText, X, AlertTriangle, CheckCircle } from 'lucide-react';
import LoadingSpinner from '../ui/LoadingSpinner';
import Papa from 'papaparse';

interface BulkUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownloadTemplate: () => void;
}

// Define types for our validation results
interface ValidatedRow {
  sku: string;
  adjustment_quantity?: number;
  cost_price?: number;
  retail_price?: number;
  wholesale_price?: number;
  rack?: string;
  notes?: string;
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

const BulkUpdateModal: React.FC<BulkUpdateModalProps> = ({ isOpen, onClose, onDownloadTemplate }) => {
  const { clientId } = useClientData();
  const { showNotification } = useNotification();
  
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      if (selectedFile.type !== 'text/csv') {
        showNotification('Invalid file type. Please upload a CSV file.', 'error');
        return;
      }
      setFile(selectedFile);
    }
  }, [showNotification]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: { 'text/csv': ['.csv'] },
  });

  const handleValidate = async () => {
    if (!file) return;
    
    setIsLoading(true);
    const reader = new FileReader();
    
    reader.onload = async (event) => {
      const csvData = event.target?.result as string;
      try {
        const { data, error } = await supabase.functions.invoke('bulk-inventory-validate', {
          body: { csvData, clientId },
        });

        if (error) throw error;
        
        setValidationResult(data);
        showNotification('Validation complete.', 'success');
      } catch (err: any) {
        showNotification(`Validation failed: ${err.message}`, 'error');
      } finally {
        setIsLoading(false);
      }
    };
    
    reader.readAsText(file);
  };

   const handleCommit = async () => {
    if (!validationResult || validationResult.validRows.length === 0) return;

    setIsLoading(true);
    try {
      const { error } = await supabase.functions.invoke('bulk-inventory-commit', {
        body: {
          validRows: validationResult.validRows,
          clientId: clientId,
        },
      });

      if (error) throw error;

      showNotification('Bulk update committed successfully!', 'success');
      onClose(); // Close the modal on success
      
    } catch (err: any) {
      showNotification(`Commit failed: ${err.message}`, 'error');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadErrors = () => {
    if (!validationResult || validationResult.invalidRows.length === 0) return;

    const errorData = validationResult.invalidRows.map(row => ({
      ...row.data,
      error_message: row.error,
    }));
    
    const csv = Papa.unparse(errorData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'import_errors.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleStartOver = () => {
    setFile(null);
    setValidationResult(null);
  };
  
  const renderUploader = () => (
    <div className="space-y-4">
      <div className="text-sm">
        <p>Update your inventory in three easy steps:</p>
        <ol className="list-decimal list-inside my-2">
          <li>Download the template file.</li>
          <li>Fill it out with your stock and price updates.</li>
          <li>Upload the completed file here to review and commit.</li>
        </ol>
        <button onClick={onDownloadTemplate} className="text-purple-600 hover:underline font-medium">
          Click here to download the template.
        </button>
      </div>
      <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer ${isDragActive ? 'border-purple-600 bg-purple-50' : 'border-gray-300 hover:border-gray-400'}`}>
        <input {...getInputProps()} />
        <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-2 text-gray-600">Drag & drop a CSV file here, or click to select</p>
      </div>
      {file && (
        <div className="flex items-center justify-between bg-gray-100 p-2 rounded-md">
          <div className="flex items-center space-x-2">
            <FileText className="h-5 w-5 text-gray-500" />
            <span className="text-sm font-medium">{file.name}</span>
          </div>
          <button onClick={() => setFile(null)} className="p-1 rounded-full hover:bg-gray-200"><X className="h-4 w-4 text-gray-600" /></button>
        </div>
      )}
      <Button onClick={handleValidate} disabled={!file || isLoading} className="w-full">
        {isLoading ? <LoadingSpinner /> : 'Upload & Validate File'}
      </Button>
    </div>
  );

  

  const renderReview = () => (
    <div className="space-y-6">
      <div className="text-center p-4 bg-gray-50 rounded-md">
        <h3 className="text-lg font-semibold">Validation Complete</h3>
        <p>Found <strong className="text-green-600">{validationResult?.validRows.length} valid rows</strong> and <strong className="text-red-600">{validationResult?.invalidRows.length} rows with errors</strong>.</p>
      </div>

      {validationResult?.invalidRows.length > 0 && (
        <div>
          <h4 className="font-semibold text-red-700 mb-2 flex items-center"><AlertTriangle className="h-5 w-5 mr-2"/>Items with Errors</h4>
          <div className="overflow-auto border rounded-md" style={{maxHeight: '200px'}}>
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 sticky top-0"><tr><th className="p-2 text-left">Row</th><th className="p-2 text-left">SKU</th><th className="p-2 text-left">Error</th></tr></thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {validationResult.invalidRows.map(row => (
                  <tr key={row.row_number}>
                    <td className="p-2">{row.row_number}</td>
                    <td className="p-2">{row.data.sku}</td>
                    <td className="p-2 text-red-600">{row.error}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {validationResult?.validRows.length > 0 && (
        <div>
          <h4 className="font-semibold text-green-700 mb-2 flex items-center"><CheckCircle className="h-5 w-5 mr-2"/>Ready to Import</h4>
          <div className="overflow-auto border rounded-md" style={{maxHeight: '200px'}}>
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 sticky top-0"><tr><th className="p-2 text-left">SKU</th><th className="p-2 text-left">Quantity</th><th className="p-2 text-left">New Retail Price</th></tr></thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {validationResult.validRows.map(row => (
                  <tr key={row.sku}>
                    <td className="p-2">{row.sku}</td>
                    <td className="p-2">{row.adjustment_quantity || 'N/A'}</td>
                    <td className="p-2">{row.retail_price ? `₹${row.retail_price.toFixed(2)}` : 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="flex justify-end space-x-3 pt-4 border-t">
        <Button variant="secondary" onClick={handleStartOver}>Start Over</Button>
        {validationResult?.invalidRows.length > 0 && (
          <Button variant="outline" onClick={handleDownloadErrors}>Download Errors</Button>
        )}
        <Button 
          variant="primary" 
          onClick={handleCommit} 
          disabled={!validationResult || validationResult.validRows.length === 0}
        >
          Commit {validationResult?.validRows.length || 0} Changes
        </Button>
      </div>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Bulk Inventory Update" size="2xl">
      {isLoading ? <div className="flex justify-center p-8"><LoadingSpinner /></div> : (validationResult ? renderReview() : renderUploader())}
    </Modal>
  );
};

export default BulkUpdateModal;