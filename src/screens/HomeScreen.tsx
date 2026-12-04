// src/screens/HomeScreen.tsx

import React, { useEffect } from 'react';
import {View,Text,ScrollView,TouchableOpacity} from '@theme/Appearance';
import {StyleSheet} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useTheme } from '@react-navigation/native';

import { lightTheme } from '@theme/theme';
import { setTodayContent } from '@store/slices/dailySlice';
import { RootState } from '@store/index';
import SaintService from '@services/SaintService';
import ScriptureService from '@services/ScriptureService';
import Header from '@components/Shared/Header';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const todayContent = useSelector((state: RootState) => state.daily.todayContent);
  const calendarPreference = useSelector((state: RootState) => state.settings.calendarPreference);

  useEffect(() => {
    loadTodayContent();
  }, [calendarPreference]);

  const loadTodayContent = () => {
    const today = new Date();
    
    // Get primary saint for today
    const saint = SaintService.getPrimarySaintForDate(today, calendarPreference === 'julian' ? 'julian' : 'gregorian');
    const scripture = ScriptureService.getScriptureForToday();

    {
      dispatch(
        setTodayContent({
          date: today.getTime(),
          saintId: saint?.id,
          saintName: saint?.name,
          saintBio: saint?.biography,
          theosisTheme: saint?.theosisConnection,
          scriptureRef: scripture?.passage,
          scriptureText: scripture?.text,
          scriptureCommentary: scripture?.commentary,
          prayer: 'Lord Jesus Christ, Son of God, have mercy on me, a sinner.',
        })
      );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: lightTheme.colors.background }]}>
      <Header
        title="Patristic Mystic"
        subtitle="Sonship · Union with God · The Fathers"
        onSettings={() => navigation.navigate('Settings')}
        showSettings={true}
      />

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Today's Date */}
        <View style={styles.dateSection}>
          <Text style={styles.dateText}>
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>

        {!todayContent?.saintName && !todayContent?.scriptureRef && <Text style={styles.cardBody}>No assigned reading in the bundled sample for this date. Use Search to explore available material.</Text>}
        {/* Saint Card */}
        {todayContent?.saintName && (
          <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
            <Text style={styles.cardTitle}>Today's Saint</Text>
            <Text style={styles.saintName}>{todayContent.saintName}</Text>
            <Text style={styles.cardBody}>{todayContent.saintBio?.substring(0, 200)}...</Text>
            <Text style={styles.theosisTheme}>
              <Text style={{ fontWeight: '600' }}>Theosis: </Text>
              {todayContent.theosisTheme?.substring(0, 150)}...
            </Text>
            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => navigation.navigate('SaintDetail', { saintId: todayContent.saintId })}
            >
              <Text style={styles.moreButtonText}>Read Full Biography →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Scripture Card */}
        {todayContent?.scriptureRef && (
          <View style={[styles.card, { backgroundColor: lightTheme.colors.surface }]}>
            <Text style={styles.cardTitle}>Daily Scripture</Text>
            <Text style={styles.passageRef}>{todayContent.scriptureRef}</Text>
            <Text style={styles.cardBody}>{todayContent.scriptureText?.substring(0, 200)}...</Text>
            <Text style={styles.commentary}>
              <Text style={{ fontWeight: '600' }}>Patristic Commentary: </Text>
              {todayContent.scriptureCommentary?.substring(0, 150)}...
            </Text>
            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => navigation.navigate('ScriptureDetail')}
            >
              <Text style={styles.moreButtonText}>Read Full Scripture & Commentary →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Prayer Card */}
        <View style={[styles.card, { backgroundColor: lightTheme.colors.majorFeast }]}>
          <Text style={[styles.cardTitle, { color: 'white' }]}>Prayer of the Heart</Text>
          <Text style={[styles.prayer, { color: 'white' }]}>
            {todayContent?.prayer || 'Lord Jesus Christ, Son of God, have mercy on me, a sinner.'}
          </Text>
          <Text style={[styles.prayerNote, { color: 'rgba(255,255,255,0.8)' }]}>
            Recite this prayer throughout the day, uniting your heart with Christ's love.
          </Text>
        </View>

        {/* Quick Access Buttons */}
        <View style={styles.buttonGrid}>
          <TouchableOpacity
            style={[styles.quickButton, { backgroundColor: lightTheme.colors.secondary }]}
            onPress={() => navigation.navigate('Calendar')}
          >
            <Text style={styles.quickButtonText}>📅 Calendar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickButton, { backgroundColor: lightTheme.colors.accent }]}
            onPress={() => navigation.navigate('Lexicon')}
          >
            <Text style={styles.quickButtonText}>Ελληνικά Greek</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickButton, { backgroundColor: lightTheme.colors.theologian }]}
            onPress={() => navigation.navigate('Liturgy')}
          >
            <Text style={[styles.quickButtonText, { color: 'white' }]}>🙏 Hours</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickButton, { backgroundColor: lightTheme.colors.desertFather }]}
            onPress={() => navigation.navigate('Psalter')}
          >
            <Text style={[styles.quickButtonText, { color: 'white' }]}>📖 Psalter</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  dateSection: {
    marginBottom: 20,
  },
  dateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#8B0000',
    marginBottom: 8,
  },
  saintName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  passageRef: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 20,
    color: '#555',
    marginBottom: 12,
  },
  theosisTheme: {
    fontSize: 13,
    lineHeight: 18,
    color: '#8B0000',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  commentary: {
    fontSize: 13,
    lineHeight: 18,
    color: '#555',
    marginBottom: 12,
  },
  prayer: {
    fontSize: 16,
    lineHeight: 24,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  prayerNote: {
    fontSize: 12,
    lineHeight: 16,
  },
  moreButton: {
    paddingVertical: 8,
  },
  moreButtonText: {
    color: '#8B0000',
    fontWeight: '600',
    fontSize: 13,
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  quickButton: {
    width: '48%',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 13,
    textAlign: 'center',
  },
});

export default HomeScreen;
