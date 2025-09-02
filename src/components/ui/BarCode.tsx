import React, { useRef, useEffect } from 'react';
import JsBarcode from 'jsbarcode';

interface BarcodeProps {
  value: string;
  width?: number;
  height?: number;
  fontSize?: number;
}

const Barcode: React.FC<BarcodeProps> = ({ value, width = 1.5, height = 40, fontSize = 14 }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (svgRef.current && value) {
      try {
        JsBarcode(svgRef.current, value, {
          format: 'CODE128', // We standardize on Code 128 for all generated barcodes
          width: width,
          height: height,
          fontSize: fontSize,
          margin: 0,
        });
      } catch (e) {
        console.error('JsBarcode error:', e);
      }
    }
  }, [value, width, height, fontSize]);

  return <svg ref={svgRef} />;
};

export default Barcode;