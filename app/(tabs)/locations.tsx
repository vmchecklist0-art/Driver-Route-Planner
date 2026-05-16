import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useRoutes } from "@/contexts/RoutesContext";
import { router } from "expo-router";
import design from "@/constants/design";

type FlatStop = {
  id: string;
  order: number;
  code: string;
  name: string;
  address: string;
  city: string;
  routeName: string;
  routeId: string;
  type: string;
};

export default function LocationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { routes } = useRoutes();
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const stops: FlatStop[] = useMemo(() => {
    const arr: FlatStop[] = [];
    for (const r of routes) {
      for (const s of r.stops) {
        arr.push({
          id: s.id,
          order: s.order,
          code: s.code,
          name: s.locationName,
          address: s.address,
          city: s.city,
            routeName: r.name,
            routeId: r.id,
            type: s.type,
        });
      }
    }
    return arr
      .filter((s) => !search.trim() || s.name.toLowerCase().includes(search.toLowerCase()) || s.city.toLowerCase().includes(search.toLowerCase()) || s.code.toLowerCase().includes(search.toLowerCase()) || s.routeName.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [routes, search]);

  const renderHeader = () => (
    <View style={[styles.tableHeader, { backgroundColor: colors.muted, borderBottomColor: colors.border }]}> 
      <Text style={[styles.thText, { color: colors.mutedForeground, flex: 0.5 }]}>No</Text>
      <Text style={[styles.thText, { color: colors.mutedForeground, flex: 0.8 }]}>Code</Text>
      <Text style={[styles.thText, { color: colors.mutedForeground, flex: 2 }]}>Name</Text>
      <Text style={[styles.thText, { color: colors.mutedForeground, flex: 1 }]}>Delivery</Text>
      <Text style={[styles.thText, { color: colors.mutedForeground, flex: 0.8 }]}>Action</Text>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}> 
      <View style={[styles.header, { backgroundColor: colors.navy, paddingTop: topPad + design.spacing.lg, paddingHorizontal: design.spacing.xl }]}> 
        <View style={styles.headerRow}>
          <Text style={[styles.headerTitle, { fontSize: design.typography.h1 }]}>All Stops</Text>
        </View>

        <View style={[styles.searchBox, { backgroundColor: "rgba(255,255,255,0.1)", paddingVertical: design.spacing.sm }]}> 
          <Feather name="search" size={15} color="rgba(255,255,255,0.5)" />
          <TextInput
            style={[styles.searchInput, { fontSize: design.typography.body }]}
            placeholder="Search code, name, city or route..."
            placeholderTextColor="rgba(255,255,255,0.4)"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}> 
              <Feather name="x" size={15} color="rgba(255,255,255,0.5)" />
            </Pressable>
          )}
        </View>
      </View>

      <FlatList
        data={stops}
        keyExtractor={(i) => i.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
        scrollEnabled={!!stops.length}
        ListHeaderComponent={renderHeader}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => {
            setRefreshing(true);
            setTimeout(() => setRefreshing(false), 600);
          }} tintColor={colors.primary} />
        }
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <Feather name="map-pin" size={44} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No stops found</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Add routes with stops to populate this table.</Text>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: colors.border }]} />}
        renderItem={({ item }) => (
          <View style={[styles.row, { backgroundColor: colors.card }]}> 
            <Text style={[styles.cellText, { color: colors.mutedForeground, flex: 0.5, textAlign: 'center' }]}>{item.order}</Text>
            <Text style={[styles.cellText, { color: colors.foreground, flex: 0.8, textAlign: 'center' }]}>{item.code}</Text>
            <Text style={[styles.cellText, { color: colors.foreground, flex: 2 }]} numberOfLines={1}>{item.name}</Text>
            <Text style={[styles.cellText, { color: colors.mutedForeground, flex: 1 }]} numberOfLines={1}>{DELIVERY_LABEL[item.type] ?? item.type}</Text>
            <View style={{ flex: 0.8, alignItems: 'center' }}>
              <Pressable onPress={() => router.push(`/route/${item.routeId}`)} style={styles.infoIconBtn}>
                <Feather name="info" size={18} color={colors.primary} />
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 0, gap: 12 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#ffffff" },
  searchBox: { flexDirection: "row", alignItems: "center", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: "#ffffff", padding: 0 },
  list: { padding: 0, paddingTop: 0 },
  empty: { alignItems: "center", paddingTop: 80, gap: 10 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginTop: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 40 },
  tableHeader: { flexDirection: "row", paddingHorizontal: 12, paddingVertical: 10, alignItems: "center", borderBottomWidth: 1 },
  thText: { fontSize: 11, fontFamily: "Inter_700Bold", textTransform: "uppercase", letterSpacing: 0.5, textAlign: "center" },
  separator: { height: 1 },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 10, gap: 6 },
  cellText: { fontSize: 13, fontFamily: "Inter_400Regular" },
});

const DELIVERY_LABEL: Record<string, string> = {
  daily: "Daily",
  weekday: "Weekday",
  weekend: "Weekend",
  wa: "WA",
  alt1: "Alt 1",
  alt2: "Alt 2",
};
