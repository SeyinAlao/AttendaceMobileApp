import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, StatusBar, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from "@expo/vector-icons"; 
import { useClasses, ClassItem } from "../contexts/ClassContext";

export default function ClassHistoryScreen() {
  const router = useRouter();
  const { history, restoreClass } = useClasses(); 

  const handleRestore = (item: ClassItem) => {
    Alert.alert("Restore Class", `Do you want to add ${item.title} back to your active list?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Restore", onPress: () => {
          restoreClass(item.id);
          router.back();
        } 
      }
    ]);
  };

  const renderItem = ({ item }: { item: ClassItem }) => (
    <View style={styles.card}>

      <View style={styles.iconBox}>
        <Ionicons name="time-outline" size={24} color="#64748B" />
      </View>
      
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardSub}>{item.days.join(', ')} • {item.time}</Text>
        <Text style={styles.cardMeta}>Deleted Record</Text>
      </View>

      <TouchableOpacity style={styles.restoreBtn} onPress={() => handleRestore(item)}>
        <Ionicons name="refresh-outline" size={22} color="#0A4D68" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Class History</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={history}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="file-tray-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyText}>No deleted classes in history.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F8FAFC' 
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backBtn: { padding: 5 },
  headerTitle: { 
    fontSize: 18, 
    fontWeight: '700', 
    color: '#0F172A' 
  },

  list: { padding: 20 },
  
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  iconBox: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  cardContent: { 
    flex: 1 
  },
  cardTitle: { 
    fontSize: 16,
    fontWeight: '700',
    color: '#334155' 
  },
  cardSub: { 
    fontSize: 13, 
    color: '#64748B', 
    marginTop: 2 
  },
  cardMeta: { 
    fontSize: 11, 
    color: '#EF4444', 
    marginTop: 4, 
    fontWeight: '600', 
    textTransform: 'uppercase' 
  },

  restoreBtn: {
    padding: 10,
    backgroundColor: '#E0F2FE',
    borderRadius: 8,
  },

  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 16,
    marginTop: 10,
  },
});