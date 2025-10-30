/**
 * Digital Human Visibility Management
 * Handles public/private digital human detection and filtering
 */

import { useState } from 'react';

export interface DigitalHuman {
  digital_human_id: string;
  name: string;
  avatar_url: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  actions: any[];
  is_public: boolean;
}

export interface Timbre {
  timbre_id: string;
  name: string;
  gender: string;
  language: string;
  region: string;
}

export class DigitalHumanVisibilityManager {
  
  /**
   * Get all digital humans (public + private)
   */
  static async getAllDigitalHumans(): Promise<DigitalHuman[]> {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    const response = await fetch(`${backendUrl}/api/zego/digital-humans?fetchMode=1`);
    const data = await response.json();
    return data.digital_humans || [];
  }

  /**
   * Get only public digital humans
   */
  static async getPublicDigitalHumans(): Promise<DigitalHuman[]> {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    const response = await fetch(`${backendUrl}/api/zego/digital-humans?fetchMode=2`);
    const data = await response.json();
    return data.digital_humans || [];
  }

  /**
   * Get only private digital humans
   */
  static async getPrivateDigitalHumans(): Promise<DigitalHuman[]> {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    const response = await fetch(`${backendUrl}/api/zego/digital-humans?fetchMode=3`);
    const data = await response.json();
    return data.digital_humans || [];
  }

  /**
   * Check if a specific digital human is public
   */
  static async isDigitalHumanPublic(digitalHumanId: string): Promise<boolean> {
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
      const response = await fetch(`${backendUrl}/api/zego/digital-human/${digitalHumanId}`);
      const data = await response.json();
      return data.digital_human?.is_public || false;
    } catch (error) {
      console.error('Error checking digital human visibility:', error);
      return false;
    }
  }

  /**
   * Get public timbres (available to everyone)
   */
  static async getPublicTimbres(): Promise<Timbre[]> {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    const response = await fetch(`${backendUrl}/api/zego/timbres`);
    const data = await response.json();
    return data.timbres || [];
  }

  /**
   * Get private timbres for a specific digital human
   */
  static async getPrivateTimbres(digitalHumanId: string): Promise<Timbre[]> {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    const response = await fetch(`${backendUrl}/api/zego/timbres?digitalHumanId=${digitalHumanId}`);
    const data = await response.json();
    return data.timbres || [];
  }

  /**
   * Filter digital humans by visibility
   */
  static filterByVisibility(digitalHumans: DigitalHuman[], showPublic: boolean, showPrivate: boolean): DigitalHuman[] {
    return digitalHumans.filter(human => {
      if (showPublic && showPrivate) return true; // Show all
      if (showPublic && human.is_public) return true; // Show only public
      if (showPrivate && !human.is_public) return true; // Show only private
      return false;
    });
  }

  /**
   * Get visibility statistics
   */
  static getVisibilityStats(digitalHumans: DigitalHuman[]): {
    total: number;
    public: number;
    private: number;
    publicPercentage: number;
    privatePercentage: number;
  } {
    const total = digitalHumans.length;
    const publicCount = digitalHumans.filter(h => h.is_public).length;
    const privateCount = total - publicCount;
    
    return {
      total,
      public: publicCount,
      private: privateCount,
      publicPercentage: total > 0 ? Math.round((publicCount / total) * 100) : 0,
      privatePercentage: total > 0 ? Math.round((privateCount / total) * 100) : 0
    };
  }
}

/**
 * React Hook for Digital Human Visibility
 */
export function useDigitalHumanVisibility() {
  const [digitalHumans, setDigitalHumans] = useState<DigitalHuman[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDigitalHumans = async (fetchMode: 1 | 2 | 3 = 1) => {
    setLoading(true);
    setError(null);
    
    try {
      let humans: DigitalHuman[];
      
      switch (fetchMode) {
        case 1:
          humans = await DigitalHumanVisibilityManager.getAllDigitalHumans();
          break;
        case 2:
          humans = await DigitalHumanVisibilityManager.getPublicDigitalHumans();
          break;
        case 3:
          humans = await DigitalHumanVisibilityManager.getPrivateDigitalHumans();
          break;
        default:
          humans = await DigitalHumanVisibilityManager.getAllDigitalHumans();
      }
      
      setDigitalHumans(humans);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load digital humans');
    } finally {
      setLoading(false);
    }
  };

  const checkVisibility = async (digitalHumanId: string): Promise<boolean> => {
    return await DigitalHumanVisibilityManager.isDigitalHumanPublic(digitalHumanId);
  };

  const stats = DigitalHumanVisibilityManager.getVisibilityStats(digitalHumans);

  return {
    digitalHumans,
    loading,
    error,
    stats,
    loadDigitalHumans,
    checkVisibility,
    filterByVisibility: DigitalHumanVisibilityManager.filterByVisibility
  };
}
