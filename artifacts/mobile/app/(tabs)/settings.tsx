import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { useTheme } from "@/contexts/ThemeContext";
import { useEditMode } from "@/contexts/EditModeContext";

/* ─────────────────────────────────────────────── */
/*  Custom animated toggle                         */
/* ─────────────────────────────────────────────── */
const TRACK_W = 64;
const TRACK_H = 32;
const THUMB = 26;
const TRAVEL = TRACK_W - THUMB - 3;

function Toggle({
  value,
  onChange,
  activeColor,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  activeColor: string;
}) {
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: value ? 1 : 0,
      useNativeDriver: false,
      bounciness: 6,
      speed: 20,
    }).start();
  }, [value]);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [3, TRAVEL],
  });

  const trackBg = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#d1d5db", activeColor],
  });

  const labelOpacityOn = anim.interpolate({ inputRange: [0.4, 1], outputRange: [0, 1] });
  const labelOpacityOff = anim.interpolate({ inputRange: [0, 0.6], outputRange: [1, 0] });

  return (
    <Pressable onPress={() => onChange(!value)} accessibilityRole="switch">
      <Animated.View style={[styles.track, { backgroundColor: trackBg }]}>
        {/* ON label */}
        <Animated.Text style={[styles.trackLabel, styles.trackLabelOn, { opacity: labelOpacityOn }]}>
          ON
        </Animated.Text>

        {/* Thumb */}
        <Animated.View
          style={[
            styles.thumb,
            {
              transform: [{ translateX }],
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.18,
              shadowRadius: 4,
              elevation: 3,
            },
          ]}
        />

        {/* OFF label */}
        <Animated.Text style={[styles.trackLabel, styles.trackLabelOff, { opacity: labelOpacityOff }]}>
          OFF
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

/* ─────────────────────────────────────────────── */
/*  Setting row                                    */
/* ─────────────────────────────────────────────── */
function SettingRow({
  icon,
  label,
  description,
  value,
  onValueChange,
  colors,
  accentColor,
}: {
  icon: string;
  label: string;
  description: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
  colors: ReturnType<typeof useColors>;
  accentColor?: string;
}) {
  const accent = accentColor ?? colors.primary;
  return (
    <Pressable style={styles.row} onPress={() => onValueChange(!value)}>
      <View style={[styles.iconWrap, { backgroundColor: value ? `${accent}22` : colors.muted }]}>
        <Feather name={icon as any} size={18} color={value ? accent : colors.mutedForeground} />
      </View>
      <View style={styles.labelGroup}>
        <Text style={[styles.settingLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.settingDescription, { color: colors.mutedForeground }]}>
          {description}
        </Text>
      </View>
      <Toggle value={value} onChange={onValueChange} activeColor={accent} />
    </Pressable>
  );
}

/* ─────────────────────────────────────────────── */
/*  Screen                                         */
/* ─────────────────────────────────────────────── */
export default function SettingsScreen() {
  const colors = useColors();
  const { setThemeMode, isDarkMode } = useTheme();
  const { editMode, setEditMode } = useEditMode();
  const warning = "#f59e0b";

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>

      {/* Appearance */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Appearance</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <SettingRow
          icon="moon"
          label="Dark Mode"
          description="Switch between light and dark themes."
          value={isDarkMode}
          onValueChange={(v) => setThemeMode(v ? "dark" : "light")}
          colors={colors}
        />
      </View>

      {/* General */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>General</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <SettingRow
          icon="edit-2"
          label="Edit Mode"
          description="Allow adding and deleting routes and stops."
          value={editMode}
          onValueChange={setEditMode}
          colors={colors}
          accentColor={warning}
        />
      </View>

      {/* Status banner */}
      <View
        style={[
          styles.banner,
          editMode
            ? { backgroundColor: `${warning}15`, borderColor: `${warning}35` }
            : { backgroundColor: colors.muted, borderColor: colors.border },
        ]}
      >
        <View style={[styles.bannerDot, { backgroundColor: editMode ? warning : colors.mutedForeground }]} />
        <Text style={[styles.bannerText, { color: editMode ? colors.foreground : colors.mutedForeground }]}>
          {editMode
            ? "Edit Mode on — you can add or delete routes and stops."
            : "Edit Mode off — routes and stops are view-only."}
        </Text>
      </View>
    </ScrollView>
  );
}

/* ─────────────────────────────────────────────── */
/*  Styles                                         */
/* ─────────────────────────────────────────────── */
const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    padding: 20,
    paddingTop: 80,
    paddingBottom: 60,
    gap: 8,
  },
  title: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginTop: 8,
    marginBottom: 6,
    marginLeft: 4,
  },
  card: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  labelGroup: { flex: 1 },
  settingLabel: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },

  /* Toggle */
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    justifyContent: "center",
    overflow: "hidden",
  },
  thumb: {
    position: "absolute",
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: "#ffffff",
  },
  trackLabel: {
    position: "absolute",
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.4,
    color: "#ffffff",
  },
  trackLabelOn: { left: 8 },
  trackLabelOff: { right: 7 },

  /* Banner */
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 4,
  },
  bannerDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
  },
  bannerText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    flex: 1,
    lineHeight: 19,
  },
});
