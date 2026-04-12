import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Phone, User, MapPin, ArrowLeft, CheckCircle, AlertCircle, Clock, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Agency, CallRequest } from '../../types';
import { getAgency, addCall } from '../../utils/storage';
import { setupCall, checkCallStatus, simulateCallCompletion } from '../../utils/api';

export const CallSetup: React.FC = () => {
  const { agencyId } = useParams<{ agencyId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [agency, setAgency] = useState<Agency | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [callId, setCallId] = useState<string | null>(null);
  const [blandCallId, setBlandCallId] = useState<string | null>(null);
  const [callStatus, setCallStatus] = useState<string>('');
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [callCompleted, setCallCompleted] = useState(false);
  const [callInProgress, setCallInProgress] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: user?.name || '',
    phone_number: user?.phone || '',
    address: user?.address || '',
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
        customer_name: user.name,
        phone_number: user.phone || '',
        address: user.address || ''
      }));
    }
  }, [user]);

  // Listen for real-time data updates
  useEffect(() => {
    const handleDataUpdate = (event: any) => {
      console.log('📡 REAL-TIME: Received data update event');
      if (callId) {
        // Check if our call was updated
        const calls = JSON.parse(localStorage.getItem('quotemate_calls') || '[]');
        const updatedCall = calls.find((call: any) => call.id === callId);
        if (updatedCall && updatedCall.call_status === 'completed' && !callCompleted) {
          console.log('📡 REAL-TIME: Call completed detected:', updatedCall);
          setCallStatus('completed');
          setCallCompleted(true);
          setCallInProgress(false);
        }
      }
    };

    // Listen for custom real-time updates
    window.addEventListener('quotemate-data-update', handleDataUpdate);
    window.addEventListener('storage', handleDataUpdate);
    
    return () => {
      window.removeEventListener('quotemate-data-update', handleDataUpdate);
      window.removeEventListener('storage', handleDataUpdate);
    };
  }, [callId, callCompleted]);

  const validatePhoneNumber = (phone: string): boolean => {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 10;
  };

  const formatPhoneNumber = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `+1${cleaned}`;
    } else if (cleaned.length === 11 && cleaned.startsWith('1')) {
      return `+${cleaned}`;
    }
    return phone;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agency || !agencyId || !user) return;

    if (!validatePhoneNumber(formData.phone_number)) {
      setError('Please enter a valid phone number (at least 10 digits)');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const callRequest: CallRequest = {
        ...formData,
        phone_number: formatPhoneNumber(formData.phone_number),
        agency_id: agencyId
      };

      console.log('🚀 INITIATING: Call setup for:', callRequest);

      const response = await setupCall(callRequest, agency);
      console.log('🚀 RESPONSE: Call setup response:', response);
      
      // Create initial call record - STARTS WITH ZERO VALUES
      const savedCall = addCall({
        agency_id: agencyId,
        customer_id: user.id,
        customer_name: formData.customer_name,
        phone_number: callRequest.phone_number,
        address: formData.address,
        service_requested: formData.service_type || 'General Inquiry',
        initial_price: agency.min_price,
        final_price: 0, // CRITICAL: Start with 0 until call completes
        negotiation_history: [],
        call_status: 'pending', // CRITICAL: Start as pending
        agency_name: agency.agency_name,
        lead_quality: 'warm',
        bland_call_id: response.call_id
      });

      setCallId(savedCall.id);
      setBlandCallId(response.call_id);
      setSuccess(true);
      setCallStatus('initiated');
      setCallInProgress(true);
      
      console.log('✅ CREATED: Initial call record:', savedCall);
      
    } catch (error) {
      console.error('❌ ERROR: Call setup failed:', error);
      
      if (error instanceof Error) {
        if (error.message.includes('API key')) {
          setError('Bland AI is not configured. Please contact support to enable phone calls.');
        } else {
          setError(`Failed to initiate call: ${error.message}`);
        }
      } else {
        setError('There was an error setting up your call. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCheckStatus = async () => {
    if (!blandCallId) return;
    
    setCheckingStatus(true);
    try {
      const status = await checkCallStatus(blandCallId);
      console.log('📊 STATUS CHECK: Call status response:', status);
      
      setCallStatus(status.status || 'unknown');
      
      if (status.status === 'completed' || status.status === 'ended') {
        console.log('📊 STATUS CHECK: Call completed, processing data...');
        // The processCallCompletion function will handle the real-time update
        setCallCompleted(true);
        setCallInProgress(false);
      } else if (status.status === 'in-progress' || status.status === 'active') {
        setCallInProgress(true);
      }
    } catch (error) {
      console.error('❌ STATUS CHECK: Error:', error);
      setError('Failed to check call status. Please try again.');
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleSimulateCompletion = () => {
    if (!callId || !agencyId) return;
    
    console.log('🎭 DEMO: Manually triggering call completion simulation...');
    const result = simulateCallCompletion(callId, agencyId);
    
    if (result) {
      console.log('🎭 DEMO: Simulation successful, data updated:', result);
      setCallStatus('completed');
      setCallCompleted(true);
      setCallInProgress(false);
    } else {
      console.error('🎭 DEMO: Simulation failed');
      setError('Failed to simulate call completion');
    }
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

  if (success) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Call Initiated!</h2>
          <p className="text-slate-600 mb-6">
            Our AI agent will call you shortly at {formData.phone_number} to discuss your needs with {agency.agency_name}.
          </p>
          
          {/* Real-Time Call Status Tracking */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-blue-800">Call Status:</span>
              <div className="flex items-center space-x-2">
                <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                  callCompleted ? 'bg-green-100 text-green-800' :
                  callInProgress ? 'bg-blue-100 text-blue-800' :
                  callStatus === 'failed' ? 'bg-red-100 text-red-800' : 
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {callCompleted ? '✅ Completed' : 
                   callInProgress ? '📞 In Progress' :
                   callStatus === 'failed' ? '❌ Failed' : 
                   '⏳ Waiting for call...'}
                </span>
                {checkingStatus && <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />}
              </div>
            </div>
            
            <div className="space-y-2">
              <button
                onClick={handleCheckStatus}
                disabled={checkingStatus || callCompleted}
                className="w-full bg-blue-100 hover:bg-blue-200 text-blue-800 py-2 px-4 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
              >
                {checkingStatus ? 'Checking...' : 'Check Call Status'}
              </button>
              
              {/* Demo simulation button - only show if call hasn't completed */}
              {!callCompleted && (
                <button
                  onClick={handleSimulateCompletion}
                  className="w-full bg-green-100 hover:bg-green-200 text-green-800 py-2 px-4 rounded-lg text-sm font-medium transition-colors"
                >
                  🎭 Complete Call (Demo)
                </button>
              )}
            </div>
          </div>
          
          {/* Show completion confirmation only after call is completed */}
          {callCompleted && (
            <div className="bg-green-50 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-green-800 mb-2">🎉 Call Completed Successfully!</h3>
              <p className="text-sm text-green-700">
                Your call data has been processed and updated in real-time. 
                Check your dashboard to see the final pricing, scheduling details, and service information!
              </p>
            </div>
          )}
          
          {/* Call information */}
          {callId && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-800 mb-2">
                <strong>Call Reference:</strong> #{callId}
              </p>
              <p className="text-sm text-gray-800">
                <strong>What happens during the call:</strong><br />
                • AI agent introduces themselves professionally<br />
                • Discusses your specific service needs<br />
                • Provides instant pricing based on requirements<br />
                • Negotiates the best deal for you<br />
                • Collects scheduling preferences<br />
                • Confirms all details and creates booking<br />
                • Data updates in real-time across all dashboards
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
              Back to Services
            </button>
          </div>
        </div>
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
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <h1 className="text-2xl font-bold mb-2">{agency.agency_name}</h1>
          <p className="opacity-90 mb-4">{agency.category} Services</p>
          <div className="flex flex-wrap gap-2">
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
          <h2 className="text-xl font-bold text-slate-800 mb-4">
            Set Up Your AI Call
          </h2>
          <p className="text-slate-600 mb-6">
            Fill in your details below and our AI agent will call you to discuss your needs and provide an instant quote.
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-medium text-red-800">Call Setup Failed</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <User className="inline h-4 w-4 mr-2" />
                Your Name *
              </label>
              <input
                type="text"
                required
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <Phone className="inline h-4 w-4 mr-2" />
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={formData.phone_number}
                onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="+1 (555) 123-4567"
              />
              <p className="text-xs text-slate-500 mt-1">
                Include country code (e.g., +1 for US numbers)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Service Type
              </label>
              <select
                value={formData.service_type}
                onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select a service (optional)</option>
                {agency.service_types.map((service, index) => (
                  <option key={index} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <MapPin className="inline h-4 w-4 mr-2" />
                Service Address (Optional)
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="123 Main St, City, State 12345"
              />
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="font-medium text-yellow-800 mb-2">💰 Pricing Information</h3>
              <p className="text-sm text-yellow-700">{agency.pricing_rules}</p>
              <p className="text-sm text-yellow-700 mt-2">
                <strong>Price range:</strong> ${agency.min_price} - ${agency.max_price}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-800 mb-2">🤖 AI Call Process</h3>
              <div className="text-sm text-blue-700 space-y-1">
                <p>1. AI agent calls you within 30 seconds</p>
                <p>2. Discusses your specific service needs</p>
                <p>3. Provides instant pricing and negotiates</p>
                <p>4. Collects scheduling preferences</p>
                <p>5. Confirms all details and creates booking</p>
                <p>6. Data updates in real-time across dashboards</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-lg font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Initiating call...</span>
                </>
              ) : (
                <>
                  <Phone className="h-5 w-5" />
                  <span>Call Me Now</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};