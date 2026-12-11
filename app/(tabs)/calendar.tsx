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
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig';

interface CycleLog {
  id: string;
  startDate: string;
  flowIntensity: string;
}

const FLOW_OPTIONS = ['Light', 'Medium', 'Heavy'];

export default function CalendarScreen() {
  const [selectedFlow, setSelectedFlow] = useState('Medium');
  const [logs, setLogs] = useState<CycleLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const todayDate = new Date().toISOString().split('T')[0];

  const fetchCycleLogs = async () => {
    const user = auth.currentUser;
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const q = query(
        collection(db, 'users', user.uid, 'cycles'),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const fetchedLogs: CycleLog[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        startDate: doc.data().startDate || '',
        flowIntensity: doc.data().flowIntensity || 'Medium',
      }));
      setLogs(fetchedLogs);
    } catch (error) {
      console.log('Error fetching cycles:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCycleLogs();
  }, []);

  const handleLogPeriodToday = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Not Logged In', 'Please log in to record your cycle.');
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, 'users', user.uid, 'cycles'), {
        startDate: todayDate,
        flowIntensity: selectedFlow,
        createdAt: serverTimestamp(),
      });
      Alert.alert('Logged!', `Period start logged for ${todayDate} (${selectedFlow} flow).`);
      fetchCycleLogs();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.headerTitle}>Cycle Calendar</Text>
        <Text style={styles.subtitle}>Track your period dates &amp; flow</Text>

        {/* Log Period Card */}
        <View style={styles.card}>
          <View style={styles.dateRow}>
            <Ionicons name="calendar" size={22} color="#6B2D5C" />
            <Text style={styles.dateLabel}>Today: {todayDate}</Text>
          </View>

          <Text style={styles.sectionLabel}>Select Flow Intensity</Text>
          <View style={styles.flowRow}>
            {FLOW_OPTIONS.map((flow) => {
              const isSelected = selectedFlow === flow;
              return (
                <TouchableOpacity
                  key={flow}
                  style={[styles.flowChip, isSelected && styles.flowChipSelected]}
                  onPress={() => setSelectedFlow(flow)}
                >
                  <Text
                    style={[
                      styles.flowText,
                      isSelected && styles.flowTextSelected,
                    ]}
                  >
                    {flow}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleLogPeriodToday}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="water-outline" size={20} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>Log Period Today</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Past Cycle History */}
        <Text style={styles.historyTitle}>Logged Period History</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#6B2D5C" style={{ marginTop: 20 }} />
        ) : logs.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No period dates logged yet. Tap &quot;Log Period Today&quot; above to save your first entry!
            </Text>
          </View>
        ) : (
          logs.map((item) => (
            <View key={item.id} style={styles.historyItem}>
              <View style={styles.historyLeft}>
                <View style={styles.dot} />
                <View>
                  <Text style={styles.historyDate}>{item.startDate}</Text>
                  <Text style={styles.historySub}>Period Logged</Text>
                </View>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.flowIntensity}</Text>
              </View>
            </View>
          ))
        )}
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
    borderRadius: 22,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#F3D1E2',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  dateLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A1D3F',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E5572',
    marginBottom: 10,
  },
  flowRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  flowChip: {
    flex: 1,
    backgroundColor: '#FCEEF5',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3D1E2',
  },
  flowChipSelected: {
    backgroundColor: '#6B2D5C',
    borderColor: '#6B2D5C',
  },
  flowText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B2D5C',
  },
  flowTextSelected: {
    color: '#FFFFFF',
  },
  primaryButton: {
    backgroundColor: '#6B2D5C',
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6B2D5C',
    marginBottom: 12,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F3D1E2',
  },
  emptyText: {
    fontSize: 14,
    color: '#8E5572',
    textAlign: 'center',
    lineHeight: 20,
  },
  historyItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3D1E2',
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#D94E8F',
  },
  historyDate: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#4A1D3F',
  },
  historySub: {
    fontSize: 12,
    color: '#8E5572',
  },
  badge: {
    backgroundColor: '#F7D6E6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6B2D5C',
  },
});