import { Stack } from "expo-router";

export default function RootLayout() {
  // Replace with your actual auth logic
  const isAuth = false;

  return (
    <Stack>
      <Stack.Protected guard={isAuth}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={!isAuth}>
        <Stack.Screen name="auth" options={{ title: "Authentication" }} />
      </Stack.Protected>
    </Stack>
  );
}
