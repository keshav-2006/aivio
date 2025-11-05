'use client';

import React, { useState, useEffect } from 'react';
import { useDigitalHumanVisibility } from '@/lib/digitalHumanVisibility';
import Image from 'next/image';

interface DigitalHumanVisibilityDemoProps {
  className?: string;
}

export default function DigitalHumanVisibilityDemo({ className }: DigitalHumanVisibilityDemoProps) {
  const {
    digitalHumans,
    loading,
    error,
    stats,
    loadDigitalHumans,
    checkVisibility,
    filterByVisibility
  } = useDigitalHumanVisibility();

  const [selectedFetchMode, setSelectedFetchMode] = useState<1 | 2 | 3>(1);
  const [showPublic, setShowPublic] = useState(true);
  const [showPrivate, setShowPrivate] = useState(true);
  const [selectedHumanId, setSelectedHumanId] = useState<string>('');
  const [visibilityCheck, setVisibilityCheck] = useState<boolean | null>(null);

  useEffect(() => {
    loadDigitalHumans(selectedFetchMode);
  }, [selectedFetchMode,loadDigitalHumans]);

  const handleCheckVisibility = async () => {
    if (!selectedHumanId) return;
    
    const isPublic = await checkVisibility(selectedHumanId);
    setVisibilityCheck(isPublic);
  };

  const filteredHumans = filterByVisibility(digitalHumans, showPublic, showPrivate);

  return (
    <div className={`p-6 bg-white rounded-lg shadow-lg ${className}`}>
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        🔍 Digital Human Visibility Manager
      </h2>

      {/* Fetch Mode Selection */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">📋 Fetch Mode</h3>
        <div className="flex gap-4">
          <button
            onClick={() => setSelectedFetchMode(1)}
            className={`px-4 py-2 rounded ${
              selectedFetchMode === 1 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            All (Public + Private)
          </button>
          <button
            onClick={() => setSelectedFetchMode(2)}
            className={`px-4 py-2 rounded ${
              selectedFetchMode === 2 
                ? 'bg-green-500 text-white' 
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            Public Only
          </button>
          <button
            onClick={() => setSelectedFetchMode(3)}
            className={`px-4 py-2 rounded ${
              selectedFetchMode === 3 
                ? 'bg-purple-500 text-white' 
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            Private Only
          </button>
        </div>
      </div>

      {/* Visibility Statistics */}
      {stats.total > 0 && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">📊 Visibility Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-gray-600">Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.public}</div>
              <div className="text-sm text-gray-600">Public ({stats.publicPercentage}%)</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.private}</div>
              <div className="text-sm text-gray-600">Private ({stats.privatePercentage}%)</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{filteredHumans.length}</div>
              <div className="text-sm text-gray-600">Filtered</div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Controls */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">🔧 Filter Controls</h3>
        <div className="flex gap-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showPublic}
              onChange={(e) => setShowPublic(e.target.checked)}
              className="mr-2"
            />
            Show Public
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showPrivate}
              onChange={(e) => setShowPrivate(e.target.checked)}
              className="mr-2"
            />
            Show Private
          </label>
        </div>
      </div>

      {/* Individual Visibility Check */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">🔍 Check Individual Visibility</h3>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Enter Digital Human ID"
            value={selectedHumanId}
            onChange={(e) => setSelectedHumanId(e.target.value)}
            className="flex-1 px-3 py-2 border rounded"
          />
          <button
            onClick={handleCheckVisibility}
            disabled={!selectedHumanId}
            className="px-4 py-2 bg-blue-500 text-white rounded disabled:bg-gray-300"
          >
            Check
          </button>
        </div>
        {visibilityCheck !== null && (
          <div className="mt-2 p-2 rounded bg-white">
            <span className={`font-semibold ${
              visibilityCheck ? 'text-green-600' : 'text-purple-600'
            }`}>
              {visibilityCheck ? '🌍 Public' : '🔒 Private'}
            </span>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading digital humans...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">❌ Error: {error}</p>
        </div>
      )}

      {/* Digital Humans List */}
      {!loading && !error && (
        <div>
          <h3 className="text-lg font-semibold mb-3">
            🤖 Digital Humans ({filteredHumans.length})
          </h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredHumans.map((human) => (
              <div
                key={human.digital_human_id}
                className="p-4 border rounded-lg hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{human.name}</h4>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    human.is_public 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-purple-100 text-purple-800'
                  }`}>
                    {human.is_public ? '🌍 Public' : '🔒 Private'}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  ID: {human.digital_human_id}
                </p>
                {human.avatar_url && (
                  <Image
                    src={human.avatar_url}
                    alt={human.name}
                    className="w-full h-32 object-cover rounded"
                  />
                )}
                <div className="mt-2 text-xs text-gray-500">
                  Actions: {human.actions?.length || 0}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredHumans.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-600">No digital humans found with current filters.</p>
        </div>
      )}
    </div>
  );
}
