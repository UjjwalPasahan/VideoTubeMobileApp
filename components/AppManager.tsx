import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React,{useState} from 'react';
import { screens } from '../utils/Constant';
import Hompage from '../screens/Hompage';
import AddData from '../screens/AddData';

const AppManager = () => {
  const [screen, setScreen] = useState(screens.HomePage);
  const handleChangeScreen = () => {
    if(screen === 'HomePage'){
      setScreen(screens.AddData);
    }else{
      setScreen(screens.HomePage);
    }
  };
  return (
    <View style={styles.container}>
      {screen === 'HomePage' ? <Hompage/> : <AddData />}
      <TouchableOpacity style={styles.button} onPress={handleChangeScreen}>
        <Text style={styles.buttonText}>{screen === 'HomePage' ? 'Add More Task' : 'All tasks'}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AppManager;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  button: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 12,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

