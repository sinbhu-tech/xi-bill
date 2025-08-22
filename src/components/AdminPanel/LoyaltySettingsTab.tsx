import React, { useState, useEffect } from 'react';
import { useClientSettings, LoyaltySettings } from '../../hooks/settings/useClientSettings';
import LoadingSpinner from '../ui/LoadingSpinner';
import Input from '../ui/Input';
import Button from '../ui/Button';

const LoyaltySettingsTab: React.FC = () => {
    const { loading, loyaltySettings, updateLoyaltySettings } = useClientSettings();
    const [formState, setFormState] = useState<LoyaltySettings | null>(null);

    useEffect(() => {
        if (loyaltySettings) setFormState(loyaltySettings);
    }, [loyaltySettings]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormState(prev => prev ? { ...prev, [id]: parseInt(value) || 0 } : null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formState) updateLoyaltySettings(formState);
    };

    if (loading || !formState) {
        return <div className="p-6 text-center"><LoadingSpinner /></div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md max-w-2xl">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Loyalty Program Rules</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Earning Rule</label>
                    <div className="flex items-center gap-2 mt-1 p-3 bg-gray-50 rounded-md">
                        <span>Earn</span>
                        <Input id="reward_points_earned" type="number" value={formState.reward_points_earned} onChange={handleChange} className="w-24" />
                        <span>point(s) for every ₹</span>
                        <Input id="points_earning_threshold" type="number" value={formState.points_earning_threshold} onChange={handleChange} className="w-24" />
                        <span>spent.</span>
                    </div>
                </div>
                <div>
                    <label htmlFor="reward_expiry_months" className="block text-sm font-medium text-gray-700">Points Expiry</label>
                     <div className="flex items-center gap-2 mt-1 p-3 bg-gray-50 rounded-md">
                        <Input id="reward_expiry_months" type="number" value={formState.reward_expiry_months} onChange={handleChange} className="w-24" />
                        <span>months after earning.</span>
                    </div>
                </div>
                <div className="pt-2">
                    <Button type="submit">Save Loyalty Settings</Button>
                </div>
            </form>
        </div>
    );
};

export default LoyaltySettingsTab;
