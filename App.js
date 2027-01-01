import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, ToastAndroid, View} from 'react-native';
import {Provider, useSelector} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {connectStorage, createStore} from './src/redux/store';
import {t} from './src/strings';
import MainPage from './src/screens/MainPage';

const onSaveError = () =>
  ToastAndroid.show(t.saveFailed, ToastAndroid.LONG);

const Content = ({failed}) => {
  const hydrated = useSelector(state => state.number.hydrated);
  if (hydrated) {
    return <MainPage />;
  }
  return (
    <View style={styles.center}>
      {failed && (
        <Text style={styles.error}>
          {t.loadFailed}
        </Text>
      )}
    </View>
  );
};

const App = () => {
  const [store] = useState(createStore);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const connection = connectStorage(store, onSaveError);
    connection.catch(() => setFailed(true));
    return () => {
      connection.then(disconnect => disconnect()).catch(() => {});
    };
  }, [store]);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <Content failed={failed} />
      </SafeAreaProvider>
    </Provider>
  );
};

const styles = StyleSheet.create({
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  error: {fontSize: 16, textAlign: 'center', margin: 24, color: '#b3261e'},
});

export default App;
