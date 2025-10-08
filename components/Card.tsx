import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import React, { useState } from 'react';
import { Calendar } from 'react-native-calendars';

/**
 * Calculate color based on number of days left until deadline
 * - green if more than 5 days
 * - yellow if 5 or less
 * - red if 2 or less
 */
const calculateColor = (completionDate: string) => {
  if (!completionDate) {return '#888';}
  const today = new Date();
  const deadline = new Date(completionDate);
  const diff = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diff <= 2) {return 'red';}
  if (diff <= 5) {return 'yellow';}
  return 'green';
};

// Define the Task interface
interface Task {
  id: string;
  Title: string;
  Description: string;
  Day: string;
  Color: string;
}

// Define the props interface for Card
interface CardProps {
  item: Task;
  onUpdate: () => void;
}

const Card = ({ item, onUpdate }: CardProps) => {
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editedTask, setEditedTask] = useState<Task>(item);

  const handleEdit = async () => {
    try {
      if (!editedTask.id) {
        editedTask.id = Date.now().toString();
      }

      // Calculate new color based on the updated date
      const newColor = calculateColor(editedTask.Day);
      const updatedTask = { ...editedTask, Color: newColor };

      // Remove the old task first
      await AsyncStorage.removeItem(item.id);
      // Then save the updated task
      await AsyncStorage.setItem(updatedTask.id, JSON.stringify(updatedTask));
      setIsEditModalVisible(false);
      onUpdate();
      Alert.alert('Success', 'Task updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update task');
    }
  };

  const handleDelete = async () => {
    if (!item.id) {
      Alert.alert('Error', 'Invalid task ID');
      return;
    }
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(item.id);
              onUpdate();
              Alert.alert('Success', 'Task deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete task');
            }
          },
        },
      ]
    );
  };

  return (
    <>
      <View style={[styles.card, { borderLeftColor: item.Color, borderLeftWidth: 4 }]}>
        <Text style={styles.cardTitle}>{item.Title}</Text>
        <Text style={styles.cardDescription}>{item.Description}</Text>
        <Text style={styles.cardDate}>Due: {new Date(item.Day).toLocaleDateString()}</Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.editButton} onPress={() => setIsEditModalVisible(true)}>
            <Text style={styles.buttonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Text style={styles.buttonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        visible={isEditModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsEditModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Task</Text>

            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.input}
              value={editedTask.Title}
              onChangeText={(text) => setEditedTask({...editedTask, Title: text})}
              placeholder="Enter task title"
              placeholderTextColor="#888"
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={editedTask.Description}
              onChangeText={(text) => setEditedTask({...editedTask, Description: text})}
              placeholder="Enter task description"
              placeholderTextColor="#888"
              multiline
              numberOfLines={4}
            />

            <Text style={styles.label}>Due Date</Text>
            <Calendar
              onDayPress={(day) => {
                const selectedDate = new Date(day.dateString);
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                if (selectedDate >= today) {
                  setEditedTask({...editedTask, Day: day.dateString});
                } else {
                  Alert.alert('Invalid Date', 'Please select a future date');
                }
              }}
              markedDates={editedTask.Day ? {
                [editedTask.Day]: {selected: true, selectedColor: '#007AFF'},
              } : {}}
              minDate={new Date().toISOString().split('T')[0]}
              style={styles.calendar}
              theme={{
                selectedDayBackgroundColor: '#007AFF',
                todayTextColor: '#007AFF',
                dayTextColor: '#ffffff',
                textDisabledColor: '#666666',
                monthTextColor: '#ffffff',
                arrowColor: '#007AFF',
                backgroundColor: '#2d2d2d',
                calendarBackground: '#2d2d2d',
                textSectionTitleColor: '#ffffff',
                selectedDayTextColor: '#ffffff',
                todayBackgroundColor: '#007AFF',
                textDayFontWeight: '300',
                textMonthFontWeight: 'bold',
                textDayHeaderFontWeight: '300',
                textDayFontSize: 16,
                textMonthFontSize: 16,
                textDayHeaderFontSize: 13,
              }}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setIsEditModalVisible(false)}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleEdit}>
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default Card;

const styles = StyleSheet.create({
  card: {
    padding: 18,
    backgroundColor: '#2d2d2d',
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  cardDescription: {
    fontSize: 16,
    color: '#e0e0e0',
    marginBottom: 12,
  },
  cardDate: {
    color: '#888888',
    fontSize: 14,
    marginBottom: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  editButton: {
    backgroundColor: '#007AFF',
    padding: 8,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    padding: 8,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#2d2d2d',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e0e0e0',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#404040',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#1a1a1a',
    color: '#ffffff',
    marginBottom: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    padding: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#666',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  calendar: {
    borderRadius: 12,
    backgroundColor: '#2d2d2d',
    marginBottom: 16,
  },
});
