import { BlandAIRequest, Agency, CallRequest } from '../types';

const BLAND_API_KEY = 'org_1fae4aabbaf8a4143268030085e07f36f07e61b497e141c117f4c3d22d6e54e661e9383fa224d06d268069';

export const generateTask = (agency: Agency, customerName: string, customerAddress?: string): string => {
  const addressInfo = customerAddress ? `The service address is: ${customerAddress}.` : '';
  
  return `You are an AI sales representative calling on behalf of ${agency.agency_name}, a professional ${agency.category.toLowerCase()} service company.

IMPORTANT INSTRUCTIONS:
1. Introduce yourself professionally: "Hi ${customerName}, this is an AI assistant calling from ${agency.agency_name}. You requested a quote for our ${agency.category.toLowerCase()} services."

2. Ask about their specific needs from these services we offer: ${agency.service_types.join(', ')}.

3. Listen carefully to their requirements and provide a quote using this pricing structure:
${agency.pricing_rules}

4. PRICING RULES:
   - Never quote below $${agency.min_price}
   - Never quote above $${agency.max_price}
   - Start with a higher quote and be willing to negotiate down slightly
   - Justify your pricing by explaining the value and quality of service

5. ${addressInfo}

6. CRITICAL: Once you agree on a price, you MUST collect and confirm these details:
   - Customer name: ${customerName}
   - Service type needed (be specific)
   - Final agreed price (exact amount)
   - Service address (complete address)
   - Preferred date for service (ask for specific date)
   - Preferred time for service (ask for specific time like "morning", "afternoon", or exact time)
   - Any special requirements or notes

7. IMPORTANT: At the end of the call, say: "Perfect! I have all the details. Your service is scheduled for [DATE] at [TIME] for $[FINAL_PRICE]. Someone from ${agency.agency_name} will contact you within 24 hours to confirm the appointment. Thank you for choosing ${agency.agency_name}!"

8. WEBHOOK DATA: When the call ends, ensure all collected information is properly formatted and sent via webhook.

Be professional, helpful, and focus on closing the deal at the best possible price for the agency while ensuring customer satisfaction.`;
};

