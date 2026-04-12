import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Calendar, Star, Clock, MapPin, DollarSign, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Call, ServiceBooking, Agency } from '../../types';
import { getCallsByCustomer, getBookingsByCustomer, getAgencies } from '../../utils/storage';
import { format } from 'date-fns';

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [calls, setCalls] = useState<Call[]>([]);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = () => {
    if (user) {
      const userCalls = getCallsByCustomer(user.id);
      const userBookings = getBookingsByCustomer(user.id);
      const allAgencies = getAgencies();
      
      console.log('📊 DASHBOARD: Loading customer data:', {
        calls: userCalls.length,
        bookings: userBookings.length,
        agencies: allAgencies.length
      });
      
      setCalls(userCalls);
      setBookings(userBookings);
      setAgencies(allAgencies);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Listen for real-time data updates
  useEffect(() => {
    const handleDataUpdate = (event: any) => {
      console.log('📡 CUSTOMER DASHBOARD: Received real-time update');
      loadData(); // Reload data when updates occur
    };

    // Listen for both custom events and storage events
    window.addEventListener('quotemate-data-update', handleDataUpdate);
    window.addEventListener('storage', handleDataUpdate);
    
    return () => {
      window.removeEventListener('quotemate-data-update', handleDataUpdate);
      window.removeEventListener('storage', handleDataUpdate);
    };
  }, [user]);

  const handleRefresh = () => {
    setRefreshing(true);
    console.log('🔄 CUSTOMER DASHBOARD: Manual refresh triggered');
    setTimeout(() => {
      loadData();
      setRefreshing(false);
    }, 1000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate metrics with real-time data
  const totalSpent = calls.reduce((sum, call) => sum + (call.final_price || 0), 0);
  const completedServices = bookings.filter(b => b.status === 'completed').length;
  const upcomingServices = bookings.filter(b => b.status === 'scheduled').length;
  const completedCalls = calls.filter(c => c.call_status === 'completed').length;

  console.log('📊 CUSTOMER DASHBOARD: Current metrics:', {
    totalCalls: calls.length,
    completedCalls,
    totalSpent,
    completedServices,
    upcomingServices
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Welcome back, {user?.name}!</h1>
          <p className="text-slate-600 mt-1">Manage your service requests and bookings</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            to="/services"
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105"
          >
            Browse Services
          </Link>
        </div>
      </div>

      {/* Real-Time Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Total Calls</p>
              <p className="text-3xl font-bold text-slate-800">{calls.length}</p>
              <p className="text-sm text-blue-600 mt-1">{completedCalls} completed</p>
            </div>
            <Phone className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Completed Services</p>
              <p className="text-3xl font-bold text-slate-800">{completedServices}</p>
              <p className="text-sm text-green-600 mt-1">Service history</p>
            </div>
            <Star className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Upcoming Services</p>
              <p className="text-3xl font-bold text-slate-800">{upcomingServices}</p>
              <p className="text-sm text-yellow-600 mt-1">Scheduled</p>
            </div>
            <Calendar className="h-8 w-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Total Spent</p>
              <p className="text-3xl font-bold text-slate-800">${totalSpent.toLocaleString()}</p>
              <p className="text-sm text-purple-600 mt-1">All services</p>
            </div>
            <DollarSign className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Real-Time Recent Calls */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800">Recent Calls</h2>
          <p className="text-sm text-slate-500 mt-1">Updates in real-time as calls complete</p>
        </div>
        
        {calls.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Agency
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Rating
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {calls.slice(0, 5).map((call) => (
                  <tr key={call.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                      {call.agency_name}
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
                      {call.initial_price !== call.final_price && call.final_price > 0 && (
                        <div className="text-xs text-slate-500">
                          Initial: ${call.initial_price.toLocaleString()}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(call.call_status)}`}>
                        {call.call_status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {format(new Date(call.timestamp), 'MMM dd, yyyy HH:mm')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {call.customer_satisfaction ? (
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="text-sm text-slate-600 ml-1">{call.customer_satisfaction}/5</span>
                        </div>
                      ) : (
                        <span className="text-sm text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <Phone className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No calls yet</h3>
            <p className="text-slate-500 mb-4">Start by browsing available services</p>
            <Link
              to="/services"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Browse Services
            </Link>
          </div>
        )}
      </div>

      {/* Real-Time Upcoming Bookings */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800">Upcoming Services</h2>
          <p className="text-sm text-slate-500 mt-1">Automatically created from completed calls</p>
        </div>
        
        {upcomingServices > 0 ? (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings
                .filter(b => b.status === 'scheduled')
                .slice(0, 4)
                .map((booking) => (
                  <div key={booking.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-slate-900">{booking.service_type}</h3>
                      <span className="text-sm font-medium text-green-600">
                        ${booking.final_price.toLocaleString()}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm text-slate-600">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        {format(new Date(booking.scheduled_date), 'MMM dd, yyyy')} at {booking.scheduled_time}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        {booking.address}
                      </div>
                      {booking.notes && (
                        <div className="text-xs text-slate-500 mt-2">
                          {booking.notes}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No upcoming services</h3>
            <p className="text-slate-500">Your scheduled services will appear here automatically after completing calls</p>
          </div>
        )}
      </div>
    </div>
  );
};