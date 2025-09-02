import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Product, ProductVariant } from '../../types/common';
import { useUser } from '../../context/UserContext';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import StandardLabelTemplate from './print-templates/StandardLabel';
// Import other templates here if you create them
// import JewelryLabelTemplate from './print-templates/JewelryLabel';

interface BarcodePrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  variant: ProductVariant;
}

const BarcodePrintModal: React.FC<BarcodePrintModalProps> = ({ isOpen, onClose, product, variant }) => {
  const { client } = useUser();
  const componentRef = useRef<HTMLDivElement>(null); // This ref will point to our label component

  // The hook now correctly targets the component via its ref
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    // This CSS ensures the print dialog respects the label size
    pageStyle: `@page { size: auto; margin: 4mm; } @media print { body { -webkit-print-color-adjust: exact; } }`,
  });

  // This function dynamically selects and renders the correct template
  const renderTemplate = () => {
    const templateIdentifier = client?.print_template?.identifier;

    switch (templateIdentifier) {
      // Add more cases here for future templates
      // case 'jewelry_dumbbell':
      //   return <JewelryLabelTemplate ref={componentRef} product={product} variant={variant} />;
      
      case 'standard_50x25':
      default:
        // We render the template and attach the ref directly to it
        return <StandardLabelTemplate ref={componentRef} product={product} variant={variant} />;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Print Barcode Label">
      <div className="flex flex-col items-center space-y-6">
        <p className="text-sm text-gray-600">
          Previewing with the "{client?.print_template?.name || 'Standard'}" template.
        </p>
        
        {/* The single, visible label component for both preview and printing */}
        <div className="p-4 bg-gray-100 rounded-md">
          {renderTemplate()}
        </div>
        
        <div className="flex justify-end w-full space-x-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>Close</Button>
          {/* The print button now correctly triggers the hook */}
          <Button onClick={handlePrint}>Print</Button>
        </div>
      </div>
    </Modal>
  );
};

export default BarcodePrintModal;