import { StyleSheet, View } from 'react-native';
import React from 'react';
import AppManager from './components/AppManager';

const App = () => {
  return (
    <View style={styles.container}>
      <AppManager/>
    </View>
  );
};

export default App;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
});
