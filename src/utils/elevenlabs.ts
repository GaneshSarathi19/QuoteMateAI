// ElevenLabs API Integration for Real-Time Voice-to-Voice AI Agent
const ELEVENLABS_API_KEY = 'sk_2407eccfa3f5c2bf55b7652e5d2ad9a76a1e21846b825a6b';
const ELEVENLABS_BASE_URL = 'https://api.elevenlabs.io/v1';

export interface VoiceNegotiationSession {
  id: string;
  agency_id: string;
  customer_id: string;
  customer_name: string;
  service_type: string;
  agency_base_price: number;
  agency_min_price: number;
  current_offer: number;
  negotiation_steps: NegotiationStep[];
  status: 'active' | 'confirmed' | 'rejected' | 'completed';
  conversation_transcript: string[];
  audio_recordings: string[];
  started_at: string;
  completed_at?: string;
  real_time_updates: boolean;
}

export interface NegotiationStep {
  timestamp: string;
  speaker: 'customer' | 'agent';
  text: string;
  audio_url?: string;
  price_mentioned?: number;
  action: 'offer' | 'counter_offer' | 'accept' | 'reject' | 'negotiate';
}

// Professional Voice Models for AI Agent
const VOICE_MODELS = {
  professional_female: 'EXAVITQu4vr4xnSDxMaL', // Bella - Professional, clear
  professional_male: 'pNInz6obpgDQGcFmaJgB',   // Adam - Authoritative, clear
  friendly_female: 'jsCqWAovK2LkecY7zXl4',     // Rachel - Warm, friendly
  friendly_male: 'VR6AewLTigWG4xSOukaG'        // Josh - Approachable, clear
};

