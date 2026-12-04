// src/screens/LiturgyScreen.tsx
import React from 'react';
import {View,Text,ScrollView} from '@theme/Appearance';
import {StyleSheet} from 'react-native';
import { lightTheme } from '@theme/theme';
import Header from '@components/Shared/Header';

export const LiturgyScreen: React.FC<any> = () => {
  const currentHour = new Date().getHours();
  const getHourName = () => {
    if (currentHour >= 6 && currentHour < 9) return 'First Hour (6 AM)';
    if (currentHour >= 9 && currentHour < 12) return 'Third Hour (9 AM)';
    if (currentHour >= 12 && currentHour < 15) return 'Sixth Hour (Noon)';
    if (currentHour >= 15 && currentHour < 18) return 'Ninth Hour (3 PM)';
    return 'Vespers (Evening)';
  };

  return (
    <View style={[styles.container, { backgroundColor: lightTheme.colors.background }]}>
      <Header title="Canonical Hours" subtitle="Sample prayers · not a complete office" showBack={false} />
      <ScrollView style={styles.content}>
        <Text style={styles.currentHour}>{getHourName()}</Text>
        <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
          <Text style={styles.title}>Opening Prayer</Text>
          <Text style={styles.prayer}>
            O come, let us worship the Lord, our King and God...
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
          <Text style={styles.title}>Selected Psalm</Text>
          <Text style={styles.psalm}>Blessed are those whose way is blameless, who walk in the law of the Lord...</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  currentHour: { fontSize: 18, fontWeight: '700', marginBottom: 16, color: '#333' },
  card: { borderRadius: 8, padding: 16, marginBottom: 12 },
  title: { fontSize: 16, fontWeight: '700', color: lightTheme.colors.primary, marginBottom: 12 },
  prayer: { fontSize: 14, lineHeight: 20, color: '#555', fontStyle: 'italic' },
  psalm: { fontSize: 14, lineHeight: 20, color: '#555' },
});

export default LiturgyScreen;
