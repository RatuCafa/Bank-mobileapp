import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import {
  BankAccount,
  getMyBankAccount,
  transferFunds,
} from '../lib/bankService';

function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function TransferScreen() {
  const [account, setAccount] = useState<BankAccount | null>(null);
  const [recipientAccount, setRecipientAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadAccount = useCallback(async () => {
    setLoading(true);
    try {
      const acc = await getMyBankAccount();
      setAccount(acc);
    } catch (err: any) {
      Alert.alert('Gagal memuat rekening', err?.message || 'Terjadi kesalahan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccount();
  }, [loadAccount]);

  async function handleTransfer() {
    const parsedAmount = Number(amount.replace(/[^0-9.]/g, ''));
    setSubmitting(true);
    try {
      await transferFunds({
        recipientAccountNumber: recipientAccount,
        amount: parsedAmount,
        note,
      });
      setRecipientAccount('');
      setAmount('');
      setNote('');
      await loadAccount();

      Alert.alert('Berhasil', 'Transfer sudah terkirim.', [
        { text: 'Tetap di sini', style: 'cancel' },
        { text: 'Lihat Riwayat', onPress: () => router.push('./menu/transactions') },
      ]);
    } catch (err: any) {
      Alert.alert('Transfer gagal', err?.message || 'Coba periksa saldo dan nomor rekening.');
    } finally {
      setSubmitting(false);
    }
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
      <ScrollView contentContainerStyle={styles.content}>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Transfer Antar Rekening</Text>
          <TextInput
            style={styles.input}
            placeholder="No. rekening tujuan (contoh: 8810...)"
            keyboardType="number-pad"
            value={recipientAccount}
            onChangeText={setRecipientAccount}
          />
          <TextInput
            style={styles.input}
            placeholder="Nominal (contoh: 50000)"
            keyboardType="number-pad"
            value={amount}
            onChangeText={setAmount}
          />
          <TextInput
            style={styles.input}
            placeholder="Catatan (opsional)"
            value={note}
            onChangeText={setNote}
          />
          <TouchableOpacity
            style={[styles.button, submitting && styles.buttonDisabled]}
            onPress={handleTransfer}
            disabled={submitting}
          >
            <Text style={styles.buttonText}>
              {submitting ? 'Memproses...' : 'Kirim Transfer'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push('./menu/transactions')}
        >
          <Text style={styles.secondaryButtonText}>Lihat Riwayat Transaksi</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F3EF' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F7F3EF' },
  content: { padding: 16, paddingBottom: 32 },
  balanceCard: {
    backgroundColor: '#5C3A2C',
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
  },
  brand: { color: '#F3D9C6', fontSize: 13, fontWeight: '700', marginBottom: 8 },
  label: { color: '#E2C9B8', fontSize: 12 },
  accountNumber: { color: '#FFFFFF', fontSize: 20, fontWeight: '700', marginBottom: 10 },
  balance: { color: '#FFFFFF', fontSize: 26, fontWeight: '800' },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E9DFD6',
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#2D1E17', marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#D8C9BC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#FCF9F6',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#7C4D3A',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#7C4D3A',
  },
  secondaryButtonText: { color: '#7C4D3A', fontSize: 14, fontWeight: '700' },
});