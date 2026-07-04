import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';

export interface PendingSponsorClaimView {
  id: string;
  rewardName: string;
  sponsorName: string;
  coinsSpent: number;
  createdAt: string;
}

interface ParentRewardControlSectionProps {
  claims: PendingSponsorClaimView[];
  loading?: boolean;
  onApprove: (claimId: string) => void;
  onReject: (claimId: string) => void;
}

export function ParentRewardControlSection({
  claims,
  loading,
  onApprove,
  onReject,
}: ParentRewardControlSectionProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Ödül kontrolü</Text>
      <Text style={styles.subtitle}>Sponsor ödüllerini onayla veya reddet</Text>

      <View style={styles.card}>
        {loading ? (
          <ActivityIndicator color="#EA580C" style={{ padding: 20 }} />
        ) : claims.length === 0 ? (
          <Text style={styles.empty}>Bekleyen sponsor ödülü yok — her şey yolunda!</Text>
        ) : (
          claims.map((claim) => (
            <View key={claim.id} style={styles.claim}>
              <View style={styles.claimBody}>
                <Text style={styles.rewardName}>{claim.rewardName}</Text>
                <Text style={styles.sponsor}>{claim.sponsorName}</Text>
                <Text style={styles.meta}>
                  {claim.coinsSpent > 0 ? `${claim.coinsSpent} jeton · ` : ''}
                  {new Date(claim.createdAt).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.actions}>
                <Pressable onPress={() => onReject(claim.id)} style={styles.rejectBtn}>
                  <Text style={styles.rejectText}>Reddet</Text>
                </Pressable>
                <Pressable onPress={() => onApprove(claim.id)} style={styles.approveBtn}>
                  <Text style={styles.approveText}>Onayla</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 20, marginBottom: 32 },
  title: { fontSize: 16, fontWeight: '800', color: '#44403C' },
  subtitle: { fontSize: 12, fontWeight: '600', color: '#A8A29E', marginBottom: 12, marginTop: 2 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F5F5F4',
  },
  empty: { fontSize: 13, color: '#A8A29E', fontStyle: 'italic', textAlign: 'center', paddingVertical: 12 },
  claim: {
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F4',
    paddingVertical: 14,
  },
  claimBody: { marginBottom: 10 },
  rewardName: { fontSize: 15, fontWeight: '800', color: '#292524' },
  sponsor: { fontSize: 12, fontWeight: '600', color: '#78716C', marginTop: 2 },
  meta: { fontSize: 10, color: '#A8A29E', marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8 },
  rejectBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  rejectText: { fontSize: 13, fontWeight: '800', color: '#DC2626' },
  approveBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FDBA74',
  },
  approveText: { fontSize: 13, fontWeight: '800', color: '#C2410C' },
});
