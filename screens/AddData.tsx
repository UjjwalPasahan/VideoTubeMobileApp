import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View, Platform, ScrollView, KeyboardAvoidingView } from 'react-native';
import React, { useState } from 'react';
import { Calendar } from 'react-native-calendars';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

const AddData = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [completionDate, setCompletionDate] = useState('');

  const handleSubmit = async () => {
    if (!title || !completionDate || !description) {
      Alert.alert('Error', 'All fields are required');
      return;
    }

    try {
      const color = calculateColor(completionDate);
      const newTask = {
        id: Date.now().toString(),
        Title: title,
        Description: description,
        Day: completionDate,
        Color: color,
      };
      await AsyncStorage.setItem(newTask.id, JSON.stringify(newTask));

      setTitle('');
      setDescription('');
      setCompletionDate('');
      Alert.alert('Success!', 'Task added successfully');
    } catch (error) {
      console.error(error);
      Alert.alert('Error!', 'Unable to add task');
    }
  };

  return (
    <View style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
        >
          <Text style={styles.header}>
            Add Task
          </Text>

          {/* Title Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>
              Title
            </Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={(text) => setTitle(text)}
              placeholder="Enter task title"
              placeholderTextColor="#888"
            />
          </View>

          {/* Description Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>
              Description
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={(text) => setDescription(text)}
              placeholder="Enter task description"
              placeholderTextColor="#888"
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Calendar picker for deadline */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>
              Select Completion Date
            </Text>
            <Calendar
              onDayPress={(day) => setCompletionDate(day.dateString)}
              markedDates={completionDate ? {
                [completionDate]: {selected: true, selectedColor: '#007AFF'},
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
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
          >
            <Text style={styles.submitText}>
              Submit
            </Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default AddData;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 30,
  },
  inputContainer: {
    marginBottom: 20,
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
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#2d2d2d',
    color: '#ffffff',
    minHeight: 50,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  calendar: {
    borderRadius: 12,
    backgroundColor: '#2d2d2d',
    marginTop: 10,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    marginTop: 20,
  },
  submitText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
