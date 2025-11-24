import React, { useState } from "react";
import {
  FlatList,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
// 1. USE CORRECT SAFE AREA IMPORT
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { Ionicons } from "@expo/vector-icons"; 
import { useClasses, ClassItem } from "../contexts/ClassContext"; 

const COLORS = {
  light: {
    bg: "#F8FAFC",        
    card: "#FFFFFF",
    text: "#1E293B",
    subText: "#64748B",
    primary: "#0F172A",
    border: "#E2E8F0",
    iconBg: "#F1F5F9",
  },
  dark: {
    bg: "#0F172A",
    card: "#1E293B",
    text: "#F8FAFC",
    subText: "#94A3B8",
    primary: "#38BDF8",
    border: "#334155",
    iconBg: "#334155",
  }
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export default function Dashboard() {
  const router = useRouter();
  const { classes } = useClasses(); 

  const [isDarkMode, setIsDarkMode] = useState(false);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const [selectedDay, setSelectedDay] = useState<string>('Mon');

  const displayClasses = classes.filter(c => c.days.includes(selectedDay));

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut(auth);
            router.replace("/"); 
          } catch (error) {
            console.error("Logout error:", error);
            Alert.alert("Error", "Failed to log out");
          }
        },
      },
    ]);
  };

  // --- Components ---
  const DayChip = ({ day }: { day: string }) => {
    const isSelected = selectedDay === day;
    return (
      <TouchableOpacity 
        onPress={() => setSelectedDay(day)} 
        style={[
          styles.chip, 
          { 
            backgroundColor: isSelected ? theme.primary : theme.card,
            borderColor: isSelected ? theme.primary : theme.border,
            borderWidth: 1
          }
        ]}
      >
        <Text style={{ 
          fontWeight: '600', 
          color: isSelected ? (isDarkMode ? '#000' : '#FFF') : theme.subText 
        }}>
          {day}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderClassCard = ({ item }: { item: ClassItem }) => {
    const statusColor = item.status === 'Taken' ? '#10B981' : item.status === 'Cancelled' ? '#EF4444' : '#F59E0B';

    return (
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>

        <View style={[styles.iconBox, { backgroundColor: theme.iconBg }]}>
          <Ionicons name={item.icon as any} size={24} color={theme.text} />
        </View>

        <View style={styles.cardInfo}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>{item.title}</Text>
          <Text style={[styles.cardSub, { color: theme.subText }]}>
            {item.time} • {item.location}
          </Text>
        </View>

        <View style={[styles.statusPill, { backgroundColor: statusColor + '20' }]}>
          <View style={[styles.dot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>{item.status}</Text>
        </View>
      </View>
    );
  };

  return (
    // 2. USE EDGES PROP TO FIX TOP PADDING
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      
      {/* --- HEADER --- */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: theme.subText }]}>Welcome back,</Text>
          <Text style={[styles.username, { color: theme.text }]}>
            {auth.currentUser?.displayName || "Student"}
          </Text>
        </View>

        <View style={styles.headerActions}>
          {/* Theme Toggle Button */}
          <TouchableOpacity onPress={() => setIsDarkMode(!isDarkMode)} style={[styles.iconBtn, { backgroundColor: theme.card }]}>
            <Ionicons name={isDarkMode ? "sunny" : "moon"} size={20} color={theme.text} />
          </TouchableOpacity>

          {/* Logout Button */}
          <TouchableOpacity onPress={handleLogout} style={[styles.iconBtn, { backgroundColor: theme.card, marginLeft: 10 }]}>
            <Ionicons name="log-out-outline" size={22} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      {/* --- DAY FILTER --- */}
      <View style={styles.chipsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: 20}}>
          {DAYS.map(day => <DayChip key={day} day={day} />)}
        </ScrollView>
      </View>

      {/* --- CLASS LIST --- */}
      <FlatList
        data={displayClasses}
        keyExtractor={(i) => i.id}
        renderItem={renderClassCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={theme.subText} />
            <Text style={{ color: theme.subText, marginTop: 12 }}>No classes on {selectedDay}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 10, // Reduced slightly as SafeAreaView handles the notch
    paddingBottom: 10,
  },
  greeting: {
    fontSize: 14,
    fontWeight: '500'
  },
  username: {
    fontSize: 24,
    fontWeight: '800'
  },
  headerActions: {
    flexDirection: 'row'
  },
  iconBtn: {
    width: 40, height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  chipsContainer: {
    marginTop: 20,
    marginBottom: 10,
    height: 50
  },
  chip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    marginRight: 10,
    justifyContent: 'center'
  },

  // List
  listContent: { padding: 24 },
  
  // Card
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    // Minimalist shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1
  },
  iconBox: {
    width: 48, height: 48,
    borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
    marginRight: 16,
  },
  cardInfo: { 
    flex: 1
   },
  cardTitle: {
     fontSize: 16, 
     fontWeight: '700', 
     marginBottom: 4 
    },
  cardSub: { 
    fontSize: 13,
    fontWeight: '500'
    },

  // Status
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700'
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60
  },
});