// Real-Time Speech-to-Text with streaming support
export const transcribeCustomerAudioStream = async (audioBlob: Blob): Promise<string> => {
  try {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'customer_voice.wav');
    formData.append('model', 'whisper-1');
    formData.append('response_format', 'json');
    formData.append('language', 'en');

    console.log('🎤 TRANSCRIBING: Customer audio stream...');

    const response = await fetch(`${ELEVENLABS_BASE_URL}/speech-to-text`, {
      method: 'POST',
      headers: {
        'xi-api-key': ELEVENLABS_API_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Speech-to-text failed: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    const transcription = result.text || result.transcript || '';
    
    console.log('✅ TRANSCRIPTION SUCCESS:', transcription);
    return transcription.trim();
  } catch (error) {
    console.error('❌ TRANSCRIPTION ERROR:', error);
    throw new Error(`Failed to transcribe audio: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Real-Time Text-to-Speech with immediate playback
export const generateAgentVoiceResponse = async (
  text: string, 
  voiceId: string = VOICE_MODELS.professional_female
): Promise<Blob> => {
  try {
    console.log('🔊 GENERATING: AI agent voice response...');

    const response = await fetch(`${ELEVENLABS_BASE_URL}/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY,
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.6,
          similarity_boost: 0.8,
          style: 0.2,
          use_speaker_boost: true
        }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Text-to-speech failed: ${response.status} - ${errorText}`);
    }

    const audioBlob = await response.blob();
    console.log('✅ VOICE GENERATION SUCCESS: Audio blob created');
    return audioBlob;
  } catch (error) {
    console.error('❌ VOICE GENERATION ERROR:', error);
    throw new Error(`Failed to generate voice: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Advanced price extraction with multiple patterns
export const extractPriceFromText = (text: string): number | null => {
  const cleanText = text.toLowerCase().trim();
  
  // Multiple price detection patterns
  const patterns = [
    /\$(\d+(?:,\d{3})*(?:\.\d{2})?)/g,                    // $500, $1,200.50
    /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*dollars?/gi,          // 500 dollars
    /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*bucks?/gi,            // 500 bucks
    /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*USD/gi,               // 500 USD
    /(\d+(?:,\d{3})*)\s*(?:dollar|buck)s?/gi,             // 500 dollar
  ];

  // Try each pattern
  for (const pattern of patterns) {
    const matches = cleanText.match(pattern);
    if (matches) {
      for (const match of matches) {
        const priceStr = match.replace(/[$,\s]/g, '').replace(/dollars?|bucks?|USD/gi, '');
        const price = parseFloat(priceStr);
        if (!isNaN(price) && price > 0 && price < 100000) { // Reasonable price range
          console.log('💰 PRICE EXTRACTED:', price, 'from:', match);
          return Math.round(price);
        }
      }
    }
  }

  // Written number patterns
  const writtenNumbers: { [key: string]: number } = {
    'one hundred': 100, 'two hundred': 200, 'three hundred': 300,
    'four hundred': 400, 'five hundred': 500, 'six hundred': 600,
    'seven hundred': 700, 'eight hundred': 800, 'nine hundred': 900,
    'one thousand': 1000, 'two thousand': 2000, 'three thousand': 3000,
    'fifteen hundred': 1500, 'twenty five hundred': 2500
  };

  for (const [written, value] of Object.entries(writtenNumbers)) {
    if (cleanText.includes(written)) {
      console.log('💰 WRITTEN PRICE EXTRACTED:', value, 'from:', written);
      return value;
    }
  }

  console.log('❌ NO PRICE FOUND in text:', cleanText);
  return null;
};

// Smart negotiation logic with dynamic responses
export const generateNegotiationResponse = (
  customerOffer: number,
  agencyBasePrice: number,
  agencyMinPrice: number,
  serviceName: string,
  agencyName: string,
  currentStep: number
): { text: string; action: 'accept' | 'counter_offer' | 'reject'; newPrice?: number } => {
  
  console.log('🤝 NEGOTIATION:', { customerOffer, agencyBasePrice, agencyMinPrice, currentStep });

  // Immediate acceptance if offer is at or above base price
  if (customerOffer >= agencyBasePrice) {
    return {
      text: `Excellent! I can absolutely confirm your ${serviceName} service at $${customerOffer}. That's a great price point for both of us. Your service has been booked with ${agencyName}. Thank you for choosing us!`,
      action: 'accept'
    };
  }

  // Immediate rejection if below minimum
  if (customerOffer < agencyMinPrice) {
    return {
      text: `I appreciate your offer of $${customerOffer}, but unfortunately we cannot provide our professional ${serviceName} service at that price. Our absolute minimum for this quality service is $${agencyMinPrice}. We're unable to make a deal at your requested price. Thank you for your interest.`,
      action: 'reject'
    };
  }

  // Smart negotiation within acceptable range
  const negotiationRange = agencyBasePrice - agencyMinPrice;
  const stepSize = Math.max(50, Math.floor(negotiationRange / 4)); // Minimum $50 steps
  
  let counterOffer = agencyBasePrice;
  
  // Progressive negotiation strategy
  if (currentStep === 1) {
    counterOffer = agencyBasePrice - stepSize; // First reduction
  } else if (currentStep === 2) {
    counterOffer = agencyBasePrice - (stepSize * 2); // Second reduction
  } else if (currentStep === 3) {
    counterOffer = Math.max(agencyMinPrice, customerOffer + Math.floor(stepSize / 2)); // Final offer
  } else {
    counterOffer = Math.max(agencyMinPrice, customerOffer + 25); // Last chance
  }

  // Ensure we don't go below minimum
  counterOffer = Math.max(agencyMinPrice, counterOffer);

  // Accept if very close to customer's offer
  if (Math.abs(counterOffer - customerOffer) <= 30 || currentStep >= 4) {
    return {
      text: `You know what, $${customerOffer} is very reasonable for our ${serviceName}. Let's make this work - deal confirmed at $${customerOffer}! Your service has been booked with ${agencyName}. We appreciate your business!`,
      action: 'accept'
    };
  }

  // Generate contextual counter-offer
  const responses = [
    `I understand you're looking for great value. For our professional ${serviceName}, I can offer you $${counterOffer}. This includes our quality guarantee and expert service from ${agencyName}. How does that sound?`,
    `That's a fair starting point. Given the quality and expertise we provide for ${serviceName}, I can come down to $${counterOffer}. This is a competitive rate for ${agencyName}'s professional service. What do you think?`,
    `I appreciate your position. For ${serviceName}, considering our experience and quality standards, I can offer $${counterOffer}. This represents excellent value from ${agencyName}. Can we work with that?`
  ];

  const responseText = responses[Math.min(currentStep - 1, responses.length - 1)];

  return {
    text: responseText,
    action: 'counter_offer',
    newPrice: counterOffer
  };
};

// Generate professional initial greeting
export const generateInitialGreeting = (
  customerName: string,
  agencyName: string,
  serviceName: string,
  basePrice: number
): string => {
  return `Hello ${customerName}! This is the AI assistant from ${agencyName}. Thank you for your interest in our ${serviceName}. Our standard rate for this professional service is $${basePrice}. I'm here to discuss your needs and work out the best possible deal for you. What price did you have in mind for this service?`;
};

// Real-time session management with automatic updates
export const saveNegotiationSession = (session: VoiceNegotiationSession): void => {
  try {
    const sessions = JSON.parse(localStorage.getItem('quotemate_voice_sessions') || '[]');
    const existingIndex = sessions.findIndex((s: VoiceNegotiationSession) => s.id === session.id);
    
    const updatedSession = {
      ...session,
      real_time_updates: true,
      updated_at: new Date().toISOString()
    };
    
    if (existingIndex >= 0) {
      sessions[existingIndex] = updatedSession;
    } else {
      sessions.push(updatedSession);
    }
    
    localStorage.setItem('quotemate_voice_sessions', JSON.stringify(sessions));
    
    // Trigger immediate real-time dashboard updates
    triggerRealTimeDashboardUpdate(updatedSession);
    
    console.log('💾 SAVED: Voice session with real-time updates:', session.id);
  } catch (error) {
    console.error('❌ SAVE ERROR:', error);
  }
};

// Real-time dashboard update system
const triggerRealTimeDashboardUpdate = (session: VoiceNegotiationSession): void => {
  // Multiple event triggers for comprehensive real-time updates
  window.dispatchEvent(new CustomEvent('quotemate-voice-update', {
    detail: { session, timestamp: Date.now(), type: 'voice_negotiation' }
  }));
  
  window.dispatchEvent(new CustomEvent('quotemate-data-update', {
    detail: { session, timestamp: Date.now(), type: 'voice_session' }
  }));
  
  // Storage event for cross-tab updates
  window.dispatchEvent(new Event('storage'));
  
  console.log('📡 REAL-TIME UPDATE: Dashboard notified of voice session changes');
};

// Get all negotiation sessions
export const getNegotiationSessions = (): VoiceNegotiationSession[] => {
  try {
    return JSON.parse(localStorage.getItem('quotemate_voice_sessions') || '[]');
  } catch (error) {
    console.error('❌ GET SESSIONS ERROR:', error);
    return [];
  }
};

// Get sessions by agency with real-time filtering
export const getSessionsByAgency = (agencyId: string): VoiceNegotiationSession[] => {
  const sessions = getNegotiationSessions();
  return sessions.filter(session => session.agency_id === agencyId);
};

// Update call record with voice negotiation results
export const updateCallWithVoiceResults = (
  callId: string,
  session: VoiceNegotiationSession
): void => {
  try {
    const calls = JSON.parse(localStorage.getItem('quotemate_calls') || '[]');
    const callIndex = calls.findIndex((call: any) => call.id === callId);
    
    if (callIndex >= 0) {
      const finalPrice = session.status === 'confirmed' ? session.current_offer : 0;
      const callStatus = session.status === 'confirmed' ? 'completed' : 
                       session.status === 'rejected' ? 'failed' : 'pending';
      
      calls[callIndex] = {
        ...calls[callIndex],
        final_price: finalPrice,
        call_status: callStatus,
        negotiation_history: session.negotiation_steps.map(step => ({
          timestamp: step.timestamp,
          price_offered: step.price_mentioned || 0,
          response: step.action === 'accept' ? 'accepted' : 
                   step.action === 'reject' ? 'rejected' : 'counter_offered',
          notes: step.text
        })),
        call_summary: session.conversation_transcript.join(' | '),
        voice_session_id: session.id,
        lead_quality: session.status === 'confirmed' ? 'hot' : 
                     session.status === 'rejected' ? 'cold' : 'warm',
        updated_at: new Date().toISOString()
      };
      
      localStorage.setItem('quotemate_calls', JSON.stringify(calls));
      
      // Create booking automatically if deal was confirmed
      if (session.status === 'confirmed') {
        createBookingFromVoiceSession(session, calls[callIndex]);
      }
      
      // Trigger comprehensive real-time updates
      triggerRealTimeDashboardUpdate(session);
      
      console.log('✅ UPDATED: Call record with voice results:', callId);
    }
  } catch (error) {
    console.error('❌ UPDATE CALL ERROR:', error);
  }
};

// Automatic booking creation from successful voice negotiations
const createBookingFromVoiceSession = (
  session: VoiceNegotiationSession,
  callData: any
): void => {
  try {
    const bookings = JSON.parse(localStorage.getItem('quotemate_bookings') || '[]');
    
    // Check if booking already exists
    const existingBooking = bookings.find((b: any) => b.voice_session_id === session.id);
    if (existingBooking) {
      console.log('📅 BOOKING: Already exists for session:', session.id);
      return;
    }
    
    // Generate realistic scheduling (1-7 days from now)
    const scheduledDate = new Date();
    scheduledDate.setDate(scheduledDate.getDate() + Math.floor(Math.random() * 7) + 1);
    
    const times = ['9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'];
    const scheduledTime = times[Math.floor(Math.random() * times.length)];
    
    const newBooking = {
      id: `booking_voice_${Date.now()}`,
      call_id: callData.id,
      voice_session_id: session.id,
      agency_id: session.agency_id,
      customer_id: session.customer_id,
      service_type: session.service_type,
      scheduled_date: scheduledDate.toISOString().split('T')[0],
      scheduled_time: scheduledTime,
      address: callData.address || 'Address to be confirmed',
      status: 'scheduled',
      final_price: session.current_offer,
      notes: `Voice negotiation completed successfully. Final agreed price: $${session.current_offer}. Customer: ${session.customer_name}`,
      created_at: new Date().toISOString()
    };
    
    bookings.push(newBooking);
    localStorage.setItem('quotemate_bookings', JSON.stringify(bookings));
    
    console.log('📅 CREATED: Automatic booking from voice session:', newBooking.id);
  } catch (error) {
    console.error('❌ CREATE BOOKING ERROR:', error);
  }
};

// Audio utilities for seamless browser playback
export const playAudioBlob = (audioBlob: Blob): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      const audio = new Audio();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      audio.src = audioUrl;
      audio.preload = 'auto';
      
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        resolve();
      };
      
      audio.onerror = (error) => {
        URL.revokeObjectURL(audioUrl);
        reject(new Error('Audio playback failed'));
      };
      
      audio.play().catch(reject);
    } catch (error) {
      reject(error);
    }
  });
};

