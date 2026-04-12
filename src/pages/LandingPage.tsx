import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Users, Building, TrendingUp, Star, CheckCircle } from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Navigation */}
      <nav className="bg-white shadow-lg border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                <Phone className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Quotemate AI
                </h1>
                <p className="text-xs text-slate-500 -mt-1">Let your customers talk. Let AI quote. Let you win.</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Link
                to="/auth/login"
                className="text-slate-600 hover:text-slate-900 px-4 py-2 rounded-lg transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/auth/register"
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Bolt.new Badge - Desktop (Top Right) */}
      <div className="fixed top-20 right-4 z-50 hidden md:block">
        <a
          href="https://bolt.new/"
          target="_blank"
          rel="noopener noreferrer"
          className="group block transform hover:scale-110 transition-all duration-300 hover:shadow-2xl"
        >
          <img
            src="/black_circle_360x360.png"
            alt="Built with Bolt.new"
            className="w-16 h-16 lg:w-20 lg:h-20 rounded-full shadow-lg hover:shadow-xl transition-shadow duration-300"
          />
        </a>
      </div>

      {/* Bolt.new Badge - Mobile (Bottom Right) */}
      <div className="fixed bottom-4 right-4 z-50 md:hidden">
        <a
          href="https://bolt.new/"
          target="_blank"
          rel="noopener noreferrer"
          className="group block transform hover:scale-110 transition-all duration-300"
        >
          <img
            src="/black_circle_360x360.png"
            alt="Built with Bolt.new"
            className="w-12 h-12 rounded-full shadow-lg hover:shadow-xl transition-shadow duration-300"
          />
        </a>
      </div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-800 mb-6">
            AI-Powered Service
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent block">
              Quotations
            </span>
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
            Connect customers with service providers through intelligent AI conversations. 
            Get instant quotes, negotiate prices, and book services - all through natural phone calls.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link
              to="/auth/register"
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
            >
              Get Started
            </Link>
            <Link
              to="/auth/login"
              className="border-2 border-slate-300 text-slate-700 px-8 py-4 rounded-lg font-semibold text-lg hover:border-slate-400 transition-colors"
            >
              Sign In
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Customer Card */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-l-4 border-blue-500">
              <Users className="h-12 w-12 text-blue-500 mb-4" />
              <h3 className="text-2xl font-bold text-slate-800 mb-4">For Customers</h3>
              <ul className="text-left space-y-3 text-slate-600">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Browse verified service providers
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Get instant AI-powered quotes
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Negotiate prices through AI
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Book services seamlessly
                </li>
              </ul>
              <Link
                to="/auth/register"
                className="inline-block mt-6 bg-blue-100 text-blue-700 px-6 py-3 rounded-lg font-medium hover:bg-blue-200 transition-colors"
              >
                Join as Customer
              </Link>
            </div>

            {/* Agency Card */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-l-4 border-purple-500">
              <Building className="h-12 w-12 text-purple-500 mb-4" />
              <h3 className="text-2xl font-bold text-slate-800 mb-4">For Agencies</h3>
              <ul className="text-left space-y-3 text-slate-600">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  AI agents handle customer calls
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Automated quote generation
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Advanced analytics dashboard
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Lead management system
                </li>
              </ul>
              <Link
                to="/auth/register"
                className="inline-block mt-6 bg-purple-100 text-purple-700 px-6 py-3 rounded-lg font-medium hover:bg-purple-200 transition-colors"
              >
                Join as Agency
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-4">
              Powered by Advanced AI Technology
            </h2>
            <p className="text-xl text-slate-600">
              Experience the future of service quotations with ElevenLabs integration
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-full w-16 h-16 mx-auto mb-4">
                <Phone className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Natural Conversations</h3>
              <p className="text-slate-600">
                AI agents conduct natural, professional phone conversations with customers
              </p>
            </div>

            <div className="text-center">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-full w-16 h-16 mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Smart Analytics</h3>
              <p className="text-slate-600">
                Comprehensive dashboards with revenue tracking and customer insights
              </p>
            </div>

            <div className="text-center">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-full w-16 h-16 mx-auto mb-4">
                <Star className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Quality Service</h3>
              <p className="text-slate-600">
                Verified agencies with quality ratings and customer feedback
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Transform Your Business?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of customers and agencies already using Quotemate AI
          </p>
          <Link
            to="/auth/register"
            className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
          >
            Get Started Today
          </Link>
        </div>
      </div>

      {/* Footer with Bolt.new Credit */}
      <footer className="bg-slate-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <p className="text-slate-400">© 2025 Quotemate AI. All rights reserved.</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-slate-400">Built with</span>
              <a
                href="https://bolt.new/"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center space-x-2 hover:opacity-80 transition-opacity"
              >
                <img
                  src="/black_circle_360x360.png"
                  alt="Bolt.new"
                  className="w-8 h-8 rounded-full"
                />
                <span className="font-bold text-white">Bolt.new</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};