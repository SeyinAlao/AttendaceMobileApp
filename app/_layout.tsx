import { Tabs } from "expo-router";
import { ClassProvider } from "../contexts/ClassContext"; 
import { Ionicons } from "@expo/vector-icons"; 
import { useColorScheme, Platform } from "react-native"; 
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <SafeAreaProvider>
      <ClassProvider>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: isDark ? '#111827' : '#FFFFFF',
              borderTopColor: isDark ? '#374151' : '#E5E7EB',
              
              height: Platform.OS === 'ios' ? 125 : 80,
              
              paddingBottom: Platform.OS === 'ios' ? 55 : 20,
              paddingTop: 10,
            },
            tabBarActiveTintColor: '#0A4D68',
            tabBarInactiveTintColor: '#9CA3AF',
            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '600',
              marginBottom: 5, 
            }
          }}
        >
          {/* --- HIDDEN FILES --- */}
          <Tabs.Screen name="index" options={{ href: null, tabBarStyle: { display: 'none' } }} />
          <Tabs.Screen name="signup" options={{ href: null, tabBarStyle: { display: 'none' } }} />
          <Tabs.Screen name="student-details" options={{ href: null }} />
          <Tabs.Screen name="classhistory" options={{ href: null }} />

          {/* --- VISIBLE TABS --- */}
          
          <Tabs.Screen 
            name="dashboards" 
            options={{ 
              title: 'Home',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons 
                  name={focused ? 'home' : 'home-outline'} 
                  size={24} 
                  color={color} 
                />
              ),
            }} 
          />

          <Tabs.Screen 
            name="Class-list" 
            options={{ 
              title: 'Classes',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons 
                  name={focused ? 'book' : 'book-outline'} 
                  size={24} 
                  color={color} 
                />
              ),
            }} 
          />

          <Tabs.Screen 
            name="profilescreen" 
            options={{ 
              title: 'Profile',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons 
                  name={focused ? 'person-circle' : 'person-circle-outline'} 
                  size={28} 
                  color={color} 
                />
              ),
            }} 
          />
        </Tabs>
      </ClassProvider>
    </SafeAreaProvider>
  );
}