import React, { useRef } from 'react';
import { Product, ProductVariant } from '../../types/common';
import { useUser } from '../../context/UserContext';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import StandardLabelTemplate from './print-templates/StandardLabel';

interface BarcodePrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  variant: ProductVariant;
}

const BarcodePrintModal: React.FC<BarcodePrintModalProps> = ({ isOpen, onClose, product, variant }) => {
  const { client } = useUser();
  const componentRef = useRef<HTMLDivElement>(null); // We still need the ref

  // NEW: Manual print handler
  const handlePrint = () => {
    const nodeToPrint = componentRef.current;
    if (nodeToPrint) {
      const newWindow = window.open('', '_blank', 'width=400,height=300');
      
      if (newWindow) {
        // Copy all stylesheets from the main document to the new window
        document.head.querySelectorAll('style, link[rel="stylesheet"]').forEach(style => {
          newWindow.document.head.appendChild(style.cloneNode(true));
        });

        // Set the body content of the new window
        newWindow.document.body.innerHTML = nodeToPrint.outerHTML;
        
        // Use a timeout to ensure all content and styles are loaded before printing
        setTimeout(() => {
          newWindow.print();
          newWindow.close();
        }, 500); // A 500ms delay is robust
      } else {
        alert('Popup blocked! Please allow popups for this site to print.');
      }
    }
  };

  const renderTemplate = (ref?: React.Ref<HTMLDivElement>) => {
    const templateIdentifier = client?.print_template?.identifier;

    switch (templateIdentifier) {
      case 'standard_50x25':
      default:
        return <StandardLabelTemplate ref={ref} product={product} variant={variant} />;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Print Barcode Label">
      <div className="flex flex-col items-center space-y-6">
        <p className="text-sm text-gray-600">
          Previewing with the "{client?.print_template?.name || 'Standard'}" template.
        </p>
        
        {/* The visible preview component. We attach the ref here. */}
        <div className="p-4 bg-gray-100 rounded-md">
          {renderTemplate(componentRef)}
        </div>
        
        <div className="flex justify-end w-full space-x-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={handlePrint}>Print</Button>
        </div>
      </div>
    </Modal>
  );
};

export default BarcodePrintModal;