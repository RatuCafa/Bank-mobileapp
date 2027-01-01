import { supabase } from './supabase';

export interface BankAccount {
  id: string;
  user_id: string;
  account_number: string;
  balance: number;
  created_at: string;
}

export interface BankTransaction {
  id: string;
  account_id: string;
  counterparty_account_number: string | null;
  type: 'transfer_in' | 'transfer_out' | 'topup';
  amount: number;
  balance_after: number;
  note: string | null;
  created_at: string;
}

export async function getMyBankAccount(): Promise<BankAccount> {
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) {
    throw new Error('Sesi login tidak ditemukan.');
  }

  const { data, error } = await supabase
    .from('bank_accounts')
    .select('id, user_id, account_number, balance, created_at')
    .eq('user_id', authData.user.id)
    .single();

  if (error) {
    throw new Error(error.message || 'Gagal memuat rekening bank.');
  }

  return {
    ...data,
    balance: Number(data.balance),
  };
}

export async function getTransactions(accountId: string): Promise<BankTransaction[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('id, account_id, counterparty_account_number, type, amount, balance_after, note, created_at')
    .eq('account_id', accountId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Gagal memuat riwayat mutasi.');
  }

  return (data ?? []).map((tx) => ({
    ...tx,
    amount: Number(tx.amount),
    balance_after: Number(tx.balance_after),
  }));
}

export async function transferFunds(params: {
  recipientAccountNumber: string;
  amount: number;
  note?: string;
}): Promise<string> {
  const cleanAccount = params.recipientAccountNumber.trim();
  const numericAmount = Number(params.amount);

  if (!cleanAccount) {
    throw new Error('Nomor rekening tujuan wajib diisi.');
  }
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error('Nominal transfer harus lebih dari 0.');
  }

  const { data, error } = await supabase.rpc('transfer_funds', {
    p_recipient_account_number: cleanAccount,
    p_amount: numericAmount,
    p_note: params.note?.trim() || null,
  });

  if (error) {
    throw new Error(error.message || 'Transfer gagal diproses.');
  }

  return String(data);
}