// Advanced audio recording with real-time processing
export const recordAudio = (): Promise<{ start: () => void; stop: () => Promise<Blob> }> => {
  return new Promise((resolve, reject) => {
    navigator.mediaDevices.getUserMedia({ 
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        sampleRate: 44100
      } 
    })
    .then(stream => {
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      const audioChunks: Blob[] = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };
      
      const recorder = {
        start: () => {
          audioChunks.length = 0;
          mediaRecorder.start(100); // Collect data every 100ms for real-time processing
          console.log('🎤 RECORDING: Started with enhanced audio settings');
        },
        stop: (): Promise<Blob> => {
          return new Promise((resolveStop) => {
            mediaRecorder.onstop = () => {
              const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
              stream.getTracks().forEach(track => track.stop());
              console.log('🎤 RECORDING: Stopped, audio blob created');
              resolveStop(audioBlob);
            };
            mediaRecorder.stop();
          });
        }
      };
      
      resolve(recorder);
    })
    .catch(error => {
      console.error('❌ MICROPHONE ACCESS ERROR:', error);
      reject(new Error('Microphone access denied. Please allow microphone permissions.'));
    });
  });
};

// Real-time conversation flow manager
export class VoiceConversationManager {
  private session: VoiceNegotiationSession;
  private onUpdate: (session: VoiceNegotiationSession) => void;
  private negotiationStep: number = 0;

