import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import {
  BankAccount,
  BankTransaction,
  getMyBankAccount,
  getTransactions,
} from '../lib/bankService';

function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function TransactionsScreen() {
  const [account, setAccount] = useState<BankAccount | null>(null);
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const acc = await getMyBankAccount();
      setAccount(acc);
      const txList = await getTransactions(acc.id);
      setTransactions(txList);
    } catch (err: any) {
      Alert.alert('Gagal memuat riwayat', err?.message || 'Terjadi kesalahan.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  function renderItem({ item }: { item: BankTransaction }) {
    const isIncoming = item.type === 'transfer_in' || item.type === 'topup';
    const label =
      item.type === 'transfer_in'
        ? 'Transfer Masuk'
        : item.type === 'topup'
          ? 'Top Up'
          : 'Transfer Keluar';

    return (
      <View style={styles.txCard}>
        <View style={styles.txRow}>
          <Text style={styles.txTitle}>{label}</Text>
          <Text style={[styles.txAmount, isIncoming ? styles.inText : styles.outText]}>
            {isIncoming ? '+' : '-'} {formatRupiah(item.amount)}
          </Text>
        </View>
        {item.counterparty_account_number ? (
          <Text style={styles.txMeta}>Rekening: {item.counterparty_account_number}</Text>
        ) : null}
        {item.note ? <Text style={styles.txMeta}>Catatan: {item.note}</Text> : null}
        <Text style={styles.txMeta}>
          Saldo akhir: {formatRupiah(item.balance_after)} • {formatDate(item.created_at)}
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#7C4D3A" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadHistory(true)} />
        }
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerBox}>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.title}>Riwayat Transaksi</Text>
                <Text style={styles.subtitle}>
                  Rekening {account?.account_number ?? '-'} • Saldo {formatRupiah(account?.balance ?? 0)}
                </Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>Belum ada riwayat transaksi.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F3EF' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F7F3EF' },
  listContent: { padding: 16, paddingBottom: 32 },
  headerBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E9DFD6',
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  title: { fontSize: 18, fontWeight: '800', color: '#2D1E17' },
  subtitle: { fontSize: 12, color: '#6E5A50', marginTop: 2 },
  transferBtn: {
    backgroundColor: '#7C4D3A',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  transferBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  txCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E9DFD6',
  },
  txRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  txTitle: { fontSize: 14, fontWeight: '700', color: '#2D1E17' },
  txAmount: { fontSize: 14, fontWeight: '800' },
  inText: { color: '#15803D' },
  outText: { color: '#B91C1C' },
  txMeta: { fontSize: 12, color: '#6E5A50', marginTop: 2 },
  emptyText: { textAlign: 'center', color: '#6E5A50', marginTop: 18 },
});