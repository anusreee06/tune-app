import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebaseConfig';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const timer = setTimeout(() => {
        if (user) {
          router.replace('/(tabs)');
        } else {
          router.replace('/login');
        }
      }, 2000);

      return () => clearTimeout(timer);
    });

    return () => unsubscribe();
  }, [router]);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>TUNE</Text>
      <Text style={styles.tagline}>Your Wellness &amp; Cycle Companion</Text>
      <ActivityIndicator size="large" color="#6B2D5C" style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FCEEF5', // Soft pastel pink background
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logo: {
    fontSize: 44,
    fontWeight: 'bold',
    color: '#6B2D5C', // Deep plum accent
    letterSpacing: 4,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 15,
    color: '#8E5572',
    marginBottom: 32,
    textAlign: 'center',
  },
  loader: {
    marginTop: 12,
  },
});