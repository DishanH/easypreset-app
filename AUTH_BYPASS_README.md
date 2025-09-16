# Authentication Bypass for Testing

This project includes an authentication bypass feature for development and testing purposes.

## How to Use

### 1. Enable/Disable Bypass Mode

Edit `config/auth-config.ts` and set `BYPASS_AUTH` to `true` or `false`:

```typescript
export const AUTH_CONFIG = {
  BYPASS_AUTH: true, // Set to false to use real Supabase authentication
  TEST_CREDENTIALS: {
    email: 'test@example.com',
    password: 'password123',
    name: 'Test User'
  }
};
```

### 2. Test Credentials

When bypass mode is enabled, use these credentials to sign in:
- **Email:** `test@example.com`
- **Password:** `password123`

### 3. Visual Indicator

When bypass mode is enabled, you'll see a test mode indicator on the sign-in screen showing the test credentials.

### 4. What Happens in Bypass Mode

- Authentication goes directly to mock user data instead of Supabase
- A mock user profile is created with test data
- Sign-out clears local state without calling Supabase
- All other Supabase calls are skipped during the auth flow

### 5. Switching Back to Real Authentication

To use real Supabase authentication:
1. Set `BYPASS_AUTH: false` in `config/auth-config.ts`
2. Restart your development server
3. The app will use normal Supabase authentication flow

## Important Notes

- **Never enable bypass mode in production builds**
- This is only for development and testing
- Make sure to test with real Supabase authentication before production deployment
- The bypass only affects the authentication flow - other app features work normally