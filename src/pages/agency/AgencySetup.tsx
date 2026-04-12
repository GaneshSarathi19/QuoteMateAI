import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building, Tag, DollarSign, Plus, X, MapPin, Clock, Mail, Phone } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { addAgency, getAgencyByOwner, updateAgency } from '../../utils/storage';

export const AgencySetup: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    agency_name: '',
    category: '',
    pricing_rules: '',
    min_price: '',
    max_price: '',
    description: '',
    location: '',
    business_hours: '',
    contact_email: '',
    contact_phone: ''
  });
  const [serviceTypes, setServiceTypes] = useState<string[]>(['']);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      const existingAgency = getAgencyByOwner(user.id);
      if (existingAgency) {
        setIsEditing(true);
        setFormData({
          agency_name: existingAgency.agency_name,
          category: existingAgency.category,
          pricing_rules: existingAgency.pricing_rules,
          min_price: existingAgency.min_price.toString(),
          max_price: existingAgency.max_price.toString(),
          description: existingAgency.description || '',
          location: existingAgency.location || '',
          business_hours: existingAgency.business_hours || '',
          contact_email: existingAgency.contact_email || '',
          contact_phone: existingAgency.contact_phone || ''
        });
        setServiceTypes(existingAgency.service_types);
      }
    }
  }, [user]);

  const handleAddService = () => {
    setServiceTypes([...serviceTypes, '']);
  };

  const handleRemoveService = (index: number) => {
    setServiceTypes(serviceTypes.filter((_, i) => i !== index));
  };

  const handleServiceChange = (index: number, value: string) => {
    const updated = [...serviceTypes];
    updated[index] = value;
    setServiceTypes(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);

    try {
      const validServices = serviceTypes.filter(service => service.trim() !== '');
      
      const agencyData = {
        agency_name: formData.agency_name,
        category: formData.category,
        service_types: validServices,
        pricing_rules: formData.pricing_rules,
        min_price: parseInt(formData.min_price),
        max_price: parseInt(formData.max_price),
        description: formData.description,
        location: formData.location,
        business_hours: formData.business_hours,
        contact_email: formData.contact_email,
        contact_phone: formData.contact_phone,
        owner_id: user.id
      };

      if (isEditing) {
        const existingAgency = getAgencyByOwner(user.id);
        if (existingAgency) {
          await updateAgency(existingAgency.id, agencyData);
        }
      } else {
        await addAgency(agencyData);
      }

      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving agency:', error);
      alert('There was an error saving your agency. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
          <h1 className="text-3xl font-bold mb-2">
            {isEditing ? 'Edit Agency Profile' : 'Create Agency Profile'}
          </h1>
          <p className="opacity-90">
            {isEditing 
              ? 'Update your agency information and service offerings.'
              : 'Set up your service agency and start receiving AI-powered leads today.'
            }
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Basic Information */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-800 border-b border-slate-200 pb-2">
              Basic Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <Building className="inline h-4 w-4 mr-2" />
                  Agency Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.agency_name}
                  onChange={(e) => setFormData({ ...formData, agency_name: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Your Agency Name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <Tag className="inline h-4 w-4 mr-2" />
                  Category *
                </label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a category</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Landscaping">Landscaping</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="Electrical">Electrical</option>
                  <option value="HVAC">HVAC</option>
                  <option value="Roofing">Roofing</option>
                  <option value="Painting">Painting</option>
                  <option value="Pest Control">Pest Control</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Brief description of your agency and services..."
              />
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-800 border-b border-slate-200 pb-2">
              Contact Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <Mail className="inline h-4 w-4 mr-2" />
                  Contact Email
                </label>
                <input
                  type="email"
                  value={formData.contact_email}
                  onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="contact@youragency.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <Phone className="inline h-4 w-4 mr-2" />
                  Contact Phone
                </label>
                <input
                  type="tel"
                  value={formData.contact_phone}
                  onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <MapPin className="inline h-4 w-4 mr-2" />
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="City, State"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <Clock className="inline h-4 w-4 mr-2" />
                  Business Hours
                </label>
                <input
                  type="text"
                  value={formData.business_hours}
                  onChange={(e) => setFormData({ ...formData, business_hours: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Mon-Fri 8AM-6PM"
                />
              </div>
            </div>
          </div>

          {/* Services */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-800 border-b border-slate-200 pb-2">
              Services Offered
            </h2>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Service Types *
              </label>
              {serviceTypes.map((service, index) => (
                <div key={index} className="flex items-center space-x-2 mb-2">
                  <input
                    type="text"
                    value={service}
                    onChange={(e) => handleServiceChange(index, e.target.value)}
                    className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Pipe Repair, Drain Cleaning"
                  />
                  {serviceTypes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveService(index)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={handleAddService}
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Add Service Type</span>
              </button>
            </div>
          </div>

          {/* Pricing */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-800 border-b border-slate-200 pb-2">
              Pricing Structure
            </h2>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Pricing Rules *
              </label>
              <textarea
                required
                value={formData.pricing_rules}
                onChange={(e) => setFormData({ ...formData, pricing_rules: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., $100 per pipe repair, $90 per additional pipe, $150 for drain cleaning, minimum $250"
              />
              <p className="text-sm text-slate-500 mt-1">
                Describe your pricing structure that the AI will use during negotiations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <DollarSign className="inline h-4 w-4 mr-2" />
                  Minimum Price *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.min_price}
                  onChange={(e) => setFormData({ ...formData, min_price: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="250"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <DollarSign className="inline h-4 w-4 mr-2" />
                  Maximum Price *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.max_price}
                  onChange={(e) => setFormData({ ...formData, max_price: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="1500"
                />
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-800 mb-2">🤖 AI Agent Training</h3>
            <p className="text-sm text-blue-700">
              Your AI agent will be trained with your pricing rules and service types. 
              It will handle customer calls professionally, ask relevant questions, 
              and negotiate within your specified price range.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 px-6 rounded-lg font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>{isEditing ? 'Updating...' : 'Creating Agency...'}</span>
              </div>
            ) : (
              isEditing ? 'Update Agency Profile' : 'Create Agency Profile'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};