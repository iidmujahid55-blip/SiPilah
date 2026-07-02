import React from 'react';
import { Award, Zap, Trees, ShoppingBag, Eye, Heart } from 'lucide-react';
import Card from './Card';
import Button from './Button';

const RewardCard = ({ reward, userPoints, onRedeem, redeeming = false }) => {
    const { id, title, category, points_required, status } = reward;

    const isComingSoon = status === 'Coming Soon';
    const hasEnoughPoints = userPoints >= points_required;

    const categoryIcons = {
        'Voucher': { icon: Zap, color: 'text-amber-500 bg-amber-50' },
        'Tree': { icon: Trees, color: 'text-green-500 bg-green-50' },
        'Goods': { icon: ShoppingBag, color: 'text-blue-500 bg-blue-50' },
        'Event': { icon: Heart, color: 'text-red-500 bg-red-50' },
        'Membership': { icon: Award, color: 'text-purple-500 bg-purple-50' }
    };

    const catConfig = categoryIcons[category] || { icon: Award, color: 'text-gray-500 bg-gray-50' };
    const Icon = catConfig.icon;

    return (
        <Card className="mb-4 flex flex-col justify-between" padding="p-4.5">
            <div className="flex items-start space-x-3.5">
                <div className={`p-3.5 rounded-2xl flex-shrink-0 ${catConfig.color}`}>
                    <Icon size={24} className="stroke-[2]" />
                </div>
                <div className="flex-1 min-w-0">
                    <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">{category}</span>
                    <h4 className="font-extrabold text-gray-800 text-sm mt-0.5 leading-snug">{title}</h4>
                    <div className="flex items-center space-x-1.5 mt-2">
                        <span className="bg-primary/10 text-primary-dark font-extrabold text-xs px-2.5 py-0.5 rounded-lg border border-primary/20">
                            {points_required} Poin
                        </span>
                        {isComingSoon && (
                            <span className="bg-gray-150 bg-gray-150/80 text-gray-500 font-bold text-[10px] px-2 py-0.5 rounded-lg">
                                Coming Soon
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
                <span className="text-[11px] text-gray-450 text-gray-400 font-medium">
                    {isComingSoon
                        ? 'Segera hadir'
                        : !hasEnoughPoints
                            ? `Butuh ${points_required - userPoints} poin lagi`
                            : 'Poin Anda cukup'}
                </span>
                <Button
                    variant={isComingSoon ? "ghost" : hasEnoughPoints ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => onRedeem(id)}
                    disabled={isComingSoon || !hasEnoughPoints || redeeming}
                    loading={redeeming}
                >
                    {isComingSoon ? 'Segera' : 'Tukar Poin'}
                </Button>
            </div>
        </Card>
    );
};

export default RewardCard;