export const initiateBlandAICall = async (request: BlandAIRequest): Promise<any> => {
  if (!BLAND_API_KEY) {
    throw new Error('Bland AI API key is not configured. Please set VITE_BLAND_API_KEY in your environment variables.');
  }

  try {
    const response = await fetch('https://api.bland.ai/v1/calls', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${BLAND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone_number: request.phone_number,
        task: request.task,
        voice_id: request.voice_id || 'jenny',
        reduce_latency: request.reduce_latency || true,
        webhook: request.webhook || null,
        wait_for_greeting: request.wait_for_greeting || true,
        record: request.record || true,
        model: request.model || 'enhanced'
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Bland AI API Error:', errorData);
      throw new Error(`Bland AI API error: ${response.status} - ${errorData}`);
    }

    const result = await response.json();
    console.log('Bland AI call initiated:', result);
    return result;
  } catch (error) {
    console.error('Error initiating Bland AI call:', error);
    throw error;
  }
};

export const setupCall = async (callRequest: CallRequest, agency: Agency) => {
  try {
    const task = generateTask(agency, callRequest.customer_name, callRequest.address);
    
    const blandRequest: BlandAIRequest = {
      phone_number: callRequest.phone_number,
      task: task,
      voice_id: 'jenny',
      reduce_latency: true,
      webhook: null,
      wait_for_greeting: true,
      record: true,
      model: 'enhanced'
    };

    console.log('Setting up call with Bland AI...', {
      phone: callRequest.phone_number,
      agency: agency.agency_name,
      task: task
    });

    const result = await initiateBlandAICall(blandRequest);
    
    return {
      call_id: result.call_id,
      status: result.status || 'initiated',
      message: 'Call initiated successfully with Bland AI',
      bland_response: result
    };
  } catch (error) {
    console.error('Setup call error:', error);
    
    // If API key is missing, provide helpful error message
    if (error instanceof Error && error.message.includes('API key')) {
      throw new Error('Bland AI integration requires an API key. Please configure VITE_BLAND_API_KEY in your environment.');
    }
    
    throw error;
  }
};

// Function to check call status and update data
export const checkCallStatus = async (callId: string): Promise<any> => {
  if (!BLAND_API_KEY) {
    throw new Error('Bland AI API key is not configured.');
  }

  try {
    const response = await fetch(`https://api.bland.ai/v1/calls/${callId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${BLAND_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch call status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error checking call status:', error);
    throw error;
  }
};

// REAL-TIME DATA UPDATE SYSTEM
export const updateCallDataRealTime = (callId: string, updateData: any) => {
  console.log('🔄 REAL-TIME UPDATE: Updating call data for:', callId, updateData);
  
  // Get current calls
  const calls = JSON.parse(localStorage.getItem('quotemate_calls') || '[]');
  const callIndex = calls.findIndex((call: any) => call.id === callId);
  
  if (callIndex === -1) {
    console.error('❌ Call not found for real-time update:', callId);
    return null;
  }
  
  // Update the call with new data
  const updatedCall = {
    ...calls[callIndex],
    ...updateData,
    updated_at: new Date().toISOString()
  };
  
  calls[callIndex] = updatedCall;
  
  // Save to localStorage
  localStorage.setItem('quotemate_calls', JSON.stringify(calls));
  
  // Create booking if scheduling data is provided
  if (updateData.scheduled_date && updateData.scheduled_time && updateData.final_price > 0) {
    createServiceBookingRealTime(callId, updatedCall);
  }
  
  // Trigger real-time updates across all components
  triggerRealTimeUpdate();
  
  console.log('✅ REAL-TIME UPDATE: Call updated successfully:', updatedCall);
  return updatedCall;
};

// Create service booking in real-time
const createServiceBookingRealTime = (callId: string, callData: any) => {
  console.log('📅 REAL-TIME BOOKING: Creating booking for call:', callId);
  
  const bookings = JSON.parse(localStorage.getItem('quotemate_bookings') || '[]');
  
  // Check if booking already exists
  const existingBooking = bookings.find((b: any) => b.call_id === callId);
  if (existingBooking) {
    console.log('📅 Booking already exists for this call');
    return;
  }
  
  const newBooking = {
    id: `booking_${Date.now()}`,
    call_id: callId,
    agency_id: callData.agency_id,
    customer_id: callData.customer_id,
    service_type: callData.service_requested,
    scheduled_date: callData.scheduled_date,
    scheduled_time: callData.scheduled_time,
    address: callData.address,
    status: 'scheduled',
    final_price: callData.final_price,
    notes: callData.call_summary || 'Service scheduled via AI call',
    created_at: new Date().toISOString()
  };
  
  bookings.push(newBooking);
  localStorage.setItem('quotemate_bookings', JSON.stringify(bookings));
  
  console.log('✅ REAL-TIME BOOKING: Created successfully:', newBooking);
};

// Trigger real-time updates across all components
const triggerRealTimeUpdate = () => {
  // Dispatch custom event for real-time updates
  window.dispatchEvent(new CustomEvent('quotemate-data-update', {
    detail: { timestamp: Date.now() }
  }));
  
  // Also trigger storage event for backward compatibility
  window.dispatchEvent(new Event('storage'));
};

// Function to simulate call completion with realistic data - ONLY FOR DEMO
export const simulateCallCompletion = (localCallId: string, agencyId: string) => {
  console.log('🎭 DEMO: Simulating realistic call completion for:', localCallId);
  
  // Get agency data for realistic pricing
  const agencies = JSON.parse(localStorage.getItem('quotemate_agencies') || '[]');
  const agency = agencies.find((a: any) => a.id === agencyId);
  
  if (!agency) {
    console.error('❌ Agency not found for simulation');
    return null;
  }
  
  // Generate realistic data based on agency
  const basePrice = agency.min_price + Math.floor(Math.random() * (agency.max_price - agency.min_price));
  const finalPrice = Math.floor(basePrice * (0.85 + Math.random() * 0.15)); // 85-100% of base price
  
  const scheduledDate = new Date();
  scheduledDate.setDate(scheduledDate.getDate() + Math.floor(Math.random() * 7) + 1); // 1-7 days from now
  
  const times = ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM'];
  const scheduledTime = times[Math.floor(Math.random() * times.length)];
  
  const serviceType = agency.service_types[Math.floor(Math.random() * agency.service_types.length)];
  
  const simulatedData = {
    final_price: finalPrice,
    call_status: 'completed',
    service_requested: serviceType,
    scheduled_date: scheduledDate.toISOString().split('T')[0],
    scheduled_time: scheduledTime,
    lead_quality: finalPrice > (agency.min_price + agency.max_price) / 2 ? 'hot' : 'warm',
    call_summary: `Customer discussed ${serviceType.toLowerCase()} needs. Agreed on $${finalPrice} for service scheduled on ${scheduledDate.toLocaleDateString()}.`,
    customer_satisfaction: Math.floor(Math.random() * 2) + 4, // 4 or 5 stars
    call_duration: Math.floor(Math.random() * 10) + 5, // 5-15 minutes
    negotiation_history: [
      {
        timestamp: new Date().toISOString(),
        price_offered: basePrice,
        response: 'counter_offered' as const,
        notes: 'Initial quote provided'
      },
      {
        timestamp: new Date().toISOString(),
        price_offered: finalPrice,
        response: 'accepted' as const,
        notes: 'Final price agreed after negotiation'
      }
    ]
  };
  
  // Update call data in real-time
  const updatedCall = updateCallDataRealTime(localCallId, simulatedData);
  
  console.log('✅ DEMO: Simulated call completion with realistic data:', simulatedData);
  return updatedCall;
};

// Function to process actual call completion from Bland AI
export const processCallCompletion = (callData: any, originalCallId: string) => {
  console.log('📞 PROCESSING: Actual call completion from Bland AI:', originalCallId);
  
  try {
    const transcript = callData.transcript || '';
    const summary = callData.summary || '';
    
    // Extract structured data from call
    const extractedData = extractCallInformation(transcript, summary);
    
    // Update call data in real-time
    const updatedCall = updateCallDataRealTime(originalCallId, {
      ...extractedData,
      call_status: 'completed',
      transcript: transcript,
      call_summary: summary,
      call_duration: callData.duration || 0
    });
    
    console.log('✅ PROCESSING: Call completion processed successfully:', extractedData);
    return updatedCall;
  } catch (error) {
    console.error('❌ PROCESSING: Error processing call completion:', error);
    return null;
  }
};

// Helper function to extract structured data from call transcript
const extractCallInformation = (transcript: string, summary: string): any => {
  const text = (transcript + ' ' + summary).toLowerCase();
  
  // Extract pricing information
  const priceMatches = text.match(/\$(\d+(?:,\d{3})*(?:\.\d{2})?)/g);
  const finalPrice = priceMatches ? 
    Math.max(...priceMatches.map(p => parseInt(p.replace(/[$,]/g, '')))) : 0;
  
  // Extract date information
  const datePatterns = [
    /(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)/gi,
    /(?:tomorrow|next week|this week)/gi,
    /\d{1,2}\/\d{1,2}\/\d{4}/g,
    /(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}/gi
  ];
  
  let scheduledDate = '';
  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      scheduledDate = match[0];
      break;
    }
  }
  
  // Extract time information
  const timePatterns = [
    /\d{1,2}:\d{2}\s*(?:am|pm)/gi,
    /(?:morning|afternoon|evening)/gi,
    /\d{1,2}\s*(?:am|pm)/gi
  ];
  
  let scheduledTime = '';
  for (const pattern of timePatterns) {
    const match = text.match(pattern);
    if (match) {
      scheduledTime = match[0];
      break;
    }
  }
  
  // Extract service type
  const serviceKeywords = ['plumbing', 'drain', 'pipe', 'water heater', 'leak', 'repair', 'installation', 'cleaning', 'maintenance'];
  let serviceType = '';
  for (const keyword of serviceKeywords) {
    if (text.includes(keyword)) {
      serviceType = keyword.charAt(0).toUpperCase() + keyword.slice(1) + ' Service';
      break;
    }
  }
  
  // Determine lead quality based on price
  const leadQuality = finalPrice > 500 ? 'hot' : finalPrice > 200 ? 'warm' : 'cold';
  
  return {
    final_price: finalPrice,
    scheduled_date: scheduledDate,
    scheduled_time: scheduledTime,
    service_requested: serviceType,
    lead_quality: leadQuality
  };
};