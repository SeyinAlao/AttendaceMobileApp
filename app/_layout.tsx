import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      {/* Hide header on signup */}
      <Stack.Screen
        name="signup"
        options={{
          headerShown: false,
        }}
      />

      {/* Hide header on login (index) */}
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
