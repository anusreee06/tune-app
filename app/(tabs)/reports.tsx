import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import { collection, getDocs } from "firebase/firestore";
import { useFocusEffect } from "expo-router";
import { auth, db } from "../../firebaseConfig";

export default function ReportsScreen() {
  const [aiSummary, setAiSummary] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const [cyclesLogged, setCyclesLogged] = useState<number>(0);
  const [wellnessDays, setWellnessDays] = useState<number>(0);
  const [avgGlasses, setAvgGlasses] = useState<number>(0);
  const [recentMoods, setRecentMoods] = useState<
    { date: string; mood: string }[]
  >([]);

  useFocusEffect(
    useCallback(() => {
      const loadUserData = async () => {
        const user = auth.currentUser;
        if (!user) return;

        try {
          // 1. Read from users/{uid}/cycles
          const cyclesSnap = await getDocs(
            collection(db, "users", user.uid, "cycles")
          );
          setCyclesLogged(cyclesSnap.size);

          // 2. Read from users/{uid}/logs
          const logsSnap = await getDocs(
            collection(db, "users", user.uid, "logs")
          );
          setWellnessDays(logsSnap.size);

          let totalWater = 0;
          const moodsList: { date: string; mood: string }[] = [];

          logsSnap.forEach((doc) => {
            const d = doc.data();
            const water = d.waterGlasses ?? d.water ?? d.glasses ?? 0;
            totalWater += Number(water);

            if (d.mood) {
              moodsList.push({
                date: d.date || doc.id,
                mood: d.mood,
              });
            }
          });

          setAvgGlasses(
            logsSnap.size > 0 ? Math.round(totalWater / logsSnap.size) : 0
          );
          setRecentMoods(moodsList.reverse());
        } catch (err) {
          console.log("Error loading report stats:", err);
        }
      };

      loadUserData();
    }, [])
  );
  const createReportHTML = () => {
    const summarySection = aiSummary
      ? aiSummary.replace(/\n/g, "<br/>")
      : "No AI summary generated yet.";

    const moodRowsHTML =
      recentMoods.length > 0
        ? recentMoods
            .map((m) => `<li>${m.date} — ${m.mood}</li>`)
            .join("")
        : "<li>No mood check-ins logged yet.</li>";

    return `
      <html>
        <body style="font-family: Helvetica, Arial, sans-serif; padding: 24px; color: #3D2C31;">
          <h1 style="color: #8C5365;">Cycle & Health Report</h1>
          <p style="color: #7A636A;">Generated via TUNE Wellness</p>
          <hr style="border: 1px solid #F0DFE4; margin: 16px 0;" />
          <h3>Overview</h3>
          <ul>
            <li><strong>Cycles Logged:</strong> ${cyclesLogged}</li>
            <li><strong>Wellness Days:</strong> ${wellnessDays}</li>
            <li><strong>Avg Daily Water:</strong> ${avgGlasses} glasses</li>
          </ul>
          <h3>Recent Check-Ins</h3>
          <ul>
            ${moodRowsHTML}
          </ul>
          <h3>AI-Assisted Gynecologist Summary</h3>
          <p style="line-height: 1.6;">${summarySection}</p>
        </body>
      </html>
    `;
  };

  const generateAISummary = async () => {
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

    if (!apiKey) {
      Alert.alert(
        "Missing API Key",
        "Check EXPO_PUBLIC_GEMINI_API_KEY in your .env file and restart Expo."
      );
      return;
    }

    setLoading(true);
    try {
      const moodSummary =
        recentMoods.length > 0
          ? recentMoods.map((m) => `${m.date}: ${m.mood}`).join(", ")
          : "None logged";

      const prompt = `Summarize this user's cycle and health logs clearly for a gynecologist visit:
- Cycles Logged: ${cyclesLogged}
- Wellness Days: ${wellnessDays}
- Average Daily Water Intake: ${avgGlasses} glasses
- Recent Mood & Symptoms: ${moodSummary}
Keep the tone supportive, concise, and structured with key observations and questions to ask a doctor.`;
const domain = ["generativelanguage", "googleapis", "com"].join(".");
const path = "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=";
const endpoint = "https://" + domain + path + apiKey;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error?.message || "Failed to generate summary.");
      }

      const generatedText =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "No summary generated.";
      setAiSummary(generatedText);
    } catch (error: any) {
      Alert.alert("AI Summary Error", error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const createReadablePDF = async () => {
    const { base64 } = await Print.printToFileAsync({
      html: createReportHTML(),
      base64: true,
    });

    if (!base64) {
      throw new Error("Failed to encode PDF data.");
    }

    const fileName = `TUNE_Health_Report_${new Date()
      .toISOString()
      .slice(0, 10)}.pdf`;
    const localUri = `${FileSystem.documentDirectory}${fileName}`;

    await FileSystem.writeAsStringAsync(localUri, base64, {
      encoding: "base64",
    });

    return { localUri, base64, fileName };
  };

  const handleDownloadPDF = async () => {
    try {
      const { localUri, base64, fileName } = await createReadablePDF();

      if (Platform.OS === "android") {
        const permissions =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

        if (permissions.granted) {
          const newFileUri =
            await FileSystem.StorageAccessFramework.createFileAsync(
              permissions.directoryUri,
              fileName,
              "application/pdf"
            );

          await FileSystem.writeAsStringAsync(newFileUri, base64, {
            encoding: "base64",
          });

          Alert.alert("Downloaded!", `Saved ${fileName} to your folder.`);
        }
      } else {
        await Sharing.shareAsync(localUri, {
          UTI: "com.adobe.pdf",
          mimeType: "application/pdf",
        });
      }
    } catch (error: any) {
      Alert.alert("Download Error", error.message || "Could not download PDF.");
    }
  };

  const handleShareReport = async () => {
    try {
      const { localUri } = await createReadablePDF();

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(localUri, {
          mimeType: "application/pdf",
          dialogTitle: "Share Cycle & Health Report",
          UTI: "com.adobe.pdf",
        });
      } else {
        Alert.alert(
          "Sharing Unavailable",
          "Sharing is not supported on this device."
        );
      }
    } catch (error: any) {
      Alert.alert("Share Error", error.message || "Could not share report.");
    }
  };
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Cycle & Health Reports</Text>
          <Text style={styles.subtitle}>AI-assisted gynecologist summary</Text>
        </View>
        <TouchableOpacity
          style={styles.shareIconBtn}
          onPress={handleDownloadPDF}
        >
          <Ionicons name="download-outline" size={22} color="#6E4452" />
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Ionicons name="water-outline" size={22} color="#8C5365" />
          <Text style={styles.statNumber}>{cyclesLogged}</Text>
          <Text style={styles.statLabel}>Cycles Logged</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="sparkles-outline" size={22} color="#8C5365" />
          <Text style={styles.statNumber}>{wellnessDays}</Text>
          <Text style={styles.statLabel}>Wellness Days</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="cafe-outline" size={22} color="#8C5365" />
          <Text style={styles.statNumber}>{avgGlasses}</Text>
          <Text style={styles.statLabel}>Avg Glasses</Text>
        </View>
      </View>

      {/* Gemini AI Medical Summary Card */}
      <View style={styles.summaryCard}>
        <Text style={styles.cardEyebrow}>GEMINI AI MEDICAL SUMMARY</Text>
        <Text style={styles.cardTitle}>Instant Gynecologist Report</Text>

        {loading ? (
          <ActivityIndicator
            size="small"
            color="#8C5365"
            style={{ marginVertical: 16 }}
          />
        ) : aiSummary ? (
          <Text style={styles.summaryText}>{aiSummary}</Text>
        ) : (
          <Text style={styles.placeholderText}>
            Tap below to generate a structured summary of your cycle, hydration,
            and mood check-ins.
          </Text>
        )}

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={generateAISummary}
          disabled={loading}
        >
          <Ionicons name="sparkles" size={16} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>
            {aiSummary ? "Regenerate AI Summary" : "Generate AI Summary"}
          </Text>
        </TouchableOpacity>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={handleDownloadPDF}
          >
            <Ionicons name="download-outline" size={16} color="#8C5365" />
            <Text style={styles.secondaryBtnText}>Download PDF</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={handleShareReport}
          >
            <Ionicons name="share-social-outline" size={16} color="#8C5365" />
            <Text style={styles.secondaryBtnText}>Share PDF</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Mood Check-Ins */}
      <Text style={styles.sectionTitle}>Recent Mood Check-Ins</Text>
      {recentMoods.length === 0 ? (
        <Text style={styles.placeholderText}>No mood check-ins logged yet.</Text>
      ) : (
        recentMoods.map((item, index) => (
          <View key={index} style={styles.moodRow}>
            <View style={styles.moodDateWrap}>
              <Ionicons name="heart-outline" size={18} color="#8C5365" />
              <Text style={styles.moodDate}>{item.date}</Text>
            </View>
            <View style={styles.moodBadge}>
              <Text style={styles.moodBadgeText}>{item.mood}</Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FDF7F9",
  },
  content: {
    padding: 20,
    paddingTop: 54,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#3D2C31",
  },
  subtitle: {
    fontSize: 14,
    color: "#7A636A",
    marginTop: 2,
  },
  shareIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F5E6EB",
    justifyContent: "center",
    alignItems: "center",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F2E2E7",
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "700",
    color: "#3D2C31",
    marginTop: 6,
  },
  statLabel: {
    fontSize: 12,
    color: "#7A636A",
    marginTop: 2,
    textAlign: "center",
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#F2E2E7",
    marginBottom: 24,
  },
  cardEyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#8C5365",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#3D2C31",
    marginBottom: 10,
  },
  placeholderText: {
    fontSize: 14,
    color: "#7A636A",
    lineHeight: 20,
    marginBottom: 16,
  },
  summaryText: {
    fontSize: 14,
    color: "#3D2C31",
    lineHeight: 21,
    marginBottom: 16,
  },
  primaryBtn: {
    flexDirection: "row",
    backgroundColor: "#8C5365",
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginBottom: 10,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#F5E6EB",
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  secondaryBtnText: {
    color: "#8C5365",
    fontWeight: "600",
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#3D2C31",
    marginBottom: 12,
  },
  moodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#F2E2E7",
    marginBottom: 10,
  },
  moodDateWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  moodDate: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3D2C31",
  },
  moodBadge: {
    backgroundColor: "#F5E6EB",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  moodBadgeText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#8C5365",
  },
});