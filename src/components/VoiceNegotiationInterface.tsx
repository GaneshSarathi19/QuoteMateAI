import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Phone, CheckCircle, XCircle, Loader } from 'lucide-react';
import { Agency } from '../types';
import {
  VoiceNegotiationSession,
  VoiceConversationManager,
  generateInitialGreeting,
  generateAgentVoiceResponse,
  playAudioBlob,
  recordAudio,
  saveNegotiationSession,
  updateCallWithVoiceResults
} from '../utils/elevenlabs';

interface VoiceNegotiationInterfaceProps {
  agency: Agency;
  customerName: string;
  serviceName: string;
  callId: string;
  customerId: string;
  onSessionComplete: (session: VoiceNegotiationSession) => void;
}

export const VoiceNegotiationInterface: React.FC<VoiceNegotiationInterfaceProps> = ({
  agency,
  customerName,
  serviceName,
  callId,
  customerId,
  onSessionComplete
}) => {
  const [session, setSession] = useState<VoiceNegotiationSession | null>(null);
  const [conversationManager, setConversationManager] = useState<VoiceConversationManager | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentStatus, setCurrentStatus] = useState<string>('Ready to start');
  
  const recorderRef = useRef<any>(null);
  const conversationRef = useRef<HTMLDivElement>(null);
  const autoStartRef = useRef<boolean>(false);

  // Initialize voice negotiation session automatically
  useEffect(() => {
    if (!autoStartRef.current) {
      autoStartRef.current = true;
      initializeSession();
    }
  }, []);

  // Auto-scroll conversation
  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [session?.conversation_transcript]);

  // Real-time session updates
  const handleSessionUpdate = (updatedSession: VoiceNegotiationSession) => {
    setSession(updatedSession);
    
    // Check if session is complete
    if (updatedSession.status === 'confirmed' || updatedSession.status === 'rejected') {
      updateCallWithVoiceResults(callId, updatedSession);
      onSessionComplete(updatedSession);
    }
  };

  // Initialize voice negotiation session
  const initializeSession = async () => {
    try {
      setCurrentStatus('Initializing AI agent...');
      
      const basePrice = agency.min_price + Math.floor((agency.max_price - agency.min_price) * 0.7);
      
      const newSession: VoiceNegotiationSession = {
        id: `voice_${Date.now()}`,
        agency_id: agency.id,
        customer_id: customerId,
        customer_name: customerName,
        service_type: serviceName,
        agency_base_price: basePrice,
        agency_min_price: agency.min_price,
        current_offer: 0,
        negotiation_steps: [],
        status: 'active',
        conversation_transcript: [],
        audio_recordings: [],
        started_at: new Date().toISOString(),
        real_time_updates: true
      };

      setSession(newSession);
      
      // Create conversation manager
      const manager = new VoiceConversationManager(newSession, handleSessionUpdate);
      setConversationManager(manager);

      setCurrentStatus('AI agent speaking...');
      setIsPlaying(true);

      // Generate and play initial greeting
      const greeting = generateInitialGreeting(
        customerName,
        agency.agency_name,
        serviceName,
        basePrice
      );

      const audioBlob = await generateAgentVoiceResponse(greeting);
      
      // Update session with greeting
      const greetingSession = {
        ...newSession,
        conversation_transcript: [`Agent: ${greeting}`],
        negotiation_steps: [{
          timestamp: new Date().toISOString(),
          speaker: 'agent' as const,
          text: greeting,
          action: 'offer' as const,
          price_mentioned: basePrice
        }]
      };
      
      setSession(greetingSession);
      saveNegotiationSession(greetingSession);
      
      // Play greeting
      await playAudioBlob(audioBlob);
      
      setIsPlaying(false);
      setSessionStarted(true);
      setCurrentStatus('Your turn - speak your offer');
      
      // Automatically start recording after greeting
      setTimeout(() => {
        startRecording();
      }, 1000);
      
      console.log('🎤 VOICE SESSION: Initialized and greeting played');
    } catch (error) {
      console.error('❌ SESSION INIT ERROR:', error);
      setError('Failed to initialize voice session. Please refresh and try again.');
      setIsPlaying(false);
    }
  };

  // Start recording customer audio
  const startRecording = async () => {
    try {
      if (!conversationManager || session?.status !== 'active') return;
      
      const recorder = await recordAudio();
      recorderRef.current = recorder;
      
      recorder.start();
      setIsRecording(true);
      setError(null);
      setCurrentStatus('Listening... speak your price offer');
      
      console.log('🎤 RECORDING: Started customer audio');
    } catch (error) {
      console.error('❌ RECORDING START ERROR:', error);
      setError('Failed to start recording. Please check microphone permissions.');
      setCurrentStatus('Microphone error');
    }
  };

  // Stop recording and process customer response
  const stopRecording = async () => {
    try {
      if (!recorderRef.current || !conversationManager) return;
      
      setIsRecording(false);
      setIsProcessing(true);
      setCurrentStatus('Processing your response...');
      
      const audioBlob = await recorderRef.current.stop();
      
      // Process customer input through conversation manager
      await conversationManager.processCustomerInput(audioBlob);
      
      setIsProcessing(false);
      
      // Continue conversation if still active
      if (session?.status === 'active') {
        setCurrentStatus('Your turn - respond to the offer');
        setTimeout(() => {
          startRecording();
        }, 2000);
      } else {
        setCurrentStatus('Negotiation complete');
      }
      
      console.log('🎤 RECORDING: Processed customer response');
    } catch (error) {
      console.error('❌ RECORDING PROCESS ERROR:', error);
      setError('Failed to process your response. Please try again.');
      setIsProcessing(false);
      setCurrentStatus('Error processing response');
    }
  };

  // Manual recording toggle
  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  if (!sessionStarted && !session) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 text-center">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-full w-20 h-20 mx-auto mb-6">
          <Loader className="h-12 w-12 text-white animate-spin" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Initializing Voice AI</h2>
        <p className="text-slate-600 mb-6">
          Setting up real-time voice negotiation with ElevenLabs AI...
        </p>
        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-blue-700">
            🎤 Preparing speech-to-text • 🔊 Loading voice synthesis • 🤝 Initializing negotiation engine
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Live Voice Negotiation</h2>
            <p className="opacity-90">{agency.agency_name} - {serviceName}</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm opacity-75">Base Price</p>
              <p className="font-bold">${session?.agency_base_price}</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-75">Current Offer</p>
              <p className="font-bold">${session?.current_offer || 'Pending'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Real-Time Status Bar */}
      <div className="bg-slate-50 px-6 py-3 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
              session?.status === 'confirmed' ? 'bg-green-100 text-green-800' :
              session?.status === 'rejected' ? 'bg-red-100 text-red-800' :
              'bg-blue-100 text-blue-800'
            }`}>
              {session?.status === 'confirmed' ? '✅ Deal Confirmed' :
               session?.status === 'rejected' ? '❌ No Deal' :
               '🔄 Live Negotiation'}
            </span>
            <span className="text-sm text-slate-600">
              {currentStatus}
            </span>
          </div>
          
          {/* Real-time indicators */}
          <div className="flex items-center space-x-2">
            {isRecording && (
              <div className="flex items-center space-x-1 text-red-600">
                <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                <span className="text-xs">Recording</span>
              </div>
            )}
            {isPlaying && (
              <div className="flex items-center space-x-1 text-blue-600">
                <Volume2 className="h-3 w-3 animate-pulse" />
                <span className="text-xs">AI Speaking</span>
              </div>
            )}
            {isProcessing && (
              <div className="flex items-center space-x-1 text-yellow-600">
                <Loader className="h-3 w-3 animate-spin" />
                <span className="text-xs">Processing</span>
              </div>
            )}
          </div>
        </div>
        
        {error && (
          <div className="mt-2 text-red-600 text-sm">
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* Real-Time Conversation Display */}
      <div 
        ref={conversationRef}
        className="h-80 overflow-y-auto p-6 space-y-4 bg-slate-50"
      >
        {session?.conversation_transcript.map((message, index) => {
          const isAgent = message.startsWith('Agent:');
          const cleanMessage = message.replace(/^(Agent:|Customer:)\s*/, '');
          
          return (
            <div
              key={index}
              className={`flex ${isAgent ? 'justify-start' : 'justify-end'} animate-fade-in`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg shadow-sm ${
                  isAgent
                    ? 'bg-blue-100 text-blue-900 border-l-4 border-blue-500'
                    : 'bg-green-100 text-green-900 border-r-4 border-green-500'
                }`}
              >
                <div className="flex items-center space-x-2 mb-2">
                  {isAgent ? (
                    <Volume2 className="h-4 w-4 text-blue-600" />
                  ) : (
                    <Mic className="h-4 w-4 text-green-600" />
                  )}
                  <span className="text-xs font-medium">
                    {isAgent ? 'AI Agent' : 'You'}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date().toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-sm leading-relaxed">{cleanMessage}</p>
              </div>
            </div>
          );
        })}
        
        {/* Real-time status indicators */}
        {isPlaying && (
          <div className="flex justify-start">
            <div className="bg-blue-100 text-blue-800 px-4 py-3 rounded-lg border-l-4 border-blue-500">
              <div className="flex items-center space-x-2">
                <Volume2 className="h-4 w-4 animate-pulse" />
                <span className="text-sm">AI Agent is speaking...</span>
              </div>
            </div>
          </div>
        )}
        
        {isProcessing && (
          <div className="flex justify-end">
            <div className="bg-yellow-100 text-yellow-800 px-4 py-3 rounded-lg border-r-4 border-yellow-500">
              <div className="flex items-center space-x-2">
                <Loader className="h-4 w-4 animate-spin" />
                <span className="text-sm">Processing your response...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Voice Controls */}
      <div className="p-6 bg-white border-t">
        {session?.status === 'active' ? (
          <div className="flex items-center justify-center space-x-6">
            <button
              onClick={toggleRecording}
              disabled={isPlaying || isProcessing}
              className={`flex items-center space-x-3 px-8 py-4 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 disabled:opacity-50 ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg'
                  : 'bg-green-500 hover:bg-green-600 text-white shadow-lg'
              }`}
            >
              {isRecording ? (
                <>
                  <MicOff className="h-5 w-5" />
                  <span>Stop & Send</span>
                </>
              ) : (
                <>
                  <Mic className="h-5 w-5" />
                  <span>Speak Your Offer</span>
                </>
              )}
            </button>
            
            <div className="text-center">
              <p className="text-sm text-slate-600">
                Speak naturally - say your desired price
              </p>
              <p className="text-xs text-slate-500">
                Range: ${session.agency_min_price} - ${session.agency_base_price}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className={`inline-flex items-center space-x-3 px-6 py-4 rounded-lg ${
              session?.status === 'confirmed' 
                ? 'bg-green-100 text-green-800 border border-green-200' 
                : 'bg-red-100 text-red-800 border border-red-200'
            }`}>
              {session?.status === 'confirmed' ? (
                <>
                  <CheckCircle className="h-6 w-6" />
                  <div className="text-left">
                    <p className="font-medium">Deal Confirmed!</p>
                    <p className="text-sm">Final Price: ${session.current_offer}</p>
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="h-6 w-6" />
                  <div className="text-left">
                    <p className="font-medium">No Deal Reached</p>
                    <p className="text-sm">Price below minimum threshold</p>
                  </div>
                </>
              )}
            </div>
            
            <p className="text-sm text-slate-500 mt-4">
              {session?.status === 'confirmed' 
                ? 'Your service has been automatically booked. Check your dashboard for details.'
                : 'Try other agencies or contact us directly for special arrangements.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};