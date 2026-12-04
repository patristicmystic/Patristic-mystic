// src/screens/SaintDetailScreen.tsx
import React, { useEffect, useState } from 'react';
import {View,Text,ScrollView} from '@theme/Appearance';
import {StyleSheet} from 'react-native';
import { lightTheme } from '@theme/theme';
import SaintService from '@services/SaintService';
import Header from '@components/Shared/Header';

export const SaintDetailScreen: React.FC<any> = ({ route, navigation }) => {
  const { saintId } = route.params;
  const [saint, setSaint] = useState<any>(null);

  useEffect(() => {
    const s = SaintService.getSaintById(saintId);
    setSaint(s);
  }, [saintId]);

  if (!saint) return <View style={[styles.container, { backgroundColor: lightTheme.colors.background }]} />;

  return (
    <View style={[styles.container, { backgroundColor: lightTheme.colors.background }]}>
      <Header title={saint.name} onBack={() => navigation.goBack()} showBack={true} />
      <ScrollView style={styles.content}>
        <View style={[styles.card, { backgroundColor: saint.color + '20', borderLeftColor: saint.color, borderLeftWidth: 4 }]}>
          <Text style={styles.eraLabel}>{saint.era.replace('-', ' ').toUpperCase()}</Text>
          <Text style={styles.feastType}>{saint.feastType}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
          <Text style={styles.sectionTitle}>Biography</Text>
          <Text style={styles.bioText}>{saint.biography}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
          <Text style={styles.sectionTitle}>On Theosis</Text>
          <Text style={styles.theosisText}>{saint.theosisConnection}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
          <Text style={styles.sectionTitle}>Feast Days</Text>
          <Text style={styles.dateText}>Gregorian: {saint.gregorianDate}</Text>
          <Text style={styles.dateText}>Julian: {saint.julianDate}</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  card: { borderRadius: 8, padding: 16, marginBottom: 12 },
  eraLabel: { fontSize: 12, fontWeight: '700', color: '#666', marginBottom: 4 },
  feastType: { fontSize: 13, color: '#999' },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: lightTheme.colors.primary, marginBottom: 8 },
  bioText: { fontSize: 14, lineHeight: 20, color: '#555' },
  theosisText: { fontSize: 14, lineHeight: 20, color: '#8B0000', fontStyle: 'italic' },
  dateText: { fontSize: 13, color: '#666', marginBottom: 4 },
});

export default SaintDetailScreen;
