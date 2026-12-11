import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WellnessScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>TUNE Wellness</Text>
      <Text style={styles.subtitle}>Track • Understand • Nurture • Empower</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9FA', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1E293B' },
  subtitle: { fontSize: 13, color: '#64748B', marginTop: 4 },
});