import React, { useEffect } from 'react';
import { router } from 'expo-router';
import { useAuth } from '../contexts';
import { storage } from '../lib/storage';
import { LoadingScreen } from '../src/shared/components/feedback';

export default function HomeScreen() {
  const { user, isLoading: authLoading } = useAuth();
  const [isOnboardingComplete, setIsOnboardingComplete] = React.useState<boolean | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  // Check onboarding status
  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const onboardingStatus = await storage.getOnboardingStatus();
        setIsOnboardingComplete(onboardingStatus);
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        setIsOnboardingComplete(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkOnboarding();
  }, []);

  // Handle navigation based on auth and onboarding state
  useEffect(() => {
    console.log('Navigation effect triggered:', {
      isLoading,
      authLoading,
      isOnboardingComplete,
      userAuthenticated: user?.isAuthenticated,
      userName: user?.name
    }); // Debug log
    
    if (isLoading || authLoading || isOnboardingComplete === null) return;

    if (!isOnboardingComplete) {
      // User hasn't completed onboarding
      console.log('Navigating to onboarding'); // Debug log
      router.replace('/onboarding');
    } else if (user?.isAuthenticated) {
      // User is authenticated, go to main app
      console.log('User is authenticated, navigating to tabs'); // Debug log
      router.replace('/tabs');
    } else {
      // User completed onboarding but not authenticated
      console.log('User not authenticated, navigating to auth'); // Debug log
      router.replace('/auth');
    }
  }, [user, isOnboardingComplete, isLoading, authLoading]);

  // Show loading screen while determining initial route
  return <LoadingScreen />;
} 