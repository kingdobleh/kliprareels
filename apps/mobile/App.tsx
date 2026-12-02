import React, { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DRAMAS, Drama } from "./src/data/dramas";
import { MobilePlayer } from "./src/components/MobilePlayer";

type Tab = "home" | "discover" | "trending" | "library" | "profile";

interface HistoryItem {
  dramaId: string;
  epNumber: number;
}

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [search, setSearch] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedDrama, setSelectedDrama] = useState<Drama | null>(null);
  const [playing, setPlaying] = useState<{ drama: Drama; epIndex: number } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return DRAMAS;
    return DRAMAS.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.genre.toLowerCase().includes(q)
    );
  }, [search]);

  const recordHistory = (dramaId: string, epNumber: number) => {
    setHistory((prev) => [
      { dramaId, epNumber },
      ...prev.filter((h) => h.dramaId !== dramaId),
    ]);
  };

  const trendingList = DRAMAS.filter((d) => d.isTrending);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#171521" />

      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="play" size={14} color="#fff" />
          </View>
          <Text style={styles.brandText}>
            Klipra<Text style={{ color: "#F04E83" }}>Reels</Text>
          </Text>
        </View>
        <Pressable
          onPress={() => setTab("profile")}
          style={[styles.planBadge, isPremium && styles.planPremium]}
        >
          <Text style={styles.planText}>{isPremium ? "PREMIUM" : "FREE"}</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 90 }}>
        {tab === "home" && (
          <View style={styles.section}>
            <Pressable
              onPress={() => setSelectedDrama(DRAMAS[0])}
              style={[styles.hero, { borderColor: DRAMAS[0].accentColor }]}
            >
              <Text style={styles.heroTag}>PILIHAN UTAMA • 9:16 VERTIKAL</Text>
              <Text style={styles.heroTitle}>{DRAMAS[0].title}</Text>
              <Text style={styles.heroDesc} numberOfLines={2}>{DRAMAS[0].synopsis}</Text>
              <Pressable
                onPress={() => setPlaying({ drama: DRAMAS[0], epIndex: 0 })}
                style={styles.heroBtn}
              >
                <Ionicons name="play" size={14} color="#171521" />
                <Text style={styles.heroBtnText}>Tonton Ep. 1</Text>
              </Pressable>
            </Pressable>

            <Text style={styles.sectionTitle}>Katalog Drama Pendek</Text>
            {DRAMAS.map((drama) => (
              <Pressable
                key={drama.id}
                onPress={() => setSelectedDrama(drama)}
                style={styles.card}
              >
                <View style={[styles.poster, { backgroundColor: drama.accentColor }]}>
                  <Ionicons name="film-outline" size={24} color="#fff" />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.genre}>{drama.genre}</Text>
                  <Text style={styles.cardTitle}>{drama.title}</Text>
                  <Text style={styles.cardSub} numberOfLines={2}>{drama.synopsis}</Text>
                  <Text style={styles.epCount}>{drama.episodes.length} Episode • Sub Indo</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {tab === "discover" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Jelajahi Drama</Text>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Cari judul atau genre..."
              placeholderTextColor="#7E7A91"
              style={styles.input}
            />
            {filtered.map((drama) => (
              <Pressable key={drama.id} onPress={() => setSelectedDrama(drama)} style={styles.card}>
                <View style={[styles.poster, { backgroundColor: drama.accentColor }]}>
                  <Ionicons name="play-circle" size={26} color="#fff" />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.genre}>{drama.genre}</Text>
                  <Text style={styles.cardTitle}>{drama.title}</Text>
                  <Text style={styles.cardSub} numberOfLines={2}>{drama.synopsis}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {tab === "trending" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sedang Trending</Text>
            {trendingList.map((drama, idx) => (
              <Pressable key={drama.id} onPress={() => setSelectedDrama(drama)} style={styles.card}>
                <View style={styles.rankBox}>
                  <Text style={styles.rankText}>#{idx + 1}</Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{drama.title}</Text>
                  <Text style={styles.epCount}>{drama.genre} • {drama.episodes.length} Episode</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {tab === "library" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Riwayat Tontonan</Text>
            {history.length === 0 ? (
              <Text style={styles.emptyText}>Belum ada episode yang ditonton. Mulai tonton dari tab Home!</Text>
            ) : (
              history.map((item) => {
                const drama = DRAMAS.find((d) => d.id === item.dramaId);
                if (!drama) return null;
                return (
                  <Pressable
                    key={item.dramaId}
                    onPress={() => setPlaying({ drama, epIndex: Math.max(0, item.epNumber - 1) })}
                    style={styles.card}
                  >
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardTitle}>{drama.title}</Text>
                      <Text style={styles.epCount}>Lanjutkan Episode {item.epNumber}</Text>
                    </View>
                    <Ionicons name="play-circle" size={28} color="#F04E83" />
                  </Pressable>
                );
              })
            )}
          </View>
        )}

        {tab === "profile" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Langganan DramaReels</Text>
            <View style={styles.subCard}>
              <Text style={styles.subBadge}>{isPremium ? "PREMIUM AKTIF" : "PAKET FREE"}</Text>
              <Text style={styles.subHeading}>DramaReels Premium — Rp10.000/bulan</Text>
              <Text style={styles.cardSub}>• Bebas iklan di sela-sela episode</Text>
              <Text style={styles.cardSub}>• Akses penuh seluruh katalog drama</Text>
              <Pressable
                onPress={() => setIsPremium((v) => !v)}
                style={styles.toggleBtn}
              >
                <Text style={styles.toggleBtnText}>
                  {isPremium ? "Kembalikan ke Mode FREE (Uji Iklan)" : "Aktifkan Simulasi PREMIUM"}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.navBar}>
        {[
          { id: "home", label: "Home", icon: "home" },
          { id: "discover", label: "Discover", icon: "compass" },
          { id: "trending", label: "Trending", icon: "flame" },
          { id: "library", label: "Library", icon: "bookmark" },
          { id: "profile", label: "Profile", icon: "person" },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <Pressable key={item.id} onPress={() => setTab(item.id as Tab)} style={styles.navItem}>
              <Ionicons name={item.icon as any} size={20} color={active ? "#F04E83" : "#8E8A9E"} />
              <Text style={[styles.navLabel, active && { color: "#F04E83" }]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {selectedDrama && (
        <Modal visible transparent animationType="slide" onRequestClose={() => setSelectedDrama(null)}>
          <View style={styles.modalBg}>
            <View style={styles.modalSheet}>
              <View style={styles.modalHead}>
                <Text style={styles.modalTitle}>{selectedDrama.title}</Text>
                <Pressable onPress={() => setSelectedDrama(null)}>
                  <Ionicons name="close" size={22} color="#F7F5FA" />
                </Pressable>
              </View>
              <Text style={styles.cardSub}>{selectedDrama.synopsis}</Text>
              {selectedDrama.episodes.map((ep, idx) => (
                <Pressable
                  key={ep.id}
                  onPress={() => {
                    const target = selectedDrama;
                    setSelectedDrama(null);
                    setPlaying({ drama: target, epIndex: idx });
                  }}
                  style={styles.epRow}
                >
                  <Text style={styles.epRowText}>Ep. {ep.number}: {ep.title}</Text>
                  <Ionicons name="play" size={16} color="#F04E83" />
                </Pressable>
              ))}
            </View>
          </View>
        </Modal>
      )}

      {playing && (
        <MobilePlayer
          drama={playing.drama}
          initialIndex={playing.epIndex}
          isPremium={isPremium}
          onClose={() => setPlaying(null)}
          onUpgrade={() => setTab("profile")}
          onRecordHistory={recordHistory}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#171521" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: "#F04E83",
    alignItems: "center",
    justifyContent: "center",
  },
  brandText: { color: "#F7F5FA", fontSize: 18, fontWeight: "800" },
  planBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  planPremium: { backgroundColor: "#F04E83" },
  planText: { color: "#F7F5FA", fontSize: 11, fontWeight: "800" },
  body: { flex: 1, paddingHorizontal: 16 },
  section: { paddingTop: 16, gap: 12 },
  hero: {
    backgroundColor: "#211E2E",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
  },
  heroTag: { color: "#F04E83", fontSize: 10, fontWeight: "800", marginBottom: 6 },
  heroTitle: { color: "#F7F5FA", fontSize: 20, fontWeight: "800", marginBottom: 6 },
  heroDesc: { color: "#CFCBD9", fontSize: 12, lineHeight: 18, marginBottom: 14 },
  heroBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F7F5FA",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  heroBtnText: { color: "#171521", fontSize: 12, fontWeight: "800" },
  sectionTitle: { color: "#F7F5FA", fontSize: 15, fontWeight: "800", marginTop: 4 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#211E2E",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  poster: {
    width: 58,
    height: 78,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cardInfo: { flex: 1, gap: 3 },
  genre: { color: "#F04E83", fontSize: 11, fontWeight: "700" },
  cardTitle: { color: "#F7F5FA", fontSize: 14, fontWeight: "800" },
  cardSub: { color: "#B8B3C7", fontSize: 12, lineHeight: 17 },
  epCount: { color: "#8C5CF6", fontSize: 11, fontWeight: "700", marginTop: 2 },
  input: {
    backgroundColor: "#211E2E",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: "#F7F5FA",
    fontSize: 13,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  rankBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#F04E83",
    alignItems: "center",
    justifyContent: "center",
  },
  rankText: { color: "#fff", fontWeight: "900", fontSize: 13 },
  emptyText: { color: "#9C97AD", fontSize: 13, textAlign: "center", marginTop: 24 },
  subCard: {
    backgroundColor: "#211E2E",
    borderRadius: 18,
    padding: 18,
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(240,78,131,0.35)",
  },
  subBadge: { color: "#F04E83", fontSize: 11, fontWeight: "800" },
  subHeading: { color: "#F7F5FA", fontSize: 16, fontWeight: "800" },
  toggleBtn: {
    marginTop: 8,
    backgroundColor: "#8C5CF6",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  toggleBtnText: { color: "#fff", fontSize: 13, fontWeight: "800" },
  navBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
    backgroundColor: "#171521",
    paddingVertical: 8,
  },
  navItem: { flex: 1, alignItems: "center", gap: 3 },
  navLabel: { color: "#8E8A9E", fontSize: 10, fontWeight: "700" },
  modalBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.75)", justifyContent: "flex-end" },
  modalSheet: {
    backgroundColor: "#211E2E",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
  },
  modalHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  modalTitle: { color: "#F7F5FA", fontSize: 17, fontWeight: "800", flex: 1 },
  epRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#171521",
    padding: 13,
    borderRadius: 12,
  },
  epRowText: { color: "#F7F5FA", fontSize: 13, fontWeight: "700" },
});
