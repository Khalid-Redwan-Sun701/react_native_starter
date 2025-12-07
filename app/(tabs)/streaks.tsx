import {
  client,
  COMPLETIONS_COLLECTION_ID,
  DATABASE_ID,
  databases,
  HABITS_COLLECTION_ID,
} from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import {
  Habit,
  HabitCompletion,
  RealtimeResponse,
} from "@/types/database.type";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Query } from "react-native-appwrite";
import { Card, Text } from "react-native-paper";

export default function StreaksScreen() {
  const [habits, setHabits] = useState<Habit[]>();
  const [completionHabits, setCompletionHabits] = useState<HabitCompletion[]>(
    []
  );
  const { user } = useAuth();
  useEffect(() => {
    if (user) {
      const habitsChannel = `databases.${DATABASE_ID}.collections.${HABITS_COLLECTION_ID}.documents`;

      // after updating in DB, the habit list does not auto update
      // SO We will do this
      const habitsSubscription = client.subscribe(
        habitsChannel,
        (response: RealtimeResponse) => {
          if (
            response.events.includes(
              "databases.*.collections.*.documents.*.create"
            )
          ) {
            fetchHabits();
          } else if (
            response.events.includes(
              "databases.*.collections.*.documents.*.update"
            )
          ) {
            fetchHabits();
          } else if (
            response.events.includes(
              "databases.*.collections.*.documents.*.delete"
            )
          ) {
            fetchHabits();
          }
        }
      );

      const completionsChannel = `databases.${DATABASE_ID}.collections.${COMPLETIONS_COLLECTION_ID}.documents`;

      // after updating in DB, the habit list does not auto update
      // SO We will do this
      const completionsSubscription = client.subscribe(
        completionsChannel,
        (response: RealtimeResponse) => {
          if (
            response.events.includes(
              "databases.*.collections.*.documents.*.create"
            )
          ) {
            fetchCompletions();
          }
        }
      );

      fetchHabits();
      fetchCompletions();

      // clean up function
      return () => {
        habitsSubscription();
        completionsSubscription();
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchHabits = async () => {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        HABITS_COLLECTION_ID,
        [Query.equal("user_id", user?.$id ?? "")]
      );
      console.log(response.documents);

      setHabits(response.documents as unknown as Habit[]);
    } catch (error) {
      console.error(error);
    }
  };

  // fetch those habits only , that was completed by the user today
  const fetchCompletions = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COMPLETIONS_COLLECTION_ID,
        [
          Query.equal("user_id", user?.$id ?? ""),
          Query.greaterThanEqual("completed_at", today.toISOString()),
        ]
      );
      console.log(response.documents);

      const completions = response.documents as unknown as HabitCompletion[];
      setCompletionHabits(completions);
    } catch (error) {
      console.error(error);
    }
  };

  interface StreakData {
    streak: number;
    bestStreak: number;
    total: number;
  }

  const getStreakData = (habitId: string): StreakData => {
    const habitCompletions = completionHabits
      ?.filter((completion) => completion.habit_id === habitId)
      .sort(
        (a, b) =>
          new Date(b.completed_at).getTime() -
          new Date(a.completed_at).getTime()
      );

    if (habitCompletions?.length === 0) {
      return {
        streak: 0,
        bestStreak: 0,
        total: 0,
      };
    }

    // build streak data
    let streak = 0;
    let bestStreak = 0;
    let total = habitCompletions ? habitCompletions.length : 0;

    let lastDate: Date | null = null;
    let currentStreak = 0;

    habitCompletions?.forEach((completion) => {
      const date = new Date(completion.completed_at);
      if (lastDate) {
        const diff = (date.getTime() - lastDate.getTime()) / (1000 * 3600 * 24); // difference in days
        if (diff <= 1.5) {
          currentStreak += 1;
        } else {
          if (currentStreak > bestStreak) bestStreak = currentStreak;
          currentStreak = 1;
        }
      } else {
        currentStreak = 1;
      }
      lastDate = date;
    });

    streak = currentStreak;
    if (currentStreak > bestStreak) bestStreak = currentStreak;

    return { streak, bestStreak, total };
  };

  const habitStreaks = habits?.map((habit) => {
    const { streak, bestStreak, total } = getStreakData(habit.$id);
    return {
      habit,
      streak,
      bestStreak,
      total,
    };
  });

  const rankedHabits = habitStreaks?.sort(
    (a, b) => b.bestStreak - a.bestStreak
  );
  const badgeStyles = [styles.badge1, styles.badge2, styles.badge3];
  console.log(rankedHabits);

  return (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>
      <View style={styles.rankingContainer}>
        <Text variant="headlineSmall" style={styles.rankingTitle}>
          Habit Streaks
        </Text>

        {rankedHabits && rankedHabits.length > 0 && (
          <Card style={styles.topStreaksCard}>
            <Card.Content>
              <Text style={styles.topStreaksTitle}>🎯 Top Streaks</Text>
              {rankedHabits.slice(0, 3).map((item, key) => (
                <View key={key} style={styles.rankingRow}>
                  <View style={[styles.rankingBadge, badgeStyles[key]]}>
                    <Text style={styles.rankingBadgeText}>{key + 1}</Text>
                  </View>
                  <Text style={styles.rankingHabit}>{item.habit.title}</Text>
                  <Text style={styles.rankingStreak}>{item.bestStreak}</Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        {habits?.length === 0 ? (
          <View>
            <Text> No Habits yet. Add your first Habit!</Text>
          </View>
        ) : (
          rankedHabits?.map(({ habit, streak, bestStreak, total }, key) => (
            <Card
              key={key}
              style={[styles.card, key === 0 && styles.firstCard]}
              elevation={2}
            >
              <Card.Content>
                <Text variant="titleMedium" style={styles.habitTitle}>
                  {habit.title}
                </Text>
                <Text style={styles.habitDescription}>{habit.description}</Text>
                <View style={styles.statRow}>
                  <View style={styles.statBadge}>
                    <Text>🔥 {streak}</Text>
                    <Text style={styles.statBadgeText}>Current</Text>
                  </View>
                  <View style={styles.statLabel}>
                    <Text>🏆 {bestStreak}</Text>
                    <Text>Best</Text>
                  </View>
                  <View style={styles.statBadgeGreen}>
                    <Text>✅ {total}</Text>
                    <Text style={styles.statBadgeText}>Total</Text>
                  </View>
                </View>
              </Card.Content>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 8,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontWeight: "bold",
    fontSize: 24,
    marginBottom: 16,
    marginLeft: 4,
  },
  topStreaksTitle: {
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 12,
    color: "#7c4dff",
  },
  topStreaksCard: {
    marginBottom: 24,
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },

  card: {
    marginBottom: 18,
    marginHorizontal: 16,
    marginVertical: 8,
    backgroundColor: "#fff",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  firstCard: {
    borderColor: "#7c4dff",
    borderWidth: 2,
  },
  habitTitle: {
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 4,
  },
  habitDescription: {
    color: "#6c6c80",
    marginBottom: 8,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    marginTop: 8,
  },
  statBadge: {
    backgroundColor: "#fff3e0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "center",
    minWidth: 60,
  },
  statBadgeGold: {
    backgroundColor: "#fffde7",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "center",
    minWidth: 60,
  },

  statBadgeGreen: {
    backgroundColor: "#e8f5e9",
    padding: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  statBadgeText: {
    fontWeight: "bold",
    fontSize: 12,
    color: "#22223b",
  },
  statLabel: {
    fontSize: 11,
    color: "#888",
    marginTop: 4,
    fontWeight: "500",
  },
  rankingContainer: {
    marginBottom: 24,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  rankingTitle: {
    fontWeight: "bold",
    fontSize: 24,
    marginBottom: 16,
    color: "#7c4dff",
    letterSpacing: 1,
  },
  rankingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingBottom: 8,
  },
  rankingBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    backgroundColor: "#e0e0e0",
  },
  rankingBadgeText: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#fff",
  },
  badge1: {
    backgroundColor: "#FFD700",
  },
  badge2: {
    backgroundColor: "#C0C0C0",
  },
  badge3: {
    backgroundColor: "#CD7F32",
  },
  rankingHabit: {
    flex: 1,
    fontWeight: "600",
    fontSize: 16,
    color: "#333",
  },
  rankingStreak: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#ff9800",
  },
});
