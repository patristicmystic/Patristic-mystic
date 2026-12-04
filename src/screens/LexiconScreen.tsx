// src/screens/LexiconScreen.tsx

import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity } from 'react-native';
import { lightTheme } from '@theme/theme';
import LexiconService from '@services/LexiconService';
import Header from '@components/Shared/Header';

interface LexiconScreenProps {
  navigation: any;
}

export const LexiconScreen: React.FC<LexiconScreenProps> = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState(LexiconService.getAllTerms().slice(0, 10));

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length > 0) {
      const searchResults = LexiconService.searchTerms(query, 20);
      setResults(searchResults);
    } else {
      setResults(LexiconService.getAllTerms().slice(0, 10));
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: lightTheme.colors.background }]}>
      <Header title="Greek Lexicon" subtitle="140+ Theological Terms" showBack={false} />

      <View style={styles.content}>
        {/* Search Bar */}
        <View style={[styles.searchBox, { backgroundColor: lightTheme.colors.surface }]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search Greek terms..."
            value={searchQuery}
            onChangeText={handleSearch}
            placeholderTextColor="#999"
          />
        </View>

        {/* Results */}
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.termCard, { backgroundColor: lightTheme.colors.surface }]}
              onPress={() => navigation.navigate('LexiconDetail', { termId: item.id })}
            >
              <Text style={styles.greekText}>{item.greek}</Text>
              <Text style={styles.transliteration}>{item.transliteration}</Text>
              <Text style={styles.meaning}>{item.englishMeaning}</Text>
              <Text style={styles.category} numberOfLines={1}>
                {item.category}
              </Text>
            </TouchableOpacity>
          )}
          scrollEnabled={true}
          contentContainerStyle={styles.listContent}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    elevation: 2,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 14 },
  termCard: {
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    elevation: 1,
  },
  greekText: { fontSize: 16, fontWeight: '700', color: lightTheme.colors.accent, marginBottom: 4 },
  transliteration: { fontSize: 13, color: '#666', marginBottom: 4 },
  meaning: { fontSize: 13, color: '#333', marginBottom: 4 },
  category: { fontSize: 11, color: '#999' },
  listContent: { paddingBottom: 20 },
});

export default LexiconScreen;
