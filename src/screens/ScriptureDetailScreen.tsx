// src/screens/ScriptureDetailScreen.tsx
import React from 'react';
import {View,Text,ScrollView} from '@theme/Appearance';
import {StyleSheet} from 'react-native';
import { lightTheme } from '@theme/theme';
import ScriptureService from '@services/ScriptureService';
import Header from '@components/Shared/Header';

export const ScriptureDetailScreen: React.FC<any> = ({ navigation, route }) => {
  const scripture = (route.params?.scriptureId ? ScriptureService.getAllScriptures().find(s=>s.id===route.params.scriptureId) : ScriptureService.getScriptureForToday());

  return (
    <View style={[styles.container, { backgroundColor: lightTheme.colors.background }]}>
      <Header title="Scripture" onBack={() => navigation.goBack()} showBack={true} />
      <ScrollView style={styles.content}>
        {scripture && (
          <>
            <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
              <Text style={styles.passage}>{scripture.passage}</Text>
              <Text style={styles.text}>{scripture.text}</Text>
            </View>

            <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
              <Text style={styles.sectionTitle}>Theosis Theme</Text>
              <Text style={styles.theosis}>{scripture.theosisTheme}</Text>
            </View>

            <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
              <Text style={styles.sectionTitle}>Patristic Commentary</Text>
              <Text style={styles.commentary}>{scripture.commentary}</Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  card: { borderRadius: 8, padding: 16, marginBottom: 12 },
  passage: { fontSize: 15, fontWeight: '700', color: lightTheme.colors.primary, marginBottom: 12 },
  text: { fontSize: 14, lineHeight: 20, color: '#555', marginBottom: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: lightTheme.colors.primary, marginBottom: 8 },
  theosis: { fontSize: 14, lineHeight: 20, color: '#8B0000', fontStyle: 'italic' },
  commentary: { fontSize: 14, lineHeight: 20, color: '#555' },
});

export default ScriptureDetailScreen;
