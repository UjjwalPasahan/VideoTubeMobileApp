import { StyleSheet, Text, View, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import React, { useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Card from '../components/Card';
import notifee, { AndroidStyle } from '@notifee/react-native';

interface Task {
  id: string;
  Title: string;
  Description: string;
  Day: string;
  Color: string;
}

const Homepage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTasks = useCallback(async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const tasksData = await AsyncStorage.multiGet(keys);
      const parsedTasks = tasksData
        .map(([_, value]) => value ? JSON.parse(value) : null)
        .filter((task): task is Task => task !== null)
        .sort((a, b) => new Date(a.Day).getTime() - new Date(b.Day).getTime());
      setTasks(parsedTasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTasks();
    setRefreshing(false);
  }, [fetchTasks]);

  const clearAllTasks = useCallback(async () => {
    Alert.alert(
      'Clear All Tasks',
      'Are you sure you want to delete all tasks? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              const keys = await AsyncStorage.getAllKeys();
              await AsyncStorage.multiRemove(keys);
              setTasks([]);
              Alert.alert('Success', 'All tasks have been cleared');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear tasks');
            }
          },
        },
      ]
    );
  }, []);


  async function onDisplayNotification(item: Task) {
    // Request permissions (required for iOS)
    await notifee.requestPermission();

    // Create a channel (required for Android)
    const channelId = await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
    });

    // Display a notification
    await notifee.displayNotification({
      title: item.Title,
      body: item.Description,
      android: {
        channelId,
        // smallIcon: 'name-of-a-small-icon', // optional, defaults to 'ic_launcher'.
        // pressAction is needed if you want the notification to open the app when pressed
        pressAction: {
          id: 'default',
        },
        style: { type: AndroidStyle.BIGPICTURE, picture: 'https://imgs.search.brave.com/Z1KLEh-Bg_xuI6ogu_pwjv5Bi15fUZnz8xswlx1sgtk/rs:fit:500:0:0:0/g:ce/aHR0cHM6Ly9pbWcu/ZnJlZXBpay5jb20v/ZnJlZS1waG90by9w/b3NpdGl2aXR5LW1l/c3NhZ2UtY2FydG9v/bi1pbGx1c3RyYXRp/b25zLWNvbmNlcHRf/NTM4NzYtMTI1MDM1/LmpwZz9zZW10PWFp/c19pdGVtc19ib29z/dGVkJnc9NzQw' },
      },
    });
  }

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    // Only run when tasks change
    tasks.forEach(task => {
      if (task.Day === new Date().toISOString().split('T')[0]) {
        onDisplayNotification(task);
      }
    });
  }, [tasks]);

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>All Tasks</Text>
        {tasks.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={clearAllTasks}>
            <Text style={styles.clearButtonText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#007AFF']}
            tintColor="#007AFF"
          />
        }
      >
        {tasks.length === 0 ? (
          <Text style={styles.noTasks}>No tasks added yet</Text>
        ) : (
          tasks.map((task) => (
            <Card key={task.id} item={task} onUpdate={fetchTasks} />
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default Homepage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginVertical: 20,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  clearButton: {
    backgroundColor: '#FF3B30',
    padding: 10,
    borderRadius: 8,
  },
  clearButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  noTasks: {
    color: '#888',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
});
