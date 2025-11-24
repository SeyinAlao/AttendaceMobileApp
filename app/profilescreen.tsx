import React, { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  Image,
  StatusBar,
  ScrollView,
  Platform, 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons'; 
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/config';
import * as ImagePicker from 'expo-image-picker'; 

const COLORS = {
  light: {
    bg: '#F8F8F8',
    card: '#FFFFFF',
    text: '#333333',
    subText: '#666666',
    iconBg: '#E0F2FE',
    border: '#E5E7EB',
    sectionTitle: '#888888',
  },
  dark: {
    bg: '#111827',     
    card: '#1F2937',   
    text: '#F9FAFB',    
    subText: '#9CA3AF', 
    iconBg: '#374151',  
    border: '#374151',
    sectionTitle: '#6B7280',
  }
};

interface OptionRowProps {
  icon: React.ReactNode;
  text: string;
  onPress?: () => void;
  children?: React.ReactNode;
  theme: typeof COLORS.light; 
}

const OptionRow: React.FC<OptionRowProps> = ({ icon, text, onPress, children, theme }) => (
  <TouchableOpacity
    style={styles.optionRow}
    onPress={onPress}
    disabled={!onPress && !children}
    activeOpacity={onPress ? 0.6 : 1}
  >
    <View style={[styles.optionIconBackground, { backgroundColor: theme.iconBg }]}>
      {icon}
    </View>
    <Text style={[styles.optionText, { color: theme.text }]}>{text}</Text>
    
    {children ? children : (
      <Ionicons name="chevron-forward" size={20} color={theme.subText} />
    )}
  </TouchableOpacity>
);

export default function ProfileScreen() {
  const router = useRouter();
  
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  // --- Image Picker Logic ---
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "You need to allow access to photos.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  // --- Logout Logic (Fixed for Web & Mobile) ---
  const handleLogout = () => {
    console.log("Logout button pressed");

    const performLogout = async () => {
      try {
        await signOut(auth);
        console.log("User signed out successfully");
        
        if (Platform.OS === 'web') {
           router.replace('/'); 
        } else {
           router.replace('/'); 
        }
      } catch (error) {
        console.error("Logout error:", error);
        Alert.alert('Error', 'Failed to log out');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm("Are you sure you want to log out?")) {
        performLogout();
      }
    } else {
      Alert.alert('Log Out', 'Are you sure you want to log out?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive', 
          onPress: performLogout,
        },
      ]);
    }
  };

  // User Info
  const userName = auth.currentUser?.displayName || "User";
  const userEmail = auth.currentUser?.email || "No Email";
  const userInitial = userName.charAt(0).toUpperCase();

  return (
    // 2. USE EDGES to avoid padding the bottom (Tabs handle that)
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerButton} /> 
        <Text style={[styles.headerTitle, { color: theme.text }]}>Profile</Text>
        <View style={styles.headerButton} /> 
      </View>

      {/* ScrollView allows you to reach the bottom button on small screens */}
      <ScrollView 
        contentContainerStyle={[styles.scrollContent]} 
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Image Area */}
        <View style={styles.profileImageContainer}>
          <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
            <View style={[styles.profileImageCircle, { backgroundColor: '#0A4D68' }]}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.image} />
              ) : (
                <Text style={styles.avatarText}>{userInitial}</Text>
              )}
              
              {/* Camera Icon Badge */}
              <View style={[styles.cameraBadge, { borderColor: theme.bg }]}>
                <Ionicons name="camera" size={14} color="#FFF" />
              </View>
            </View>
          </TouchableOpacity>
        </View>
        
        <Text style={[styles.username, { color: theme.text }]}>{userName}</Text>
        <Text style={[styles.role, { color: theme.subText }]}>{userEmail}</Text>

        {/* Account Section */}
        <Text style={[styles.sectionTitle, { color: theme.sectionTitle }]}>ACCOUNT MANAGEMENT</Text>
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <OptionRow
            theme={theme}
            icon={<Ionicons name="person-outline" size={20} color="#3b82f6" />}
            text="Edit Personal Details"
            onPress={() => Alert.alert("Edit", "Edit Details Screen")}
          />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <OptionRow
            theme={theme}
            icon={<Ionicons name="lock-closed-outline" size={20} color="#3b82f6" />}
            text="Change Password"
            onPress={() => Alert.alert("Password", "Change Password Screen")}
          />
        </View>

        {/* Preferences Section */}
        <Text style={[styles.sectionTitle, { color: theme.sectionTitle }]}>PREFERENCES</Text>
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <OptionRow
            theme={theme}
            icon={<Ionicons name="moon-outline" size={20} color="#3b82f6" />}
            text="Dark Mode"
          >
            <Switch
              value={isDarkMode}
              onValueChange={() => setIsDarkMode(!isDarkMode)}
              trackColor={{ false: "#e0e0e0", true: "#60a5fa" }}
              thumbColor={isDarkMode ? "#2563eb" : "#f4f4f4"}
            />
          </OptionRow>
        </View>

        {/* Log Out Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>
          <View style={styles.logoutContent}>
            <Ionicons name="log-out-outline" size={20} color="#d34343" style={{ marginRight: 8 }} />
            <Text style={styles.logoutText}>Log Out</Text>
          </View>
        </TouchableOpacity>
        
        {/* Extra space at bottom for tabs */}
        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Stylesheet ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 15,
    paddingBottom: 15,
  },
  headerButton: {
    width: 30,
    height: 30,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  profileImageContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  profileImageCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden', 
  },
  image: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFF',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 5,
    right: 15,
    backgroundColor: '#3b82f6',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  username: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  role: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 10,
    marginLeft: 5,
    marginTop: 15,
  },
  card: {
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    marginBottom: 20,
    overflow: 'hidden',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 15,
  },
  optionIconBackground: {
    borderRadius: 8,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
  },
  divider: {
    height: 1,
    marginLeft: 66, 
  },
  logoutButton: {
    backgroundColor: '#ffebee',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  logoutContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#d34343',
  },
});