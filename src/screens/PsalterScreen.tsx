// src/screens/PsalterScreen.tsx
import React from 'react';
import {View,Text,ScrollView} from '@theme/Appearance';
import {StyleSheet} from 'react-native';
import { lightTheme } from '@theme/theme';
import Header from '@components/Shared/Header';

export const PsalterScreen: React.FC<any> = () => (
  <View style={[styles.container, { backgroundColor: lightTheme.colors.background }]}>
    <Header title="Psalter" subtitle="Selected reading (LXX numbering)" showBack={false} />
    <ScrollView style={styles.content}>
      <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
        <Text style={styles.title}>Psalm 1 (Beatitudes)</Text>
        <Text style={styles.psalm}>Blessed is the man who has not walked in the counsel of the ungodly...</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.infoText}>Sample only — complete Psalter not yet included</Text>
        <Text style={styles.infoText}>Full text and translation rights require review.</Text>
      </View>
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  card: { borderRadius: 8, padding: 16, marginBottom: 16 },
  title: { fontSize: 16, fontWeight: '700', color: lightTheme.colors.primary, marginBottom: 12 },
  psalm: { fontSize: 14, lineHeight: 20, color: '#555' },
  info: { marginTop: 16 },
  infoText: { fontSize: 13, color: '#666', marginBottom: 8 },
});

export default PsalterScreen;
