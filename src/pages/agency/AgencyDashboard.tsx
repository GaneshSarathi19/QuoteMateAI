import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Phone, DollarSign, TrendingUp, Calendar, MapPin, 
  BarChart3, PieChart, LineChart, Star, Clock, Target, Building, RefreshCw, Mic, MessageSquare 
} from 'lucide-react';
import { 
  LineChart as RechartsLineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Cell,
  Pie
} from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { Call, Agency, ServiceBooking } from '../../types';
import { getCallsByAgency, getAgencyByOwner, getBookingsByAgency } from '../../utils/storage';
import { getNegotiationSessions, getSessionsByAgency, VoiceNegotiationSession } from '../../utils/elevenlabs';
import { format, subDays, startOfDay } from 'date-fns';

export const AgencyDashboard: React.FC = () => {
  const { user } = useAuth();
  const [calls, setCalls] = useState<Call[]>([]);
  const [agency, setAgency] = useState<Agency | null>(null);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [voiceSessions, setVoiceSessions] = useState<VoiceNegotiationSession[]>([]);
  const [timeRange, setTimeRange] = useState('30'); // days
  const [refreshing, setRefreshing] = useState(false);

  const loadData = () => {
    if (user) {
      const userAgency = getAgencyByOwner(user.id);
      if (userAgency) {
        setAgency(userAgency);
        const agencyCalls = getCallsByAgency(userAgency.id);
        const agencyBookings = getBookingsByAgency(userAgency.id);
        const agencyVoiceSessions = getSessionsByAgency(userAgency.id);
        
        console.log('📊 AGENCY DASHBOARD: Loading agency data:', {
          agency: userAgency.agency_name,
          calls: agencyCalls.length,
          bookings: agencyBookings.length,
          voiceSessions: agencyVoiceSessions.length,
          totalRevenue: agencyCalls.reduce((sum, call) => sum + (call.final_price || 0), 0)
        });
        
        setCalls(agencyCalls);
        setBookings(agencyBookings);
        setVoiceSessions(agencyVoiceSessions);
      }
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Listen for real-time data updates including voice sessions
  useEffect(() => {
    const handleDataUpdate = (event: any) => {
      console.log('📡 AGENCY DASHBOARD: Received real-time update');
      loadData(); // Reload data when updates occur
    };

    const handleVoiceUpdate = (event: any) => {
      console.log('🎤 AGENCY DASHBOARD: Received voice session update');
      loadData(); // Reload data when voice sessions update
    };

    // Listen for both custom events and storage events
    window.addEventListener('quotemate-data-update', handleDataUpdate);
    window.addEventListener('quotemate-voice-update', handleVoiceUpdate);
    window.addEventListener('storage', handleDataUpdate);
    
    return () => {
      window.removeEventListener('quotemate-data-update', handleDataUpdate);
      window.removeEventListener('quotemate-voice-update', handleVoiceUpdate);
      window.removeEventListener('storage', handleDataUpdate);
    };
  }, [user]);

  const handleRefresh = () => {
    setRefreshing(true);
    console.log('🔄 AGENCY DASHBOARD: Manual refresh triggered');
    setTimeout(() => {
      loadData();
      setRefreshing(false);
    }, 1000);
  };

  // Calculate real-time metrics including voice sessions
  const totalRevenue = calls.reduce((sum, call) => sum + (call.final_price || 0), 0) +
                      voiceSessions.filter(s => s.status === 'confirmed').reduce((sum, session) => sum + session.current_offer, 0);
  
  const completedCalls = calls.filter(call => call.call_status === 'completed').length;
  const confirmedVoiceSessions = voiceSessions.filter(session => session.status === 'confirmed').length;
  const rejectedVoiceSessions = voiceSessions.filter(session => session.status === 'rejected').length;
  
  const totalLeads = calls.length + voiceSessions.length;
  const totalCompleted = completedCalls + confirmedVoiceSessions;
  const conversionRate = totalLeads > 0 ? (totalCompleted / totalLeads) * 100 : 0;
  const averageCallValue = totalCompleted > 0 ? totalRevenue / totalCompleted : 0;

  console.log('📊 AGENCY DASHBOARD: Current metrics:', {
    totalCalls: calls.length,
    voiceSessions: voiceSessions.length,
    totalLeads,
    totalCompleted,
    totalRevenue,
    conversionRate
  });

  // Prepare chart data including voice sessions
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = startOfDay(subDays(new Date(), 29 - i));
    const daysCalls = calls.filter(call => 
      startOfDay(new Date(call.timestamp)).getTime() === date.getTime()
    );
    const daysVoiceSessions = voiceSessions.filter(session => 
      startOfDay(new Date(session.started_at)).getTime() === date.getTime()
    );
    
    const callRevenue = daysCalls.reduce((sum, call) => sum + (call.final_price || 0), 0);
    const voiceRevenue = daysVoiceSessions
      .filter(s => s.status === 'confirmed')
      .reduce((sum, session) => sum + session.current_offer, 0);
    
    return {
      date: format(date, 'MMM dd'),
      calls: daysCalls.length,
      voiceCalls: daysVoiceSessions.length,
      revenue: callRevenue + voiceRevenue
    };
  });

  const serviceTypeData = agency?.service_types.map(service => {
    const serviceCalls = calls.filter(call => call.service_requested === service);
    const serviceVoiceSessions = voiceSessions.filter(session => session.service_type === service);
    
    const callRevenue = serviceCalls.reduce((sum, call) => sum + (call.final_price || 0), 0);
    const voiceRevenue = serviceVoiceSessions
      .filter(s => s.status === 'confirmed')
      .reduce((sum, session) => sum + session.current_offer, 0);
    
    return {
      name: service,
      value: serviceCalls.length + serviceVoiceSessions.length,
      revenue: callRevenue + voiceRevenue
    };
  }) || [];

  const leadQualityData = [
    { name: 'Hot', value: calls.filter(c => c.lead_quality === 'hot').length + confirmedVoiceSessions, color: '#ef4444' },
    { name: 'Warm', value: calls.filter(c => c.lead_quality === 'warm').length + voiceSessions.filter(s => s.status === 'active').length, color: '#f59e0b' },
    { name: 'Cold', value: calls.filter(c => c.lead_quality === 'cold').length + rejectedVoiceSessions, color: '#3b82f6' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
      case 'active':
        return 'bg-yellow-100 text-yellow-800';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!agency) {
    return (
      <div className="text-center py-12">
        <Building className="h-16 w-16 text-slate-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-4">No Agency Profile Found</h2>
        <p className="text-slate-600 mb-6">You need to create your agency profile to start receiving leads and track analytics.</p>
        <Link
          to="/agency/setup"
          className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105"
        >
          Create Agency Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">{agency.agency_name}</h1>
          <p className="text-slate-600 mt-1">Real-Time Agency Performance Dashboard with Voice AI</p>
          <div className="flex items-center space-x-4 mt-2 text-sm text-slate-500">
            <span>📍 {agency.location || 'Location not set'}</span>
            <span>📞 {agency.contact_phone || 'Phone not set'}</span>
            <span>🎤 Voice AI Enabled</span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            to="/agency/setup"
            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105"
          >
            Edit Profile
          </Link>
        </div>
      </div>

      {/* Real-Time Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Total Revenue</p>
              <p className="text-3xl font-bold text-slate-800">${totalRevenue.toLocaleString()}</p>
              <p className="text-sm text-green-600 mt-1">
                {totalCompleted} successful deals
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Total Leads</p>
              <p className="text-3xl font-bold text-slate-800">{totalLeads}</p>
              <p className="text-sm text-blue-600 mt-1">
                {calls.length} calls + {voiceSessions.length} voice
              </p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Conversion Rate</p>
              <p className="text-3xl font-bold text-slate-800">{conversionRate.toFixed(1)}%</p>
              <p className="text-sm text-purple-600 mt-1">{totalCompleted} completed</p>
            </div>
            <Target className="h-8 w-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Avg Deal Value</p>
              <p className="text-3xl font-bold text-slate-800">${averageCallValue.toFixed(0)}</p>
              <p className="text-sm text-yellow-600 mt-1">Per successful deal</p>
            </div>
            <TrendingUp className="h-8 w-8 text-yellow-500" />
          </div>
        </div>
      </div>

      {/* Voice Sessions Performance */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-800">Voice AI Performance</h3>
          <Mic className="h-5 w-5 text-slate-500" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-700">Confirmed Deals</p>
                <p className="text-2xl font-bold text-green-800">{confirmedVoiceSessions}</p>
              </div>
              <div className="text-green-600">✅</div>
            </div>
          </div>
          
          <div className="bg-red-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-700">Rejected Offers</p>
                <p className="text-2xl font-bold text-red-800">{rejectedVoiceSessions}</p>
              </div>
              <div className="text-red-600">❌</div>
            </div>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700">Voice Revenue</p>
                <p className="text-2xl font-bold text-blue-800">
                  ${voiceSessions.filter(s => s.status === 'confirmed').reduce((sum, s) => sum + s.current_offer, 0).toLocaleString()}
                </p>
              </div>
              <div className="text-blue-600">💰</div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Trend */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800">Revenue Trend</h3>
            <LineChart className="h-5 w-5 text-slate-500" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <RechartsLineChart data={last30Days}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: '#3b82f6' }}
              />
            </RechartsLineChart>
          </ResponsiveContainer>
        </div>

        {/* Service Performance */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800">Service Performance</h3>
            <BarChart3 className="h-5 w-5 text-slate-500" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={serviceTypeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [value, 'Total Leads']} />
              <Bar dataKey="value" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Voice Negotiations */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800">Recent Voice Negotiations</h2>
          <p className="text-sm text-slate-500 mt-1">Real-time voice AI negotiation results</p>
        </div>
        
        {voiceSessions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Final Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Conversation
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {voiceSessions.slice(0, 10).map((session) => (
                  <tr key={session.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-slate-900">{session.customer_name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                      {session.service_type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-slate-900">
                        {session.status === 'confirmed' ? (
                          <span className="text-green-600">${session.current_offer.toLocaleString()}</span>
                        ) : session.status === 'rejected' ? (
                          <span className="text-red-600">No Deal</span>
                        ) : (
                          <span className="text-slate-400">In Progress</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        Base: ${session.agency_base_price}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(session.status)}`}>
                        {session.status === 'confirmed' ? '✅ Confirmed' :
                         session.status === 'rejected' ? '❌ Rejected' :
                         '🔄 Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <div className="text-xs text-slate-600 truncate">
                          {session.conversation_transcript.slice(-1)[0] || 'No conversation yet'}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          {session.negotiation_steps.length} exchanges
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {format(new Date(session.started_at), 'MMM dd, yyyy HH:mm')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <Mic className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No voice negotiations yet</h3>
            <p className="text-slate-500">
              Voice AI negotiations will appear here in real-time.
            </p>
          </div>
        )}
      </div>

      {/* Traditional Calls Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800">Traditional Call Leads</h2>
          <p className="text-sm text-slate-500 mt-1">Phone-based lead generation</p>
        </div>
        
        {calls.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {calls.slice(0, 5).map((call) => (
                  <tr key={call.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-slate-900">{call.customer_name}</div>
                        <div className="text-sm text-slate-500">{call.phone_number}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                      {call.service_requested}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-slate-900">
                        {call.final_price > 0 ? (
                          <span className="text-green-600">${call.final_price.toLocaleString()}</span>
                        ) : (
                          <span className="text-slate-400">Pending</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(call.call_status)}`}>
                        {call.call_status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {format(new Date(call.timestamp), 'MMM dd, yyyy HH:mm')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <Phone className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No traditional calls yet</h3>
            <p className="text-slate-500">
              Traditional phone leads will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};