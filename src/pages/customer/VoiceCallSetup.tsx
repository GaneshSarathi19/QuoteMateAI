import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mic, Volume2, Zap } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Agency } from '../../types';
import { getAgency, addCall } from '../../utils/storage';
import { VoiceNegotiationInterface } from '../../components/VoiceNegotiationInterface';
import { VoiceNegotiationSession } from '../../utils/elevenlabs';

export const VoiceCallSetup: React.FC = () => {
  const { agencyId } = useParams<{ agencyId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [agency, setAgency] = useState<Agency | null>(null);
  const [callId, setCallId] = useState<string | null>(null);
  const [showVoiceInterface, setShowVoiceInterface] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [completedSession, setCompletedSession] = useState<VoiceNegotiationSession | null>(null);
  const [formData, setFormData] = useState({
    customer_name: user?.name || '',
    service_type: ''
  });

  useEffect(() => {
    if (agencyId) {
      const foundAgency = getAgency(agencyId);
      setAgency(foundAgency || null);
    }
  }, [agencyId]);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        customer_name: user.name
      }));
    }
  }, [user]);

  const handleStartVoiceNegotiation = () => {
    if (!agency || !agencyId || !user) return;

    // Create initial call record for tracking
    const savedCall = addCall({
      agency_id: agencyId,
      customer_id: user.id,
      customer_name: formData.customer_name,
      phone_number: user.phone || '',
      address: user.address || '',
      service_requested: formData.service_type || 'General Service',
      initial_price: agency.min_price,
      final_price: 0, // Will be updated by voice negotiation
      negotiation_history: [],
      call_status: 'pending',
      agency_name: agency.agency_name,
      lead_quality: 'warm'
    });

    setCallId(savedCall.id);
    setShowVoiceInterface(true);
    
    console.log('🎤 VOICE NEGOTIATION: Started for agency:', agency.agency_name);
  };

  const handleSessionComplete = (session: VoiceNegotiationSession) => {
    setCompletedSession(session);
    setSessionCompleted(true);
    
    console.log('✅ VOICE SESSION: Completed with status:', session.status);
  };

  if (!agency) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Agency Not Found</h2>
        <button
          onClick={() => navigate('/services')}
          className="text-blue-600 hover:text-blue-800"
        >
          ← Back to Services
        </button>
      </div>
    );
  }

  if (sessionCompleted && completedSession) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <div className={`h-20 w-20 mx-auto mb-6 rounded-full flex items-center justify-center ${
            completedSession.status === 'confirmed' 
              ? 'bg-green-100 text-green-600' 
              : 'bg-red-100 text-red-600'
          }`}>
            <div className="text-3xl">
              {completedSession.status === 'confirmed' ? '🎉' : '😔'}
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-slate-800 mb-4">
            {completedSession.status === 'confirmed' 
              ? 'Deal Confirmed!' 
              : 'Negotiation Complete'}
          </h2>
          
          {completedSession.status === 'confirmed' ? (
            <div>
              <p className="text-slate-600 mb-6">
                🎊 Congratulations! You've successfully negotiated a deal with {agency.agency_name} through voice AI.
              </p>
              <div className="bg-green-50 rounded-lg p-6 mb-6 border border-green-200">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Service:</span>
                    <span className="font-medium text-slate-800">{completedSession.service_type}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Final Price:</span>
                    <span className="font-bold text-green-600 text-xl">${completedSession.current_offer}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Agency:</span>
                    <span className="font-medium text-slate-800">{agency.agency_name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Negotiation Steps:</span>
                    <span className="font-medium text-slate-800">{completedSession.negotiation_steps.length}</span>
                  </div>
                </div>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 mb-6 border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">✅ What happens next:</h4>
                <div className="text-sm text-blue-700 space-y-1 text-left">
                  <p>• Service automatically scheduled in your dashboard</p>
                  <p>• Agency notified of confirmed booking</p>
                  <p>• Real-time updates across all dashboards</p>
                  <p>• Booking confirmation details available</p>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-slate-600 mb-6">
                We weren't able to reach an agreement this time. Your offer was below the agency's minimum service rate.
              </p>
              <div className="bg-red-50 rounded-lg p-6 mb-6 border border-red-200">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Your Final Offer:</span>
                    <span className="font-medium text-slate-800">${completedSession.current_offer}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Agency Minimum:</span>
                    <span className="font-medium text-slate-800">${completedSession.agency_min_price}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Difference:</span>
                    <span className="font-medium text-red-600">
                      ${completedSession.agency_min_price - completedSession.current_offer} short
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-500 mb-6">
                💡 Try other agencies with different pricing or contact this agency directly for special arrangements.
              </p>
            </div>
          )}
          
          <div className="space-y-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:shadow-lg transition-all duration-200"
            >
              View Dashboard
            </button>
            <button
              onClick={() => navigate('/services')}
              className="w-full bg-slate-100 text-slate-700 py-3 px-4 rounded-lg font-medium hover:bg-slate-200 transition-colors"
            >
              Browse More Services
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showVoiceInterface && callId) {
    return (
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/services')}
          className="flex items-center text-slate-600 hover:text-slate-800 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Services
        </button>

        <VoiceNegotiationInterface
          agency={agency}
          customerName={formData.customer_name}
          serviceName={formData.service_type || 'General Service'}
          callId={callId}
          customerId={user?.id || ''}
          onSessionComplete={handleSessionComplete}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => navigate('/services')}
        className="flex items-center text-slate-600 hover:text-slate-800 mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Services
      </button>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6">
          <div className="flex items-center space-x-4">
            <div className="bg-white/20 p-3 rounded-full">
              <Mic className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold mb-1">{agency.agency_name}</h1>
              <p className="opacity-90">{agency.category} Services - Voice AI Negotiation</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {agency.service_types.map((service, index) => (
              <span
                key={index}
                className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm"
              >
                {service}
              </span>
            ))}
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-800 mb-2">
              🎤 Real-Time Voice Negotiation
            </h2>
            <p className="text-slate-600">
              Experience cutting-edge voice AI negotiation powered by ElevenLabs. Speak naturally and negotiate the best price in real-time.
            </p>
          </div>

          {/* ElevenLabs Features Showcase */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div className="flex items-center space-x-2 mb-2">
                <Mic className="h-5 w-5 text-blue-600" />
                <h3 className="font-medium text-blue-800">Speech-to-Text</h3>
              </div>
              <p className="text-sm text-blue-700">
                Real-time transcription of your voice with advanced price detection
              </p>
            </div>
            
            <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
              <div className="flex items-center space-x-2 mb-2">
                <Volume2 className="h-5 w-5 text-purple-600" />
                <h3 className="font-medium text-purple-800">Voice Synthesis</h3>
              </div>
              <p className="text-sm text-purple-700">
                Natural AI agent responses with professional voice quality
              </p>
            </div>
            
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="flex items-center space-x-2 mb-2">
                <Zap className="h-5 w-5 text-green-600" />
                <h3 className="font-medium text-green-800">Real-Time Updates</h3>
              </div>
              <p className="text-sm text-green-700">
                Instant dashboard updates as negotiation progresses
              </p>
            </div>
          </div>

          <form className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Service Type *
              </label>
              <select
                required
                value={formData.service_type}
                onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">Select a service</option>
                {agency.service_types.map((service, index) => (
                  <option key={index} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="font-medium text-yellow-800 mb-2">💰 Pricing Information</h3>
              <p className="text-sm text-yellow-700 mb-2">{agency.pricing_rules}</p>
              <div className="flex justify-between text-sm">
                <span className="text-yellow-700">
                  <strong>Minimum:</strong> ${agency.min_price}
                </span>
                <span className="text-yellow-700">
                  <strong>Maximum:</strong> ${agency.max_price}
                </span>
              </div>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h3 className="font-medium text-purple-800 mb-2">🎯 How Voice Negotiation Works</h3>
              <div className="text-sm text-purple-700 space-y-2">
                <div className="flex items-start space-x-2">
                  <span className="font-medium">1.</span>
                  <span>AI agent greets you and quotes starting price</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="font-medium">2.</span>
                  <span>You speak your desired price naturally</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="font-medium">3.</span>
                  <span>AI negotiates in real-time within agency limits</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="font-medium">4.</span>
                  <span>Deal confirmed or politely declined instantly</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="font-medium">5.</span>
                  <span>Dashboard updates automatically with results</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartVoiceNegotiation}
              disabled={!formData.customer_name || !formData.service_type}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-6 rounded-lg font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3"
            >
              <Mic className="h-5 w-5" />
              <span>Start Voice Negotiation</span>
              <Zap className="h-5 w-5" />
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-slate-500">
              Powered by ElevenLabs AI • Real-time speech processing • Professional voice synthesis
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};