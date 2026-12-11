import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig';
import { useRouter } from 'expo-router';

const MOODS = [
  { id: 'happy', label: 'Happy', icon: 'happy-outline' as const },
  { id: 'calm', label: 'Calm', icon: 'leaf-outline' as const },
  { id: 'tired', label: 'Tired', icon: 'battery-half-outline' as const },
  { id: 'cramps', label: 'Cramps', icon: 'fitness-outline' as const },
];

export default function HomeScreen() {
  const router = useRouter();
  const [userName, setUserName] = useState('Friend');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [savingLog, setSavingLog] = useState(false);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  useEffect(() => {
    const fetchUserName = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists() && userDoc.data().name) {
            setUserName(userDoc.data().name.split(' ')[0]);
          }
        }
      } catch (error) {
        console.log('Error loading user name:', error);
      }
    };

    fetchUserName();
  }, []);

  const handleQuickLog = async () => {
    if (!selectedMood) {
      Alert.alert('Select a Mood', 'Please tap how you are feeling today first.');
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Not Logged In', 'Please log in to save your daily check-in.');
      return;
    }

    setSavingLog(true);
    try {
      const todayKey = new Date().toISOString().split('T')[0];
      await addDoc(collection(db, 'users', user.uid, 'logs'), {
        date: todayKey,
        mood: selectedMood,
        createdAt: serverTimestamp(),
      });
      Alert.alert('Saved!', `Your "${selectedMood}" check-in for today has been saved.`);
      setSelectedMood(null);
    } catch (error: any) {
      Alert.alert('Save Error', error.message);
    } finally {
      setSavingLog(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Top Greeting Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.dateText}>{todayFormatted}</Text>
            <Text style={styles.greetingText}>Hello, {userName} 🌸</Text>
          </View>
          <TouchableOpacity
            style={styles.profileBadge}
            onPress={() => router.push('/(tabs)/profile')}
          >
            <Ionicons name="person" size={20} color="#6B2D5C" />
          </TouchableOpacity>
        </View>

        {/* Cycle Status Card */}
        <View style={styles.cycleCard}>
          <Text style={styles.cycleLabel}>CURRENT CYCLE PHASE</Text>
          <Text style={styles.cycleDay}>Day 12 • Follicular Phase</Text>
          <Text style={styles.cycleSubtext}>
            Energy levels are rising. Stay hydrated and keep track of your daily symptoms.
          </Text>
          <TouchableOpacity
            style={styles.calendarButton}
            onPress={() => router.push('/(tabs)/calendar')}
          >
            <Ionicons name="calendar-outline" size={18} color="#FFFFFF" />
            <Text style={styles.calendarButtonText}>Open Cycle Calendar</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Daily Check-In Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>How are you feeling today?</Text>
          <View style={styles.moodRow}>
            {MOODS.map((item) => {
              const isSelected = selectedMood === item.label;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.moodChip, isSelected && styles.moodChipSelected]}
                  onPress={() => setSelectedMood(item.label)}
                >
                  <Ionicons
                    name={item.icon}
                    size={22}
                    color={isSelected ? '#FFFFFF' : '#6B2D5C'}
                  />
                  <Text
                    style={[
                      styles.moodLabel,
                      isSelected && styles.moodLabelSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleQuickLog}
            disabled={savingLog}
          >
            {savingLog ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>Save Today&apos;s Check-In</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Quick Shortcuts */}
        <View style={styles.shortcutRow}>
          <TouchableOpacity
            style={styles.shortcutCard}
            onPress={() => router.push('/(tabs)/wellness')}
          >
            <Ionicons name="sparkles-outline" size={24} color="#6B2D5C" />
            <Text style={styles.shortcutTitle}>Wellness &amp; Yoga</Text>
            <Text style={styles.shortcutSub}>Daily care tips</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shortcutCard}
            onPress={() => router.push('/(tabs)/reports')}
          >
            <Ionicons name="bar-chart-outline" size={24} color="#6B2D5C" />
            <Text style={styles.shortcutTitle}>Cycle Reports</Text>
            <Text style={styles.shortcutSub}>View trends</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FCEEF5', // Soft pastel pink background
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  dateText: {
    fontSize: 13,
    color: '#8E5572',
    marginBottom: 2,
  },
  greetingText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#6B2D5C',
  },
  profileBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F7D6E6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cycleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#F3D1E2',
  },
  cycleLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#B07A96',
    letterSpacing: 1,
    marginBottom: 6,
  },
  cycleDay: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4A1D3F',
    marginBottom: 8,
  },
  cycleSubtext: {
    fontSize: 14,
    color: '#8E5572',
    lineHeight: 20,
    marginBottom: 16,
  },
  calendarButton: {
    backgroundColor: '#6B2D5C',
    borderRadius: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  calendarButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#F3D1E2',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#4A1D3F',
    marginBottom: 14,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  moodChip: {
    flex: 1,
    backgroundColor: '#FCEEF5',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3D1E2',
  },
  moodChipSelected: {
    backgroundColor: '#6B2D5C',
    borderColor: '#6B2D5C',
  },
  moodLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B2D5C',
    marginTop: 6,
  },
  moodLabelSelected: {
    color: '#FFFFFF',
  },
  saveButton: {
    backgroundColor: '#6B2D5C',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  shortcutRow: {
    flexDirection: 'row',
    gap: 12,
  },
  shortcutCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3D1E2',
  },
  shortcutTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#4A1D3F',
    marginTop: 10,
    marginBottom: 2,
  },
  shortcutSub: {
    fontSize: 12,
    color: '#8E5572',
  },
});