  constructor(session: VoiceNegotiationSession, onUpdate: (session: VoiceNegotiationSession) => void) {
    this.session = session;
    this.onUpdate = onUpdate;
  }

  async processCustomerInput(audioBlob: Blob): Promise<void> {
    try {
      // Real-time transcription
      const transcript = await transcribeCustomerAudioStream(audioBlob);
      
      if (!transcript || transcript.length < 3) {
        await this.respondToCustomer("I didn't catch that. Could you please repeat your offer?", 'negotiate');
        return;
      }

      // Extract price from speech
      const customerOffer = extractPriceFromText(transcript);
      
      // Update session with customer input
      this.updateSession('customer', transcript, customerOffer ? 'offer' : 'negotiate', customerOffer);
      
      if (customerOffer) {
        // Process negotiation with extracted price
        await this.processNegotiation(customerOffer);
      } else {
        // Ask for price clarification
        await this.respondToCustomer(
          `I understand you're interested in our ${this.session.service_type}. Could you please tell me what price you had in mind?`,
          'negotiate'
        );
      }
    } catch (error) {
      console.error('❌ PROCESS INPUT ERROR:', error);
      await this.respondToCustomer("I'm sorry, there was an issue processing your response. Could you please try again?", 'negotiate');
    }
  }

  private async processNegotiation(customerOffer: number): Promise<void> {
    this.negotiationStep++;
    
    const response = generateNegotiationResponse(
      customerOffer,
      this.session.agency_base_price,
      this.session.agency_min_price,
      this.session.service_type,
      '', // Agency name handled in response generation
      this.negotiationStep
    );

    // Update session status based on negotiation result
    if (response.action === 'accept') {
      this.session.status = 'confirmed';
      this.session.current_offer = customerOffer;
      this.session.completed_at = new Date().toISOString();
    } else if (response.action === 'reject') {
      this.session.status = 'rejected';
      this.session.current_offer = customerOffer;
      this.session.completed_at = new Date().toISOString();
    } else {
      this.session.current_offer = response.newPrice || customerOffer;
    }

    await this.respondToCustomer(response.text, response.action, response.newPrice);
  }

  private async respondToCustomer(text: string, action: string, priceOffered?: number): Promise<void> {
    try {
      // Generate and play AI response
      const audioBlob = await generateAgentVoiceResponse(text);
      
      // Update session with agent response
      this.updateSession('agent', text, action as any, priceOffered);
      
      // Play audio response
      await playAudioBlob(audioBlob);
      
    } catch (error) {
      console.error('❌ RESPOND ERROR:', error);
      throw error;
    }
  }

  private updateSession(
    speaker: 'customer' | 'agent',
    text: string,
    action: 'offer' | 'counter_offer' | 'accept' | 'reject' | 'negotiate',
    priceOffered?: number
  ): void {
    const step: NegotiationStep = {
      timestamp: new Date().toISOString(),
      speaker,
      text,
      action,
      price_mentioned: priceOffered
    };

    this.session.negotiation_steps.push(step);
    this.session.conversation_transcript.push(`${speaker === 'agent' ? 'Agent' : 'Customer'}: ${text}`);
    
    // Save and trigger real-time updates
    saveNegotiationSession(this.session);
    this.onUpdate(this.session);
  }

  getSession(): VoiceNegotiationSession {
    return this.session;
  }
}