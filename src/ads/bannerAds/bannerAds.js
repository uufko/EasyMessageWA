import React from 'react';
import {StyleSheet, View} from 'react-native';
import {BannerAd, BannerAdSize, TestIds} from 'react-native-google-mobile-ads';

const adUnitId = __DEV__
  ? TestIds.BANNER
  : 'ca-app-pub-9042490279958793/6722282790';

export const BannerAds = () => (
  <View style={styles.container}>
    <BannerAd size={BannerAdSize.LARGE_BANNER} unitId={adUnitId} />
  </View>
);

const styles = StyleSheet.create({
  container: {alignItems: 'center', minHeight: 100, marginTop: 8},
});
