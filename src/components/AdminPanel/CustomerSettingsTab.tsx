import React, { useState } from 'react';
import { useClientSettings, CustomerType, CustomerTag } from '../../hooks/settings/useClientSettings';
import LoadingSpinner from '../ui/LoadingSpinner';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { Plus, Trash2, X, Check } from 'lucide-react';

// A generic component to manage a list of settings (Types or Tags)
const SettingsManager: React.FC<{
    title: string;
    items: (CustomerType | CustomerTag)[];
    onAdd: (name: string, color?: string) => void;
    onDelete: (id: string) => void;
    isTagManager?: boolean; // Flag to identify if this is for tags
}> = ({ title, items, onAdd, onDelete, isTagManager = false }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [newItemName, setNewItemName] = useState('');
    const [selectedColor, setSelectedColor] = useState('#A0A0A0');

    // A professional color palette for tags
    const colorPalette = [
        '#4299E1', // Blue
        '#48BB78', // Green
        '#F6E05E', // Yellow
        '#F56565', // Red
        '#ED8936', // Orange
        '#9F7AEA', // Purple
        '#ECC94B', // Gold
        '#A0AEC0', // Silver
        '#E5E4E2', // Platinum
        '#B9F2FF', // Diamond
    ];

    const handleAdd = () => {
        if (newItemName.trim()) {
            if (isTagManager) {
                onAdd(newItemName.trim(), selectedColor);
            } else {
                onAdd(newItemName.trim());
            }
            setNewItemName('');
            setIsAdding(false);
            setSelectedColor(colorPalette[0]); // Reset to default color
        }
    };

    const handleCancel = () => {
        setNewItemName('');
        setIsAdding(false);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">{title}</h3>
            <div className="space-y-2">
                {items.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                        <div className="flex items-center gap-3">
                            {'color' in item && <div className="w-5 h-5 rounded-full border" style={{ backgroundColor: item.color }}></div>}
                            <span>{item.name}</span>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)} title={`Delete ${item.name}`}>
                            <Trash2 size={16} className="text-red-500" />
                        </Button>
                    </div>
                ))}
            </div>
            {isAdding ? (
                <div className="mt-4 p-3 border rounded-md bg-gray-50">
                    <Input
                        id={`new-${title}`}
                        placeholder={`New ${title.slice(0, -1)} Name`}
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        autoFocus
                    />
                    {isTagManager && (
                        <div className="mt-3">
                            <label className="text-sm font-medium text-gray-600">Color</label>
                            <div className="flex gap-2 mt-1">
                                {colorPalette.map(color => (
                                    <button
                                        key={color}
                                        type="button"
                                        onClick={() => setSelectedColor(color)}
                                        className={`w-6 h-6 rounded-full border-2 ${selectedColor === color ? 'border-purple-600 ring-2 ring-purple-300' : 'border-transparent'}`}
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="flex items-center gap-2 mt-4">
                        <Button variant="outline" onClick={handleCancel} className="w-full">Cancel</Button>
                        <Button onClick={handleAdd} className="w-full">Save</Button>
                    </div>
                </div>
            ) : (
                <Button onClick={() => setIsAdding(true)} variant="outline" size="sm" icon={<Plus size={16} />} className="mt-4">
                    Add New
                </Button>
            )}
        </div>
    );
};

const CustomerSettingsTab: React.FC = () => {
    const { loading, customerTypes, customerTags, addSetting, deleteSetting } = useClientSettings();

    if (loading) {
        return <div className="p-6 text-center"><LoadingSpinner /></div>;
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <SettingsManager 
                title="Customer Types"
                items={customerTypes}
                onAdd={(name) => addSetting('customer_types', { name })}
                onDelete={(id) => deleteSetting('customer_types', id)}
            />
            <SettingsManager 
                title="Customer Tags"
                items={customerTags}
                onAdd={(name, color) => addSetting('customer_tags', { name, color })}
                onDelete={(id) => deleteSetting('customer_tags', id)}
                isTagManager={true}
            />
        </div>
    );
};

export default CustomerSettingsTab;
