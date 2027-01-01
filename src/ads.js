import React, {useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import mobileAds, {
  AdsConsent,
  BannerAd,
  BannerAdSize,
  TestIds,
} from 'react-native-google-mobile-ads';

const UNIT = __DEV__
  ? TestIds.BANNER
  : 'ca-app-pub-9042490279958793/6722282790';

// Onay formu yalnızca gereken ülkelerde gösterilir. Onay bilgisi alınamazsa
// kişiselleştirilmemiş reklam istenir.
let prepared;
export const prepareAds = () => {
  prepared ??= (async () => {
    let info = null;
    try {
      info = await AdsConsent.gatherConsent();
    } catch {
      info = await AdsConsent.getConsentInfo().catch(() => null);
    }
    const allowed = info?.canRequestAds === true;
    const denied = info?.status === 'REQUIRED' && !allowed;
    if (!denied) {
      await mobileAds().initialize();
    }
    return {
      show: !denied,
      limited: !allowed,
      choices: info?.privacyOptionsRequirementStatus === 'REQUIRED',
    };
  })().catch(() => ({show: false, limited: true, choices: false}));
  return prepared;
};

export const useAds = () => {
  const [ads, setAds] = useState({show: false, limited: true, choices: false});
  useEffect(() => {
    let active = true;
    prepareAds().then(result => active && setAds(result));
    return () => {
      active = false;
    };
  }, []);
  return ads;
};

export const showAdChoices = () => AdsConsent.showPrivacyOptionsForm();

export const BANNER_SPACE = 100;

// Yüklenemezse yer kaplamaz; düğmelerden uzakta, içeriğin sonunda durur.
export const Banner = () => {
  const {show, limited} = useAds();
  const [failed, setFailed] = useState(false);
  if (!show || failed) {
    return null;
  }
  return (
    <View style={styles.container}>
      <BannerAd
        size={BannerAdSize.LARGE_BANNER}
        unitId={UNIT}
        requestOptions={{requestNonPersonalizedAdsOnly: limited}}
        onAdFailedToLoad={() => setFailed(true)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {alignItems: 'center', minHeight: BANNER_SPACE},
});
