import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';
import { useNotification } from '../../context/NotificationContext';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { UploadCloud, FileText, X } from 'lucide-react';
import LoadingSpinner from '../ui/LoadingSpinner';
import Papa from 'papaparse';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BulkImportModal: React.FC<BulkImportModalProps> = ({ isOpen, onClose }) => {
  const { user } = useUser();
  const { showNotification } = useNotification();
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      if (acceptedFiles[0].type !== 'text/csv') {
        showNotification('Invalid file type. Please upload a CSV file.', 'error');
        return;
      }
      setFile(acceptedFiles[0]);
    }
  }, [showNotification]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: { 'text/csv': ['.csv'] },
  });
  
  const handleDownloadCreationTemplate = () => {
    const templateData = [
      {
        product_name: "Men's V-Neck Tee",
        description: "A comfortable 100% cotton v-neck t-shirt.",
        category_name: "T-Shirts",
        retail_price: 1299.00,
        cost_price: 450.00,
        wholesale_price: 899.00,
        rack: "Aisle 4, Shelf C",
        size: "M",
        color: "Blue",
        sku: "TSHIRT-VNECK-M-BLUE",
        barcode: "123456789012",
        initial_stock: 50,
        low_stock_threshold: 10,
      }
    ];
    const csv = Papa.unparse(templateData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'product_creation_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleValidate = async () => {
    if (!file || !user) return;
    
    setIsLoading(true);
    const reader = new FileReader();
    
    reader.onload = async (event) => {
      const csvData = event.target?.result as string;
      try {
        const { data, error } = await supabase.functions.invoke('bulk-product-validate', {
          body: { csvData, clientId: user.client.id },
        });

        if (error) throw error;
        
        console.log('Validation successful:', data);
        showNotification('File validated! Check console for results.', 'success');
        setFile(null);

      } catch (err: any) {
        showNotification(`Validation failed: ${err.message}`, 'error');
      } finally {
        setIsLoading(false);
      }
    };
    
    reader.readAsText(file);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Bulk Product Import">
      <div className="space-y-4">
        <div className="text-sm">
          <p>Import new products by downloading our template, filling it out, and uploading it here.</p>
          <button onClick={handleDownloadCreationTemplate} className="text-purple-600 hover:underline font-medium mt-2">
            Download product creation template.
          </button>
        </div>
        
        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          ${isDragActive ? 'border-purple-600 bg-purple-50' : 'border-gray-300 hover:border-gray-400'}`}
        >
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
            <button onClick={() => setFile(null)} className="p-1 rounded-full hover:bg-gray-200">
              <X className="h-4 w-4 text-gray-600" />
            </button>
          </div>
        )}

        <Button 
          onClick={handleValidate} 
          disabled={!file || isLoading} 
          className="w-full"
        >
          {isLoading ? <LoadingSpinner /> : 'Upload & Validate'}
        </Button>
      </div>
    </Modal>
  );
};

export default BulkImportModal;