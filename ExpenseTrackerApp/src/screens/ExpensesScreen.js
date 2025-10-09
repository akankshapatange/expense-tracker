import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, SafeAreaView, Linking } from 'react-native';
import { transactionService } from '../api/transactionService';
import { useAuth } from '../context/AuthContext';

const ExpensesScreen = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');

  const load = async () => {
    const resp = await transactionService.list('expense');
    if (resp && resp.success) setItems(resp.data);
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      Alert.alert('Invalid amount');
      return;
    }
    const resp = await transactionService.add({ amount: val, type: 'expense', category, note });
    if (resp && resp.success) {
      setAmount('');
      setNote('');
      await load();
    } else {
      Alert.alert('Failed to add expense', resp?.message || '');
    }
  };

  const remove = async (id) => {
    const resp = await transactionService.remove(id);
    if (resp && resp.success) {
      await load();
    } else {
      Alert.alert('Failed to delete');
    }
  };

  const exportExcel = async () => {
    const url = await transactionService.exportUrl();
    if (!url) return Alert.alert('Cannot build export link');
    Linking.openURL(url);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.amount}>- {user?.currency} {item.amount.toFixed(2)}</Text>
        <Text style={styles.meta}>{item.category} • {new Date(item.date).toDateString()}</Text>
        {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
      </View>
      <TouchableOpacity onPress={() => remove(item._id)} style={styles.deleteBtn}>
        <Text style={styles.deleteTxt}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Expenses</Text>
      <View style={styles.formRow}>
        <TextInput placeholder="Amount" keyboardType="numeric" value={amount} onChangeText={setAmount} style={styles.input} />
        <TextInput placeholder="Category" value={category} onChangeText={setCategory} style={styles.input} />
      </View>
      <TextInput placeholder="Note (optional)" value={note} onChangeText={setNote} style={styles.input} />
      <View style={styles.actions}>
        <TouchableOpacity onPress={add} style={styles.addBtn}><Text style={styles.addTxt}>Add Expense</Text></TouchableOpacity>
        <TouchableOpacity onPress={exportExcel} style={styles.exportBtn}><Text style={styles.exportTxt}>Export</Text></TouchableOpacity>
      </View>
      <FlatList data={items} keyExtractor={(i) => i._id} renderItem={renderItem} contentContainerStyle={{ paddingVertical: 10 }} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12, color: '#333' },
  formRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  input: { flex: 1, backgroundColor: '#fff', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#e0e0e0' },
  actions: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  addBtn: { backgroundColor: '#FF9500', padding: 12, borderRadius: 8 },
  addTxt: { color: '#fff', fontWeight: '600' },
  exportBtn: { backgroundColor: '#007AFF', padding: 12, borderRadius: 8 },
  exportTxt: { color: '#fff', fontWeight: '600' },
  card: { flexDirection: 'row', backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 10, alignItems: 'center' },
  amount: { fontSize: 18, fontWeight: '700', color: '#FF3B30' },
  meta: { color: '#666', marginTop: 4 },
  note: { color: '#333', marginTop: 4 },
  deleteBtn: { padding: 8, backgroundColor: '#FF3B30', borderRadius: 6, marginLeft: 10 },
  deleteTxt: { color: '#fff' },
});

export default ExpensesScreen;


