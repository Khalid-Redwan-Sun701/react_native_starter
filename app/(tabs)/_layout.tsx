import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#f5f5f5" }, // headers style
        headerShadowVisible: false, // to remove bottom border line of header
        tabBarStyle: {
          backgroundColor: "#f5f5f5",
          borderTopWidth: 0, // to remove top border line of tab bar
          elevation: 0,
          shadowOpacity: 0,
        }, // below tab bar style
        tabBarActiveTintColor: "#6200ee", // active tab color
        tabBarInactiveTintColor: "#666666", // inactive tab color
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Today's Habit",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="calendar-today"
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="streaks"
        options={{
          title: "Streaks",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="chart-line"
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="add-habit"
        options={{
          title: "Add habit",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="plus-circle"
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
