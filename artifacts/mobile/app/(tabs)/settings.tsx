import { Feather } from "@expo/vector-icons";
import React from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useTheme } from "@/contexts/ThemeContext";
import { useEditMode } from "@/contexts/EditModeContext";

export default function SettingsScreen() {
  const colors = useColors();
  const { setThemeMode, isDarkMode } = useTheme();
  const { editMode, setEditMode } = useEditMode();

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
          description="Toggle between light and dark themes."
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
          accentColor={colors.warning ?? "#f59e0b"}
        />
      </View>

      {editMode && (
        <View style={[styles.infoBox, { backgroundColor: `${colors.warning ?? "#f59e0b"}18`, borderColor: `${colors.warning ?? "#f59e0b"}40` }]}>
          <Feather name="alert-triangle" size={16} color={colors.warning ?? "#f59e0b"} />
          <Text style={[styles.infoText, { color: colors.foreground }]}>
            Edit Mode is on. You can add or delete routes and stops.
          </Text>
        </View>
      )}

      {!editMode && (
        <View style={[styles.infoBox, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Feather name="lock" size={16} color={colors.mutedForeground} />
          <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
            Edit Mode is off. Routes and stops are view-only.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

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
    <View style={styles.row}>
      <View style={[styles.iconWrap, { backgroundColor: `${accent}18` }]}>
        <Feather name={icon as any} size={18} color={accent} />
      </View>
      <View style={styles.labelGroup}>
        <Text style={[styles.settingLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.settingDescription, { color: colors.mutedForeground }]}>{description}</Text>
      </View>
      <Switch
        trackColor={{ false: colors.muted, true: accent }}
        thumbColor={value ? "#ffffff" : colors.cardForeground}
        value={value}
        onValueChange={onValueChange}
      />
    </View>
  );
}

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
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: 8,
    marginBottom: 6,
    marginLeft: 4,
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  labelGroup: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginTop: 4,
  },
  infoText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    flex: 1,
    lineHeight: 19,
  },
});
