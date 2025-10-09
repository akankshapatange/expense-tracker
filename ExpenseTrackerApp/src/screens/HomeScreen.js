import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { transactionService } from '../api/transactionService';

const HomeScreen = () => {
  const { user, logout } = useAuth();
  const [summary, setSummary] = useState({ income: 0, expenses: 0, balance: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const resp = await transactionService.getSummary();
      if (mounted && resp && resp.success && resp.data) {
        setSummary(resp.data);
      }
      const recentResp = await transactionService.recent();
      if (mounted && recentResp && recentResp.success && recentResp.data) {
        setRecent(recentResp.data);
      }
      setLoading(false);
    })();
    return () => { mounted = false; };
  }, []);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Welcome to Expense Tracker!</Text>
        <Text style={styles.subtitle}>Hello, {user?.name}!</Text>
        
        <View style={styles.cardsContainer}>
          <View style={[styles.card, styles.balanceCard]}>
            <Text style={[styles.cardTitle,{color:'blue',fontSize:18,fontWeight:800}]}>Total Balance</Text>
            <Text style={styles.cardValue}>
              {user?.currency} {loading ? '...' : summary.balance.toFixed(2)}
            </Text>
          </View>
          <View style={[styles.card, styles.incomeCard]}>
            <Text style={[styles.cardTitle,{color:'green',fontSize:18,fontWeight:800}]}>Income</Text>
            <Text style={styles.cardValue}>
              {user?.currency} {loading ? '...' : summary.income.toFixed(2)}
            </Text>
          </View>
          <View style={[styles.card, styles.expenseCard]}>
            <Text style={[styles.cardTitle,{color:'red',fontSize:18,fontWeight:800}]}>Expenses</Text>
            <Text style={styles.cardValue}>
              {user?.currency} {loading ? '...' : summary.expenses.toFixed(2)}
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Email:</Text>
          <Text style={styles.infoValue}>{user?.email}</Text>
          
          <Text style={styles.infoLabel}>Currency:</Text>
          <Text style={styles.infoValue}>{user?.currency}</Text>
        </View>

        <Text style={[styles.subtitle, { marginBottom: 8, }]}>Recent Transactions</Text>
        <FlatList
          data={recent}
          keyExtractor={(i) => i._id}
          renderItem={({ item }) => (
            <View style={styles.recentItem}>
              <Text style={[styles.recentAmt, { color: item.type === 'income' ? '#34C759' : '#FF3B30' }]}>
                {item.type === 'income' ? '+' : '-'} {user?.currency} {Number(item.amount).toFixed(2)}
              </Text>
              <Text style={styles.recentMeta}>{item.category} • {new Date(item.date).toDateString()}</Text>
            </View>
          )}
          ListEmptyComponent={<Text style={{ color: '#666' }}>No recent transactions</Text>}
        />

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  cardsContainer: {
    flexDirection: 'column',
    gap: 12,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  balanceCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  incomeCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#34C759',
  },
  expenseCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF3B30',
  },
  cardTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  cardValue: {
    fontSize: 20,
    fontWeight: '500',
    color: '#333',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    // marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoLabel: {
    fontSize: 14,
    color: '#999',
    marginTop: 10,
  },
  infoValue: {
    fontSize: 18,
    color: '#333',
    fontWeight: '600',
    marginBottom: 10,
  },
  comingSoon: {
    fontSize: 16,
    color: '#007AFF',
    textAlign: 'center',
    marginBottom: 30,
    fontWeight: '500',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default HomeScreen;