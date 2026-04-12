import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Star, MapPin, Mic, Zap } from 'lucide-react';
import { Agency } from '../types';

interface AgencyCardProps {
  agency: Agency;
}

export const AgencyCard: React.FC<AgencyCardProps> = ({ agency }) => {
  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-slate-200">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-800 mb-1">{agency.agency_name}</h3>
            <span className="inline-block bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
              {agency.category}
            </span>
          </div>
          <div className="flex items-center text-yellow-500">
            <Star className="h-4 w-4 fill-current" />
            <span className="text-sm text-slate-600 ml-1">4.8</span>
          </div>
        </div>
        
        <div className="mb-4">
          <h4 className="text-sm font-medium text-slate-700 mb-2">Services:</h4>
          <div className="flex flex-wrap gap-2">
            {agency.service_types.map((service, index) => (
              <span
                key={index}
                className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-md"
              >
                {service}
              </span>
            ))}
          </div>
        </div>
        
        <div className="mb-6">
          <p className="text-sm text-slate-600">
            Starting from <span className="font-semibold text-green-600">${agency.min_price}</span>
          </p>
        </div>
        
        <div className="space-y-3">
          {/* Voice Negotiation Button - Primary with ElevenLabs branding */}
          <Link
            to={`/voice-call/${agency.id}`}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-4 rounded-lg font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center justify-center space-x-2 relative overflow-hidden"
          >
            <Mic className="h-4 w-4" />
            <span>Voice AI Negotiation</span>
            <Zap className="h-3 w-3 opacity-75" />
            <div className="absolute top-0 right-0 bg-white/20 text-xs px-2 py-1 rounded-bl-lg">
              ElevenLabs
            </div>
          </Link>
          
          {/* Traditional Call Button - Secondary */}
          <Link
            to={`/call-setup/${agency.id}`}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 px-4 rounded-lg font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center justify-center space-x-2 opacity-90"
          >
            <Phone className="h-4 w-4" />
            <span>Traditional Call</span>
          </Link>
        </div>
        
        {/* Voice AI Features Badge */}
        <div className="mt-4 bg-purple-50 rounded-lg p-3 border border-purple-200">
          <div className="flex items-center space-x-2 mb-1">
            <Mic className="h-3 w-3 text-purple-600" />
            <span className="text-xs font-medium text-purple-800">Voice AI Features</span>
          </div>
          <div className="text-xs text-purple-700 space-y-1">
            <p>• Real-time speech-to-text</p>
            <p>• Natural voice responses</p>
            <p>• Instant price negotiation</p>
          </div>
        </div>
      </div>
    </div>
  );
};