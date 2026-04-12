import React, { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import { AgencyCard } from '../../components/AgencyCard';
import { Agency } from '../../types';
import { getAgencies } from '../../utils/storage';

export const Services: React.FC = () => {
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [filteredAgencies, setFilteredAgencies] = useState<Agency[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const loadedAgencies = getAgencies();
    setAgencies(loadedAgencies);
    setFilteredAgencies(loadedAgencies);
  }, []);

  useEffect(() => {
    let filtered = agencies;

    if (searchTerm) {
      filtered = filtered.filter(agency =>
        agency.agency_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agency.service_types.some(service =>
          service.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(agency =>
        agency.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    setFilteredAgencies(filtered);
  }, [agencies, searchTerm, selectedCategory]);

  const categories = ['all', ...Array.from(new Set(agencies.map(a => a.category)))];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-slate-800 mb-4">
          Available Services
        </h1>
        <p className="text-xl text-slate-600">
          Browse verified service providers and get instant AI-powered quotes
        </p>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Search agencies or services..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="pl-10 pr-8 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white min-w-[150px]"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Agencies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAgencies.map(agency => (
          <AgencyCard key={agency.id} agency={agency} />
        ))}
      </div>

      {filteredAgencies.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-slate-700 mb-2">No agencies found</h3>
          <p className="text-slate-500">Try adjusting your search terms or filters.</p>
        </div>
      )}
    </div>
  );
};