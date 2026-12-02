import React, { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useVideoPlayer, VideoView } from "expo-video";
import { Drama } from "../data/dramas";

interface Props {
  drama: Drama;
  initialIndex?: number;
  isPremium: boolean;
  onClose: () => void;
  onUpgrade: () => void;
  onRecordHistory: (dramaId: string, epNumber: number) => void;
}

export function MobilePlayer({
  drama,
  initialIndex = 0,
  isPremium,
  onClose,
  onUpgrade,
  onRecordHistory,
}: Props) {
  const [epIndex, setEpIndex] = useState(initialIndex);
  const [currentTime, setCurrentTime] = useState(0);
  const [showingAd, setShowingAd] = useState(false);
  const [adCountdown, setAdCountdown] = useState(5);
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);

  const episode = drama.episodes[epIndex] ?? drama.episodes[0];
  const activeSub = episode.subtitles.find(
    (s) => currentTime >= s.start && currentTime <= s.end
  );

  const player = useVideoPlayer(episode.videoUrl, (p) => {
    p.loop = false;
    p.play();
  });

  useEffect(() => {
    onRecordHistory(drama.id, episode.number);
    setCurrentTime(0);
    const interval = setInterval(() => {
      if (player) setCurrentTime(player.currentTime ?? 0);
    }, 300);
    return () => clearInterval(interval);
  }, [epIndex, drama.id, player]);

  useEffect(() => {
    if (!showingAd) return;
    if (adCountdown <= 0) {
      setShowingAd(false);
      if (pendingIndex !== null) {
        setEpIndex(pendingIndex);
        setPendingIndex(null);
      }
      return;
    }
    const t = setTimeout(() => setAdCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [showingAd, adCountdown, pendingIndex]);

  const switchEpisode = (target: number) => {
    if (target < 0 || target >= drama.episodes.length) return;
    if (!isPremium && target !== epIndex) {
      player.pause();
      setPendingIndex(target);
      setAdCountdown(5);
      setShowingAd(true);
      return;
    }
    setEpIndex(target);
  };

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <VideoView
          player={player}
          style={styles.video}
          contentFit="cover"
          nativeControls={false}
        />

        <View style={styles.topBar}>
          <Pressable onPress={onClose} style={styles.iconBtn}>
            <Ionicons name="close" size={22} color="#F7F5FA" />
          </Pressable>
          <View style={styles.titleWrap}>
            <Text style={styles.dramaTitle} numberOfLines={1}>
              {drama.title}
            </Text>
            <Text style={styles.epLabel}>
              Episode {episode.number} / {drama.episodes.length}
            </Text>
          </View>
          <View style={{ width: 38 }} />
        </View>

        <View style={styles.bottomArea}>
          {activeSub ? (
            <View style={styles.subBox}>
              <Text style={styles.subText}>{activeSub.text}</Text>
            </View>
          ) : null}

          <Text style={styles.epName}>
            Ep. {episode.number}: {episode.title}
          </Text>

          <View style={styles.controls}>
            <Pressable
              disabled={epIndex === 0}
              onPress={() => switchEpisode(epIndex - 1)}
              style={[styles.navBtn, epIndex === 0 && styles.disabled]}
            >
              <Ionicons name="chevron-back" size={18} color="#fff" />
              <Text style={styles.btnText}>Sebelumnya</Text>
            </Pressable>

            <Pressable
              disabled={epIndex >= drama.episodes.length - 1}
              onPress={() => switchEpisode(epIndex + 1)}
              style={[
                styles.nextBtn,
                epIndex >= drama.episodes.length - 1 && styles.disabled,
              ]}
            >
              <Text style={styles.btnText}>Berikutnya</Text>
              <Ionicons name="chevron-forward" size={18} color="#fff" />
            </Pressable>
          </View>
        </View>

        {showingAd && (
          <View style={styles.adOverlay}>
            <Text style={styles.adBadge}>IKLAN SELA EPISODE • MODE FREE</Text>
            <Text style={styles.adHeading}>Lanjut dalam {adCountdown} detik</Text>
            <Text style={styles.adDesc}>
              Upgrade ke DramaReels Premium (Rp10.000/bulan) untuk menonton
              tanpa jeda iklan.
            </Text>
            <Pressable
              onPress={() => {
                setShowingAd(false);
                onClose();
                onUpgrade();
              }}
              style={styles.upgradeBtn}
            >
              <Text style={styles.btnText}>Coba Simulasi Premium</Text>
            </Pressable>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#171521", justifyContent: "space-between" },
  video: { ...StyleSheet.absoluteFillObject },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 46,
    paddingHorizontal: 16,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  titleWrap: { alignItems: "center", flex: 1, paddingHorizontal: 8 },
  dramaTitle: { color: "#F7F5FA", fontWeight: "700", fontSize: 15 },
  epLabel: { color: "#F04E83", fontWeight: "700", fontSize: 12, marginTop: 2 },
  bottomArea: { padding: 16, paddingBottom: 30, backgroundColor: "rgba(23,21,33,0.72)" },
  subBox: {
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.78)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  subText: { color: "#F7F5FA", fontSize: 14, textAlign: "center", fontWeight: "600" },
  epName: { color: "#F7F5FA", fontSize: 14, fontWeight: "700", marginBottom: 12 },
  controls: { flexDirection: "row", gap: 10 },
  navBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.14)",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 4,
  },
  nextBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F04E83",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 4,
  },
  disabled: { opacity: 0.35 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  adOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(23,21,33,0.96)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  adBadge: { color: "#F04E83", fontWeight: "800", fontSize: 11, marginBottom: 10 },
  adHeading: { color: "#F7F5FA", fontSize: 22, fontWeight: "800", marginBottom: 8 },
  adDesc: { color: "#CFCBD9", fontSize: 13, textAlign: "center", marginBottom: 20, lineHeight: 20 },
  upgradeBtn: { backgroundColor: "#8C5CF6", paddingHorizontal: 20, paddingVertical: 12, borderRadius: 999 },
});
