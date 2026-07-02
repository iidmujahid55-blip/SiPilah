import React from 'react';
import { Star, MapPin, Clock, Phone, Navigation } from 'lucide-react';
import Card from './Card';
import Button from './Button';

const FacilityCard = ({ facility }) => {
    const {
        name,
        category,
        latitude,
        longitude,
        address,
        open_hour,
        close_hour,
        rating,
        accepted_waste_types,
        phone,
        distance
    } = facility;

    const categoryColors = {
        'Recycling': 'bg-blue-50 text-blue-600 border-blue-100',
        'Waste Bank': 'bg-green-50 text-green-600 border-green-100',
        'Hazardous': 'bg-purple-50 text-purple-600 border-purple-100',
        'Compost': 'bg-amber-50 text-amber-700 border-amber-100'
    };

    const handleDirections = () => {
        const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
        window.open(url, '_blank');
    };

    const handleCall = () => {
        if (phone) {
            window.location.href = `tel:${phone}`;
        }
    };

    // Format hours: 08:30:00 -> 08.30
    const formatTime = (timeStr) => {
        if (!timeStr) return '';
        const parts = timeStr.split(':');
        return `${parts[0]}.${parts[1]}`;
    };

    return (
        <Card className="mb-4">
            <div className="flex justify-between items-start">
                <div>
                    <span className={`inline-block text-[10px] font-bold px-2.5 py-1 rounded-full border mb-2 ${categoryColors[category] || 'bg-gray-50 text-gray-600'}`}>
                        {category}
                    </span>
                    <h3 className="font-extrabold text-gray-800 text-base leading-snug">{name}</h3>
                </div>
                <div className="flex items-center space-x-1 bg-yellow-50 px-2 py-1 rounded-xl text-yellow-600 font-extrabold text-xs">
                    <Star size={12} fill="currentColor" />
                    <span>{parseFloat(rating).toFixed(1)}</span>
                </div>
            </div>

            <div className="mt-3 space-y-2 text-xs text-gray-500 font-medium">
                <div className="flex items-start space-x-2">
                    <MapPin size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                    <span className="leading-relaxed truncate-2-lines">{address}</span>
                </div>

                <div className="flex items-center space-x-2">
                    <Clock size={14} className="text-gray-400 flex-shrink-0" />
                    <span>Buka: {formatTime(open_hour)} - {formatTime(close_hour)}</span>
                    <span className="w-1.5 h-1.5 bg-gray-300 rounded-full mx-1"></span>
                    <span className="font-extrabold text-gray-700">{distance ? `${distance} km` : 'Dekat'}</span>
                </div>
            </div>

            {accepted_waste_types && (
                <div className="mt-4 pt-3 border-t border-gray-50">
                    <span className="block text-[10px] font-bold text-gray-405 text-gray-400 uppercase tracking-widest mb-1.5">Menerima:</span>
                    <div className="flex flex-wrap gap-1.5">
                        {accepted_waste_types.split(',').map((type, i) => (
                            <span key={i} className="text-[10px] bg-gray-105 bg-gray-100 text-gray-600 px-2.5 py-1 rounded-xl font-semibold">
                                {type.trim()}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3.5 pt-3 border-t border-gray-50">
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleDirections}
                    icon={Navigation}
                    fullWidth
                >
                    Rute Jalan
                </Button>
                <Button
                    variant={phone ? "ghost" : "ghost"}
                    size="sm"
                    onClick={handleCall}
                    icon={Phone}
                    disabled={!phone}
                    fullWidth
                    className="border border-gray-25"
                >
                    Hubungi
                </Button>
            </div>
        </Card>
    );
};

export default FacilityCard;
