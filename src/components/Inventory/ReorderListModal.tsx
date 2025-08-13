import React from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useReorder } from '../../context/ReorderContext';
import { exportToCsv } from '../../utils/exportToCsv';
import { Trash2, Download } from 'lucide-react';

interface ReorderListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ReorderListModal: React.FC<ReorderListModalProps> = ({ isOpen, onClose }) => {
  const { reorderList, removeItem, clearList } = useReorder();

  const handleExport = () => {
    const dataToExport = reorderList.map(item => ({
      SKU: item.sku,
      Size: item.size,
      Color: item.color,
      Current_Stock: item.stock,
      Low_Stock_Threshold: item.low_stock_threshold,
    }));
    exportToCsv({ filename: 'reorder-list', data: dataToExport });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Reorder List" size="2xl">
      <div className="space-y-4">
        {reorderList.length > 0 ? (
          <div className="overflow-auto border rounded-md" style={{ maxHeight: '400px' }}>
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  <th className="p-2 text-left">SKU</th>
                  <th className="p-2 text-left">Size / Color</th>
                  <th className="p-2 text-left">Current Stock</th>
                  <th className="p-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reorderList.map(item => (
                  <tr key={item.id}>
                    <td className="p-2 font-medium">{item.sku}</td>
                    <td className="p-2">{item.size} / {item.color}</td>
                    <td className="p-2">{item.stock}</td>
                    <td className="p-2">
                      <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)} title="Remove Item">
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-gray-500 py-8">Your reorder list is empty.</p>
        )}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button variant="danger" onClick={clearList} disabled={reorderList.length === 0}>Clear List</Button>
          <Button variant="primary" onClick={handleExport} disabled={reorderList.length === 0} icon={<Download className="h-4 w-4"/>}>
            Export to CSV
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ReorderListModal;