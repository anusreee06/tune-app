TUNE — Cycle & Wellness Companion App

TUNE is a cross-platform mobile health and wellness application built with React Native (Expo), Firebase, and Google Gemini AI. Designed to empower users to track their menstrual cycles, monitor daily hydration and mood check-ins, and generate AI-assisted medical summaries for gynecologist visits.

✨ Key Features

• User Authentication & Profiles: Secure email/password registration and login powered by Firebase Authentication, with personalized user settings stored in Cloud Firestore.
• Cycle & Calendar Tracking: Log period start dates and view cycle history and predictions in a clean, intuitive calendar interface.
• Daily Wellness & Mood Check-Ins: Track daily water intake (glasses) and log physical/emotional symptoms (such as cramps, energy levels, and mood) in real time.
• Gemini AI Medical Summary: Analyzes logged cycle history, hydration averages, and symptom check-ins using the Google Gemini API to generate structured, doctor-ready health summaries.
• PDF Export & Sharing: Generate formatted health reports on-device and download or share them directly as PDF files using Expo Print, Expo FileSystem, and Expo Sharing.

🛠️ Tech Stack

• Frontend: React Native, Expo, Expo Router, TypeScript
• Backend & Database: Firebase Authentication, Cloud Firestore (users/{uid}/cycles, users/{uid}/logs)
• Artificial Intelligence: Google Gemini API (gemini-3.5-flash-lite)
• Device Utilities: expo-print, expo-sharing, expo-file-system, @expo/vector-icons
• Build & Deployment: Expo Application Services (EAS Build for Android APK)

📂 Project Structure

text
tune-app/
├── app/                  # Expo Router screens and tab navigation
│   └── (tabs)/           # Main tabs: Home, Calendar, Wellness, Reports, Profile
├── assets/               # App icons, splash screens, and images
├── constants/            # Theme colors and reusable UI constants
├── firebaseConfig.ts     # Firebase initialization (Auth & Firestore)
├── eas.json              # EAS Build configuration for Android APK
├── app.json              # Expo app configuration
└── package.json          # Project dependencies
Use code with caution.

🚀 Getting Started (Local Setup)


1. Clone the Repository

bash
git clone https://github.com/YOUR-USERNAME/tune-app.git
cd tune-app
Use code with caution.

2. Install Dependencies

bash
npm install
Use code with caution.

3. Configure Environment Variables

Create a .env file in the root directory of the project and add your API keys:
env
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key_here
Use code with caution.
(Note: .env is excluded via .gitignore to keep API keys secure.)

4. Start the Development Server

bash
npx expo start -c
Use code with caution.
Scan the QR code with the Expo Go app on your Android or iOS device to run the application.

📱 Building Android APK

To generate a standalone installable .apk using EAS:
bash
npm install -g eas-cli
eas login
eas env:push --environment preview --path .env
eas build -p android --profile preview
Use code with caution.

🎓 Academic Context

Developed as a Final-Year Computer Science & Technology (CST) Diploma Major Project.
