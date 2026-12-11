import React, { useState } from 'react';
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
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig';

const WELLNESS_ACTIVITIES = [
  {
    id: 'yoga',
    title: 'Gentle Cycle Yoga',
    duration: '15 mins',
    description: 'Cat-cow, child’s pose, and butterfly stretches to ease cramps.',
    icon: 'body-outline' as const,
  },
  {
    id: 'breathing',
    title: 'Deep Calm Breathing',
    duration: '5 mins',
    description: '4-7-8 breathing exercise to lower stress and boost mood.',
    icon: 'leaf-outline' as const,
  },
  {
    id: 'herbal',
    title: 'Warm Herbal Tea Break',
    duration: '10 mins',
    description: 'Chamomile or ginger tea to soothe bloating and relax muscles.',
    icon: 'cafe-outline' as const,
  },
  {
    id: 'sleep',
    title: 'Early Rest & Wind Down',
    duration: '8 hrs goal',
    description: 'Screen-free wind-down routine for balanced hormone recovery.',
    icon: 'moon-outline' as const,
  },
];

export default function WellnessScreen() {
  const [waterGlasses, setWaterGlasses] = useState(4);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleActivity = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveWellness = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Not Logged In', 'Please log in to save your wellness progress.');
      return;
    }

    setSaving(true);
    try {
      const todayKey = new Date().toISOString().split('T')[0];
      await addDoc(collection(db, 'users', user.uid, 'wellnessLogs'), {
        date: todayKey,
        waterGlasses,
        completedActivities: completedIds,
        createdAt: serverTimestamp(),
      });
      Alert.alert('Saved!', 'Your daily wellness & hydration log is saved.');
    } catch (error: any) {
      Alert.alert('Save Error', error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.headerTitle}>Wellness &amp; Care</Text>
        <Text style={styles.subtitle}>Daily self-care routines tailored for you</Text>

        {/* Hydration Tracker Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.titleWithIcon}>
              <Ionicons name="water" size={22} color="#6B2D5C" />
              <Text style={styles.cardTitle}>Daily Hydration</Text>
            </View>
            <Text style={styles.waterCount}>{waterGlasses} / 8 Glasses</Text>
          </View>

          <View style={styles.waterControls}>
            <TouchableOpacity
              style={styles.counterBtn}
              onPress={() => setWaterGlasses((prev) => Math.max(0, prev - 1))}
            >
              <Ionicons name="remove" size={20} color="#6B2D5C" />
            </TouchableOpacity>

            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${Math.min(100, (waterGlasses / 8) * 100)}%` },
                ]}
              />
            </View>

            <TouchableOpacity
              style={styles.counterBtn}
              onPress={() => setWaterGlasses((prev) => Math.min(12, prev + 1))}
            >
              <Ionicons name="add" size={20} color="#6B2D5C" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Daily Self-Care Checklist */}
        <Text style={styles.sectionTitle}>Today&apos;s Wellness Checklist</Text>
        {WELLNESS_ACTIVITIES.map((item) => {
          const isDone = completedIds.includes(item.id);
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.activityCard, isDone && styles.activityCardDone]}
              onPress={() => toggleActivity(item.id)}
            >
              <View style={styles.activityLeft}>
                <View style={styles.iconCircle}>
                  <Ionicons name={item.icon} size={22} color="#6B2D5C" />
                </View>
                <View style={styles.activityTextBox}>
                  <Text style={styles.activityTitle}>{item.title}</Text>
                  <Text style={styles.activityDuration}>{item.duration}</Text>
                  <Text style={styles.activityDesc}>{item.description}</Text>
                </View>
              </View>

              <Ionicons
                name={isDone ? 'checkmark-circle' : 'ellipse-outline'}
                size={26}
                color={isDone ? '#6B2D5C' : '#C996B0'}
              />
            </TouchableOpacity>
          );
        })}

        {/* Save Progress Button */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSaveWellness}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>Save Today&apos;s Wellness Log</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FCEEF5',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#6B2D5C',
  },
  subtitle: {
    fontSize: 14,
    color: '#8E5572',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#F3D1E2',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#4A1D3F',
  },
  waterCount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#6B2D5C',
  },
  waterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  counterBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F7D6E6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressBarBg: {
    flex: 1,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FCEEF5',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#6B2D5C',
    borderRadius: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6B2D5C',
    marginBottom: 12,
  },
  activityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#F3D1E2',
  },
  activityCardDone: {
    backgroundColor: '#FDF6FA',
    borderColor: '#6B2D5C',
  },
  activityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 10,
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F7D6E6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityTextBox: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#4A1D3F',
  },
  activityDuration: {
    fontSize: 12,
    fontWeight: '600',
    color: '#B07A96',
    marginVertical: 2,
  },
  activityDesc: {
    fontSize: 12,
    color: '#8E5572',
    lineHeight: 17,
  },
  saveButton: {
    backgroundColor: '#6B2D5C',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});