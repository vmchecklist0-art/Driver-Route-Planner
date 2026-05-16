import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useRoutes } from "@/contexts/RoutesContext";
import type { Route, Stop, StopType } from "@/contexts/RoutesContext";
import { useEditMode } from "@/contexts/EditModeContext";
import StatusBadge from "@/components/StatusBadge";
import AddStopModal from "@/components/AddStopModal";

const DELIVERY_LABEL: Record<string, string> = {
  daily: "Daily",
  weekday: "Weekday",
  weekend: "Weekend",
  wa: "WA",
  alt1: "Alt 1",
  alt2: "Alt 2",
};

const DELIVERY_COLOR: Record<string, string> = {
  daily:   "#10b981",
  weekday: "#0ea5e9",
  weekend: "#f97316",
  wa:      "#6366f1",
  alt1:    "#8b5cf6",
  alt2:    "#d946ef",
};

/**
 * Returns true if this delivery type is active on the given date.
 * Logic ported from github.com/gatotkacabatu999-lab/ddatavm
 */
function isDeliveryActive(type: string, date: Date = new Date()): boolean {
  const day = date.getDay(); // 0=Sun … 6=Sat
  const localNoon = new Date(
    date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0
  );
  const epochDay = Math.floor(localNoon.getTime() / 86_400_000);

  switch (type) {
    case "daily":   return true;
    case "weekday": return day >= 1 && day <= 5;          // Mon–Fri
    case "weekend": return day === 0 || day === 6;         // Sat–Sun
    case "wa":      return [0, 2, 4].includes(day);        // Sun, Tue, Thu
    case "alt1":    return epochDay % 2 !== 0;             // odd epoch day
    case "alt2":    return epochDay % 2 === 0;             // even epoch day
    default:        return true;
  }
}

