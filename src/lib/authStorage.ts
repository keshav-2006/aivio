/**
 * Authentication Storage Utility
 * Handles reading/writing auth data from both localStorage and sessionStorage
 * based on "Remember Me" functionality
 */

export const authStorage = {
  /**
   * Get a value from either localStorage or sessionStorage
   */
  getItem: (key: string): string | null => {
    if (typeof window === 'undefined') return null;
    
    // Check localStorage first (persistent)
    const localValue = localStorage.getItem(key);
    if (localValue) return localValue;
    
    // Fall back to sessionStorage (temporary)
    return sessionStorage.getItem(key);
  },

  /**
   * Set a value in the appropriate storage
   */
  setItem: (key: string, value: string, persistent: boolean = false): void => {
    if (typeof window === 'undefined') return;
    
    const storage = persistent ? localStorage : sessionStorage;
    storage.setItem(key, value);
  },

  /**
   * Remove a value from both storages
   */
  removeItem: (key: string): void => {
    if (typeof window === 'undefined') return;
    
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  },

  /**
   * Clear all auth data from both storages
   */
  clearAuth: (): void => {
    if (typeof window === 'undefined') return;
    
    const authKeys = [
      'token',
      'userData',
      'email',
      'userId',
      'userRole',
      'username',
      'name',
      'tokenIssuedAt',
      'tokenExpiresAt',
      'rememberMe',
      'profileBuildResult'  // Clear profile data to prevent showing old user's profile
    ];
    
    authKeys.forEach(key => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
  },

  /**
   * Check if user has a valid session
   */
  hasValidSession: (): boolean => {
    if (typeof window === 'undefined') return false;
    
    const token = authStorage.getItem('token');
    const tokenExpiresAt = authStorage.getItem('tokenExpiresAt');
    
    if (!token) return false;
    
    if (tokenExpiresAt) {
      const expiryTime = parseInt(tokenExpiresAt) * 1000;
      return Date.now() < expiryTime;
    }
    
    return true;
  },

  /**
   * Get current user data
   */
  getUserData: () => {
    if (typeof window === 'undefined') return null;
    
    const userId = authStorage.getItem('userId');
    const userRole = authStorage.getItem('userRole');
    const username = authStorage.getItem('username');
    const email = authStorage.getItem('email');
    const name = authStorage.getItem('name');
    
    if (!userId || !userRole) return null;
    
    return {
      userId,
      userRole,
      username,
      email,
      name
    };
  }
};

