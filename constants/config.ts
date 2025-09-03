import { Platform } from "react-native";

/**
 * Set this to your computer's LAN IP so REAL DEVICES can reach Django.
 * Example: check the Expo Metro line: "Metro waiting on exp://192.168.1.170:8081"
 */
const LAN_IP = "192.168.1.170"; // <-- CHANGE ME

/**
 * Flip this to true ONLY if you're using ANDROID EMULATOR (not a real phone).
 */
const USE_ANDROID_EMULATOR = false;

const DEV_BASE =
  USE_ANDROID_EMULATOR && Platform.OS === "android"
    ? "http://10.0.2.2:8000" // Android emulator -> host
    : `http://${LAN_IP}:8000`; // Real device (Android/iOS) -> LAN

export const API_BASE = __DEV__ ? DEV_BASE : `https://${LAN_IP}`; // adjust prod as needed