export default function RouteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getRouteById, deleteRoute, updateRoute } = useRoutes();
  const { editMode } = useEditMode();
  const [showAddStop, setShowAddStop] = useState(false);
  const [infoStop, setInfoStop] = useState<Stop | null>(null);

  const route = getRouteById(id ?? "");
  const topPad = Platform.OS === "web" ? 44 : insets.top;

  if (!route) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <View style={[styles.navBar, { backgroundColor: colors.navy, paddingTop: topPad }]}>
          <Pressable onPress={() => router.back()} style={styles.navBackBtn}>
            <Feather name="arrow-left" size={22} color="#fff" />
          </Pressable>
          <Text style={styles.navTitle} numberOfLines={1}>Route</Text>
          <View style={styles.navRight} />
        </View>
        <View style={styles.notFound}>
          <Feather name="alert-circle" size={40} color={colors.border} />
          <Text style={[styles.notFoundText, { color: colors.foreground }]}>Route not found</Text>
        </View>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert("Delete Route", `Delete "${route.name}"? This cannot be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteRoute(route.id);
          router.back();
        },
      },
    ]);
  };

  const handleUpdateStop = (updated: Stop) => {
    const newRoute: Route = {
      ...route,
      stops: route.stops.map((s) => (s.id === updated.id ? updated : s)),
    };
    updateRoute(newRoute);
  };

  const handleDeleteStop = (stopId: string) => {
    Alert.alert("Delete Stop", "Remove this stop from the route?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          const newRoute: Route = {
            ...route,
            stops: route.stops.filter((s) => s.id !== stopId),
          };
          updateRoute(newRoute);
        },
      },
    ]);
  };

  const visited = route.stops.filter((s) => s.status === "visited").length;
  const total = route.stops.length;
  const progress = total > 0 ? visited / total : 0;

  const sortedStops = useMemo(() => {
    const byCode = (a: Stop, b: Stop) =>
      a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: "base" });
    const active   = route.stops.filter((s) => isDeliveryActive(s.type)).sort(byCode);
    const inactive = route.stops.filter((s) => !isDeliveryActive(s.type)).sort(byCode);
    return [...active, ...inactive];
  }, [route.stops]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>

      {/* ── Sticky Nav Bar ── */}
      <View style={[styles.navBar, { backgroundColor: colors.navy, paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} style={styles.navBackBtn}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.navTitle} numberOfLines={1}>{route.name}</Text>
        <View style={styles.navActions}>
          {editMode && (
            <>
              <Pressable onPress={() => setShowAddStop(true)} style={styles.navActionBtn}>
                <Feather name="plus" size={20} color="#fff" />
              </Pressable>
              <Pressable onPress={handleDelete} style={styles.navActionBtn}>
                <Feather name="trash-2" size={18} color="rgba(255,255,255,0.65)" />
              </Pressable>
            </>
          )}
        </View>
      </View>

      {/* ── Route Info (below nav, still sticky) ── */}
      <View style={[styles.routeInfo, { backgroundColor: colors.navy }]}>
        <View style={styles.metaRow}>
          <Feather name="user" size={13} color="rgba(255,255,255,0.6)" />
          <Text style={styles.metaText}>{route.driverName}</Text>
          <View style={styles.dot} />
          <Feather name="calendar" size={13} color="rgba(255,255,255,0.6)" />
          <Text style={styles.metaText}>{route.date}</Text>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressLabelRow}>
            <StatusBadge status={route.status} size="sm" />
            <Text style={styles.progressFraction}>{visited} / {total} stops</Text>
          </View>
          <View style={[styles.progressBg, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
        </View>
      </View>

      {/* ── Sticky Table Header ── */}
      <View style={[styles.tableHeader, { backgroundColor: colors.muted, borderBottomColor: colors.border }]}>
        <Text style={[styles.thText, { color: colors.mutedForeground, flex: 0.45 }]}>No</Text>
        <Text style={[styles.thText, { color: colors.mutedForeground, flex: 0.65 }]}>Code</Text>
        <Text style={[styles.thText, { color: colors.mutedForeground, flex: 2 }]}>Name</Text>
        <Text style={[styles.thText, { color: colors.mutedForeground, flex: 1 }]}>Delivery</Text>
        <Text style={[styles.thText, { color: colors.mutedForeground, flex: 0.8 }]}>Action</Text>
      </View>

      {/* ── Scrollable Stop List ── */}
      <FlatList
        data={sortedStops}
        keyExtractor={(s) => s.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
        scrollEnabled
        ItemSeparatorComponent={() => (
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
        )}
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <Feather name="map-pin" size={36} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No stops yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Tap + to add stops to this route
            </Text>
          </View>
        )}
        renderItem={({ item: stop }) => (
          <StopRow
            stop={stop}
            editMode={editMode}
            onInfo={() => setInfoStop(stop)}
            onUpdate={handleUpdateStop}
            onDelete={() => handleDeleteStop(stop.id)}
            colors={colors}
          />
        )}
      />

      {/* Add Stop Modal */}
      <AddStopModal
        visible={showAddStop}
        onClose={() => setShowAddStop(false)}
        routeId={route.id}
        currentStopCount={route.stops.length}
      />

      {/* Info Modal */}
      <Modal
        visible={!!infoStop}
        animationType="slide"
        presentationStyle="formSheet"
        onRequestClose={() => setInfoStop(null)}
      >
        {infoStop && (
          <InfoSheet
            stop={infoStop}
            colors={colors}
            insets={insets}
            onClose={() => setInfoStop(null)}
          />
        )}
      </Modal>
    </View>
  );
}

/* ──────────────────────────────────────────── */
/*  Stop Row                                    */
/* ──────────────────────────────────────────── */
const STOP_TYPES: StopType[] = ["daily", "weekday", "weekend", "wa", "alt1", "alt2"];

function StopRow({
  stop,
  editMode,
  onInfo,
  onUpdate,
  onDelete,
  colors,
}: {
  stop: Stop;
  editMode: boolean;
  onInfo: () => void;
  onUpdate: (s: Stop) => void;
  onDelete: () => void;
  colors: ReturnType<typeof useColors>;
}) {
  const [draftCode, setDraftCode] = useState(stop.code);
  const [draftName, setDraftName] = useState(stop.locationName);

  // Keep drafts in sync if stop changes from outside
  React.useEffect(() => { setDraftCode(stop.code); }, [stop.code]);
  React.useEffect(() => { setDraftName(stop.locationName); }, [stop.locationName]);

  const deliveryLabel = DELIVERY_LABEL[stop.type] ?? stop.type;
  const dotColor      = DELIVERY_COLOR[stop.type] ?? colors.primary;
  const active        = isDeliveryActive(stop.type);

  const cycleType = () => {
    const idx  = STOP_TYPES.indexOf(stop.type);
    const next = STOP_TYPES[(idx + 1) % STOP_TYPES.length];
    onUpdate({ ...stop, type: next });
  };

  const commitCode = () => {
    const val = draftCode.trim();
    if (val && val !== stop.code) onUpdate({ ...stop, code: val });
    else setDraftCode(stop.code);
  };

  const commitName = () => {
    const val = draftName.trim();
    if (val && val !== stop.locationName) onUpdate({ ...stop, locationName: val });
    else setDraftName(stop.locationName);
  };

  return (
    <View
      style={[
        styles.row,
        { backgroundColor: colors.card },
        !active && !editMode && styles.rowInactive,
      ]}
    >
      {/* Inactive left-edge bar (view mode only) */}
      {!active && !editMode && (
        <View style={[styles.inactiveBar, { backgroundColor: colors.border }]} />
      )}

      {/* No */}
      <Text style={[styles.cellText, { color: colors.mutedForeground, flex: 0.4, textAlign: "center" }]}>
        {stop.order}
      </Text>

      {/* Code */}
      {editMode ? (
        <TextInput
          style={[styles.cellInput, { color: colors.foreground, borderColor: colors.border, flex: 0.7 }]}
          value={draftCode}
          onChangeText={setDraftCode}
          onEndEditing={commitCode}
          onBlur={commitCode}
          placeholder="Code"
          placeholderTextColor={colors.mutedForeground}
          autoCapitalize="characters"
          returnKeyType="done"
        />
      ) : (
        <Text
          style={[
            styles.cellBold,
            { color: active ? colors.foreground : colors.mutedForeground, flex: 0.7, textAlign: "center" },
            !active && styles.textInactive,
          ]}
        >
          {stop.code}
        </Text>
      )}

      {/* Name */}
      {editMode ? (
        <TextInput
          style={[styles.cellInput, { color: colors.foreground, borderColor: colors.border, flex: 2 }]}
          value={draftName}
          onChangeText={setDraftName}
          onEndEditing={commitName}
          onBlur={commitName}
          placeholder="Name"
          placeholderTextColor={colors.mutedForeground}
          returnKeyType="done"
        />
      ) : (
        <Text
          style={[
            styles.cellText,
            { color: active ? colors.foreground : colors.mutedForeground, flex: 2, textAlign: "center" },
            !active && styles.textInactive,
          ]}
          numberOfLines={2}
        >
          {stop.locationName}
        </Text>
      )}

      {/* Delivery — tap to cycle in edit mode */}
      <Pressable
        onPress={editMode ? cycleType : undefined}
        style={{ flex: 1, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 3 }}
      >
        <View style={[styles.deliveryDot, { backgroundColor: active ? dotColor : colors.border }]} />
        <Text
          style={[
            styles.cellText,
            { color: editMode ? dotColor : (active ? dotColor : colors.border) },
            !active && !editMode && styles.textInactive,
          ]}
          numberOfLines={1}
        >
          {deliveryLabel}
        </Text>
        {editMode && (
          <Feather name="chevron-right" size={10} color={dotColor} />
        )}
      </Pressable>

      {/* Action */}
      <View style={{ flex: 0.8, alignItems: "center" }}>
        {editMode ? (
          <Pressable onPress={onDelete} style={styles.infoIconBtn}>
            <Feather name="trash-2" size={17} color="#ef4444" />
          </Pressable>
        ) : (
          <Pressable onPress={onInfo} style={styles.infoIconBtn}>
            <Feather name="info" size={18} color={active ? "#22c55e" : "#ef4444"} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

/* ──────────────────────────────────────────── */
/*  Info Sheet                                  */
/* ──────────────────────────────────────────── */
function InfoSheet({
  stop,
  colors,
  insets,
  onClose,
}: {
  stop: Stop;
  colors: ReturnType<typeof useColors>;
  insets: { top: number; bottom: number };
  onClose: () => void;
}) {
  const topPad = Platform.OS === "web" ? 44 : insets.top;

  return (
    <View style={[styles.infoSheet, { backgroundColor: colors.background }]}>
      {/* Nav bar inside modal */}
      <View style={[styles.navBar, { backgroundColor: colors.navy, paddingTop: topPad }]}>
        <Pressable onPress={onClose} style={styles.navBackBtn}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.navTitle} numberOfLines={1}>Stop Info</Text>
        <View style={styles.navRight} />
      </View>

      <ScrollView contentContainerStyle={[styles.infoSheetContent, { paddingBottom: insets.bottom + 40 }]}>
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <InfoRow label="No" value={String(stop.order)} colors={colors} />
          <View style={[styles.infoCardDivider, { backgroundColor: colors.border }]} />
          <InfoRow label="Code" value={stop.code} colors={colors} />
          <View style={[styles.infoCardDivider, { backgroundColor: colors.border }]} />
          <InfoRow label="Name" value={stop.locationName} colors={colors} />
          <View style={[styles.infoCardDivider, { backgroundColor: colors.border }]} />
          <InfoRow label="Delivery" value={DELIVERY_LABEL[stop.type] ?? stop.type} colors={colors} />
          <View style={[styles.infoCardDivider, { backgroundColor: colors.border }]} />
          <InfoRow label="Status" value={stop.status} colors={colors} />
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Location</Text>
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <InfoRow label="Address" value={stop.address} colors={colors} />
          <View style={[styles.infoCardDivider, { backgroundColor: colors.border }]} />
          <InfoRow label="City" value={stop.city} colors={colors} />
        </View>

        {(stop.contactName || stop.phone) && (
          <>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Contact</Text>
            <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {stop.contactName && <InfoRow label="Name" value={stop.contactName} colors={colors} />}
              {stop.contactName && stop.phone && (
                <View style={[styles.infoCardDivider, { backgroundColor: colors.border }]} />
              )}
              {stop.phone && <InfoRow label="Phone" value={stop.phone} colors={colors} />}
            </View>
          </>
        )}

        {stop.notes && (
          <>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Notes</Text>
            <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.notesText, { color: colors.foreground }]}>{stop.notes}</Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function InfoRow({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.infoRowItem}>
      <Text style={[styles.infoRowLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.infoRowValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

/* ──────────────────────────────────────────── */
/*  Styles                                      */
/* ──────────────────────────────────────────── */
const styles = StyleSheet.create({
  root: { flex: 1 },

  /* Nav Bar */
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 12,
    gap: 8,
  },
  navBackBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  navTitle: {
    flex: 1,
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: "#ffffff",
    textAlign: "center",
  },
  navActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  navActionBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  navRight: { width: 36 },

  /* Route Info */
  routeInfo: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 10,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.65)",
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 99,
    backgroundColor: "rgba(255,255,255,0.3)",
    marginHorizontal: 2,
  },
  progressSection: { gap: 8 },
  progressLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressFraction: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.6)",
  },
  progressBg: {
    height: 5,
    borderRadius: 99,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 99,
    backgroundColor: "#60a5fa",
  },

  /* Table Header */
  tableHeader: {
    flexDirection: "row",
    paddingHorizontal: 8,
    paddingVertical: 10,
    alignItems: "center",
    borderBottomWidth: 1,
  },
  thText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    textAlign: "center",
  },

  /* Stop Rows */
  separator: { height: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 3,
  },
  cellText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  cellBold: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  cellInput: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 4,
    textAlign: "center",
  },
  infoIconBtn: {
    padding: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  rowInactive: {
    opacity: 0.45,
  },
  inactiveBar: {
    position: "absolute",
    left: 0,
    top: 6,
    bottom: 6,
    width: 3,
    borderRadius: 2,
  },
  textInactive: {
    textDecorationLine: "line-through",
  },
  deliveryDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  /* FAB */
  fab: {
    position: "absolute",
    right: 20,
    borderRadius: 28,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
  },
  fabInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  fabText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#ffffff",
  },

  /* Not Found */
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  notFoundText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },

  /* Empty */
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingHorizontal: 40,
  },

  /* Info Sheet */
  infoSheet: { flex: 1 },
  infoSheetContent: {
    paddingHorizontal: 20,
    gap: 6,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: 14,
    marginBottom: 4,
  },
  infoCard: {
    borderWidth: 1,
    borderRadius: 14,
    overflow: "hidden",
  },
  infoCardDivider: { height: 1 },
  infoRowItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  infoRowLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  infoRowValue: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    maxWidth: "60%",
    textAlign: "right",
  },
  notesText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
    padding: 16,
  },
});
