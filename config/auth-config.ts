/**
 * Authentication configuration for development and testing
 */

export const AUTH_CONFIG = {
  /**
   * Set to true to bypass Supabase authentication for testing
   * When true, use the test credentials below for login
   */
  BYPASS_AUTH: true,

  /**
   * Test credentials for bypassing authentication
   * Only used when BYPASS_AUTH is true
   */
  TEST_CREDENTIALS: {
    email: 'test@example.com',
    password: 'password123',
    name: 'Test User'
  }
};

/**
 * Helper function to check if we're in bypass mode
 */
export const isAuthBypassEnabled = (): boolean => {
  return AUTH_CONFIG.BYPASS_AUTH;
};

/**
 * Helper function to get test credentials
 */
export const getTestCredentials = () => {
  return AUTH_CONFIG.TEST_CREDENTIALS;
};