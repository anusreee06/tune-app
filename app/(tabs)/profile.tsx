import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const router = useRouter();
  const [userName, setUserName] = useState('TUNE User');
  const [userEmail, setUserEmail] = useState('');
  const [cycleLength, setCycleLength] = useState('28');
  const [loading, setLoading] = useState(true);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCycle, setEditCycle] = useState('28');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const currentUser = auth.currentUser;
        if (currentUser) {
          setUserEmail(currentUser.email || '');
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userSnap = await getDoc(userDocRef);
          if (userSnap.exists()) {
            const data = userSnap.data();
            if (data.name) setUserName(data.name);
            if (data.cycleLength) setCycleLength(String(data.cycleLength));
          }
        }
      } catch (error) {
        console.log('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const openEditModal = () => {
    setEditName(userName);
    setEditCycle(cycleLength);
    setEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Missing Name', 'Please enter your name.');
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser) return;

    setSaving(true);
    try {
      const parsedCycle = parseInt(editCycle, 10) || 28;
      await updateDoc(doc(db, 'users', currentUser.uid), {
        name: editName.trim(),
        cycleLength: parsedCycle,
      });
      setUserName(editName.trim());
      setCycleLength(String(parsedCycle));
      setEditModalVisible(false);
      Alert.alert('Updated', 'Your profile details have been saved.');
    } catch (error: any) {
      Alert.alert('Update Error', error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of TUNE?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          try {
            await signOut(auth);
            router.replace('/welcome');
          } catch (error: any) {
            Alert.alert('Logout Error', error.message);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.headerTitle}>Profile</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitial}>
              {userName ? userName.charAt(0).toUpperCase() : 'T'}
            </Text>
          </View>

          {loading ? (
            <ActivityIndicator size="small" color="#6B2D5C" style={{ marginTop: 10 }} />
          ) : (
            <>
              <Text style={styles.userName}>{userName}</Text>
              <Text style={styles.userEmail}>{userEmail}</Text>
              <View style={styles.cyclePill}>
                <Ionicons name="calendar-outline" size={14} color="#6B2D5C" />
                <Text style={styles.cyclePillText}>
                  Cycle Length: {cycleLength} Days
                </Text>
              </View>
            </>
          )}
        </View>

        <View style={styles.menuCard}>
          <TouchableOpacity style={styles.menuItem} onPress={openEditModal}>
            <View style={styles.menuLeft}>
              <Ionicons name="create-outline" size={22} color="#6B2D5C" />
              <Text style={styles.menuText}>Edit Name &amp; Cycle Length</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#B07A96" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() =>
              Alert.alert('Reminders', 'Daily wellness reminders are active.')
            }
          >
            <View style={styles.menuLeft}>
              <Ionicons name="notifications-outline" size={22} color="#6B2D5C" />
              <Text style={styles.menuText}>Cycle &amp; Wellness Reminders</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#B07A96" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() =>
              Alert.alert(
                'Privacy & Data',
                'Your health and cycle logs are securely stored in your personal Firebase account.'
              )
            }
          >
            <View style={styles.menuLeft}>
              <Ionicons name="lock-closed-outline" size={22} color="#6B2D5C" />
              <Text style={styles.menuText}>Privacy &amp; Data</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#B07A96" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={editModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Edit Profile</Text>

            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={editName}
              onChangeText={setEditName}
              placeholder="Your Name"
              placeholderTextColor="#B07A96"
            />

            <Text style={styles.inputLabel}>Average Cycle Length (Days)</Text>
            <TextInput
              style={styles.input}
              value={editCycle}
              onChangeText={setEditCycle}
              keyboardType="numeric"
              placeholder="28"
              placeholderTextColor="#B07A96"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSaveProfile}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveBtnText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FCEEF5' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#6B2D5C', marginBottom: 20 },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#F3D1E2',
  },
  avatarCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#F7D6E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarInitial: { fontSize: 32, fontWeight: 'bold', color: '#6B2D5C' },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#4A1D3F', marginBottom: 4 },
  userEmail: { fontSize: 14, color: '#8E5572', marginBottom: 12 },
  cyclePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FCEEF5',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  cyclePillText: { fontSize: 13, fontWeight: '600', color: '#6B2D5C' },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#F3D1E2',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuText: { fontSize: 16, color: '#4A1D3F', fontWeight: '500' },
  divider: { height: 1, backgroundColor: '#F7E1EC' },
  logoutButton: {
    backgroundColor: '#6B2D5C',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  logoutText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(74, 29, 63, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalBox: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 22 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#6B2D5C', marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#8E5572', marginBottom: 6 },
input: {
backgroundColor: '#FCEEF5',
color: '#4A1D3F',
borderRadius: 12,
paddingHorizontal: 14,
paddingVertical: 12,
fontSize: 15,
marginBottom: 14,
borderWidth: 1,
borderColor: '#F3D1E2',
},
modalButtons: { flexDirection: 'row', gap: 12, marginTop: 6 },
cancelBtn: {
flex: 1,
backgroundColor: '#FCEEF5',
borderRadius: 12,
paddingVertical: 14,
alignItems: 'center',
},
cancelBtnText: { color: '#6B2D5C', fontWeight: 'bold' },
saveBtn: {
flex: 1,
backgroundColor: '#6B2D5C',
borderRadius: 12,
paddingVertical: 14,
alignItems: 'center',
},
saveBtnText: { color: '#FFFFFF', fontWeight: 'bold' },
});