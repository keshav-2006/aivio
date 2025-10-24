"use client";
import React, { useState } from 'react';
import { Check, X } from 'lucide-react';

interface PricingTier {
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  notIncluded?: string[];
  popular?: boolean;
  buttonText: string;
}

const PricingPage: React.FC = () => {
  const [isAnnual, setIsAnnual] = useState(false);

  const pricingTiers: PricingTier[] = [
    {
      name: "Starter",
      description: "Perfect for individuals and small projects",
      monthlyPrice: 9,
      annualPrice: 90,
      features: [
        "Up to 5 projects",
        "10GB storage",
        "Email support",
        "Basic analytics",
        "SSL certificate",
        "Mobile responsive"
      ],
      notIncluded: [
        "Priority support",
        "Custom integrations",
        "Advanced analytics"
      ],
      buttonText: "Get Started"
    },
    {
      name: "Professional",
      description: "Ideal for growing businesses and teams",
      monthlyPrice: 29,
      annualPrice: 290,
      features: [
        "Unlimited projects",
        "100GB storage",
        "Priority email & chat support",
        "Advanced analytics",
        "Custom domain",
        "Team collaboration",
        "API access",
        "Webhook integrations",
        "Export data"
      ],
      notIncluded: [
        "Phone support",
        "Custom integrations"
      ],
      popular: true,
      buttonText: "Start Free Trial"
    },
    {
      name: "Enterprise",
      description: "For large organizations with custom needs",
      monthlyPrice: 99,
      annualPrice: 990,
      features: [
        "Unlimited everything",
        "1TB storage",
        "24/7 phone & chat support",
        "Advanced analytics & reporting",
        "Custom integrations",
        "Dedicated account manager",
        "SSO & SAML",
        "Custom SLA",
        "White-label options",
        "Advanced security",
        "Audit logs"
      ],
      buttonText: "Contact Sales"
    }
  ];

  const getPrice = (tier: PricingTier) => {
    return isAnnual ? tier.annualPrice : tier.monthlyPrice;
  };

  const getSavings = (tier: PricingTier) => {
    const monthlyCost = tier.monthlyPrice * 12;
    const annualCost = tier.annualPrice;
    return monthlyCost - annualCost;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-16 px-4">
      <div className="max-w-8xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent mb-6">
            Choose Your Perfect Plan
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
            Scale your business with our flexible pricing options. Start free and upgrade as you grow.
          </p>
          
          {/* Toggle Switch */}
          <div className="flex items-center justify-center space-x-4 mb-12">
            <span className={`font-semibold ${!isAnnual ? 'text-blue-600' : 'text-gray-500'}`}>
              Monthly
            </span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-lg ${
                isAnnual ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-300 shadow-md ${
                  isAnnual ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`font-semibold ${isAnnual ? 'text-blue-600' : 'text-gray-500'}`}>
              Annual
            </span>
            {isAnnual && (
              <span className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 text-sm font-semibold px-4 py-2 rounded-full shadow-sm">
                🎉 Save up to 17%
              </span>
            )}
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto items-stretch">
          {pricingTiers.map((tier, index) => (
            <div
              key={tier.name}
              className={`relative rounded-3xl p-8 transition-all duration-500 hover:scale-105 hover:shadow-2xl flex-1 ${
                tier.popular
                  ? 'bg-gradient-to-br from-blue-50 to-indigo-100 border-2 border-blue-400 shadow-xl transform scale-105 ring-4 ring-blue-100 ring-opacity-50'
                  : 'bg-gradient-to-br from-white to-gray-50 border border-gray-200 shadow-lg hover:shadow-xl'
              }`}
            >
              {tier.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg">
                    ⭐ Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{tier.name}</h3>
                  <p className="text-gray-600 text-sm mb-4">{tier.description}</p>
                </div>
                
                <div className="mb-4 relative">
                  <div className="flex items-baseline justify-center">
                    <span className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                      ${getPrice(tier)}
                    </span>
                    <span className="text-gray-500 ml-2 text-sm">
                      /{isAnnual ? 'year' : 'month'}
                    </span>
                  </div>
                  
                  {isAnnual && (
                    <div className="mt-2">
                      <span className="inline-block bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-full">
                        💰 Save ${getSavings(tier)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <button
                className={`w-full py-3 px-4 rounded-xl font-semibold transition-all duration-300 mb-6 transform hover:scale-105 text-sm ${
                  tier.popular
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
                    : 'bg-gradient-to-r from-gray-800 to-gray-700 text-white hover:from-gray-900 hover:to-gray-800 shadow-md hover:shadow-lg'
                }`}
              >
                {tier.buttonText}
              </button>

              <div className="space-y-3 flex-1">
                <div className="border-t border-gray-200 pt-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    Everything included:
                  </h4>
                  <div className="space-y-2">
                    {tier.features.map((feature) => (
                      <div key={feature} className="flex items-start space-x-2">
                        <div className="flex-shrink-0 w-4 h-4 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                          <Check className="h-2.5 w-2.5 text-green-600" />
                        </div>
                        <span className="text-gray-700 text-xs leading-relaxed">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {tier.notIncluded && tier.notIncluded.length > 0 && (
                  <div className="pt-3 border-t border-gray-100">
                    <h5 className="font-medium text-gray-500 mb-2 text-xs flex items-center">
                      <div className="w-2 h-2 bg-gray-400 rounded-full mr-2"></div>
                      Not included:
                    </h5>
                    <div className="space-y-1">
                      {tier.notIncluded.map((feature) => (
                        <div key={feature} className="flex items-start space-x-2">
                          <div className="flex-shrink-0 w-4 h-4 bg-gray-100 rounded-full flex items-center justify-center mt-0.5">
                            <X className="h-2.5 w-2.5 text-gray-400" />
                          </div>
                          <span className="text-gray-500 text-xs leading-relaxed">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-20 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            Frequently Asked Questions
          </h2>
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-2">Can I change my plan anytime?</h3>
              <p className="text-gray-600">
                Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-2">Is there a free trial?</h3>
              <p className="text-gray-600">
                We offer a 14-day free trial for the Professional plan. No credit card required.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-2">What payment methods do you accept?</h3>
              <p className="text-gray-600">
                We accept all major credit cards, PayPal, and wire transfers for Enterprise plans.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;