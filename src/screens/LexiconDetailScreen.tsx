// src/screens/LexiconDetailScreen.tsx
import React, { useEffect, useState } from 'react';
import {View,Text,ScrollView} from '@theme/Appearance';
import {StyleSheet} from 'react-native';
import { lightTheme } from '@theme/theme';
import LexiconService from '@services/LexiconService';
import Header from '@components/Shared/Header';

export const LexiconDetailScreen: React.FC<any> = ({ route, navigation }) => {
  const { termId } = route.params;
  const [term, setTerm] = useState<any>(null);

  useEffect(() => {
    const t = LexiconService.getTermById(termId);
    setTerm(t);
  }, [termId]);

  if (!term) return <View style={[styles.container, { backgroundColor: lightTheme.colors.background }]} />;

  return (
    <View style={[styles.container, { backgroundColor: lightTheme.colors.background }]}>
      <Header title="Greek Term" onBack={() => navigation.goBack()} showBack={true} />
      <ScrollView style={styles.content}>
        <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
          <Text style={styles.greek}>{term.greek}</Text>
          <Text style={styles.trans}>{term.transliteration}</Text>
          <Text style={styles.meaning}>{term.englishMeaning}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
          <Text style={styles.title}>Theological Definition</Text>
          <Text style={styles.text}>{term.theologicalDefinition}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
          <Text style={styles.title}>Koine Usage</Text>
          <Text style={styles.text}>{term.koineUsage}</Text>
        </View>

        {term.relatedTerms && term.relatedTerms.length > 0 && (
          <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
            <Text style={styles.title}>Related Terms</Text>
            <Text style={styles.text}>{term.relatedTerms.join(', ')}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  card: { borderRadius: 8, padding: 16, marginBottom: 12 },
  greek: { fontSize: 24, fontWeight: '700', color: lightTheme.colors.accent, marginBottom: 4 },
  trans: { fontSize: 14, color: '#666', marginBottom: 8 },
  meaning: { fontSize: 14, fontWeight: '600', color: '#333' },
  title: { fontSize: 14, fontWeight: '700', color: lightTheme.colors.primary, marginBottom: 8 },
  text: { fontSize: 14, lineHeight: 20, color: '#555' },
});

export default LexiconDetailScreen;
