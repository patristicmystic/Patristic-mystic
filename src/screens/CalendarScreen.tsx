// src/screens/CalendarScreen.tsx

import React, { useState } from 'react';
import {View,Text,TouchableOpacity,ScrollView} from '@theme/Appearance';
import {StyleSheet,FlatList} from 'react-native';
import { useSelector } from 'react-redux';
import { lightTheme } from '@theme/theme';
import { RootState } from '@store/index';
import CalendarService from '@services/CalendarService';
import SaintService from '@services/SaintService';
import Header from '@components/Shared/Header';

interface CalendarScreenProps {
  navigation: any;
}

export const CalendarScreen: React.FC<CalendarScreenProps> = ({ navigation }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendar, setCalendar] = useState<'gregorian' | 'julian' | 'both'>('gregorian');
  const calendarPreference = useSelector((state: RootState) => state.settings.calendarPreference);

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();
  const monthName = CalendarService.getMonthName(month);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const gridDates = CalendarService.getCalendarGridDates(year, month, 'gregorian');
  const saintsInMonth = SaintService.getSaintsInMonth(month, 'gregorian');

  return (
    <View style={[styles.container, { backgroundColor: lightTheme.colors.background }]}>
      <Header
        title="Calendar"
        subtitle={`${monthName} ${year}`}
        showBack={false}
      />

      <ScrollView style={styles.content}>
        {/* Calendar Toggle */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              calendar === 'gregorian' && styles.toggleButtonActive,
            ]}
            onPress={() => setCalendar('gregorian')}
          >
            <Text
              style={[
                styles.toggleText,
                calendar === 'gregorian' && styles.toggleTextActive,
              ]}
            >
              Gregorian
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              calendar === 'julian' && styles.toggleButtonActive,
            ]}
            onPress={() => setCalendar('julian')}
          >
            <Text
              style={[
                styles.toggleText,
                calendar === 'julian' && styles.toggleTextActive,
              ]}
            >
              Julian
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              calendar === 'both' && styles.toggleButtonActive,
            ]}
            onPress={() => setCalendar('both')}
          >
            <Text
              style={[
                styles.toggleText,
                calendar === 'both' && styles.toggleTextActive,
              ]}
            >
              Both
            </Text>
          </TouchableOpacity>
        </View>

        {/* Month Navigation */}
        <View style={styles.monthNav}>
          <TouchableOpacity onPress={handlePrevMonth} style={styles.navButton}>
            <Text style={styles.navButtonText}>← Prev</Text>
          </TouchableOpacity>
          <Text style={styles.monthTitle}>{monthName} {year}</Text>
          <TouchableOpacity onPress={handleNextMonth} style={styles.navButton}>
            <Text style={styles.navButtonText}>Next →</Text>
          </TouchableOpacity>
        </View>

        {/* Day Headers */}
        <View style={styles.dayHeadersRow}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <View key={day} style={styles.dayHeaderCell}>
              <Text style={styles.dayHeaderText}>{day}</Text>
            </View>
          ))}
        </View>

        {/* Calendar Grid */}
        {gridDates.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekRow}>
            {week.map((date, dayIndex) => {
              const isCurrentMonth = date.getMonth() === month;
              const isToday = CalendarService.isSameDay(date, new Date());
              const saints = isCurrentMonth ? SaintService.getSaintsForDate(date, 'gregorian') : [];
              const primarySaint = saints.length > 0 ? saints[0] : null;

              return (
                <TouchableOpacity
                  key={dayIndex}
                  style={[
                    styles.dayCell,
                    isToday && styles.dayCellToday,
                    !isCurrentMonth && styles.dayCellOtherMonth,
                    primarySaint && { backgroundColor: primarySaint.color + '20' },
                  ]}
                  onPress={() => {
                    if (primarySaint) {
                      navigation.navigate('SaintDetail', { saintId: primarySaint.id });
                    }
                  }}
                >
                  <Text style={[styles.dayNumber, isToday && styles.dayNumberToday]}>
                    {date.getDate()}
                  </Text>
                  {primarySaint && (
                    <Text
                      style={[styles.saintNameInCell, { color: primarySaint.color }]}
                      numberOfLines={1}
                    >
                      {primarySaint.name.split(' ')[0]}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}

        {/* Saints in this month */}
        <View style={styles.saintsSection}>
          <Text style={styles.sectionTitle}>Saints This Month</Text>
          <FlatList
            data={saintsInMonth.slice(0, 10)}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.saintListItem}
                onPress={() => navigation.navigate('SaintDetail', { saintId: item.id })}
              >
                <View
                  style={[
                    styles.saintColorDot,
                    { backgroundColor: item.color },
                  ]}
                />
                <Text style={styles.saintListName}>{item.name}</Text>
              </TouchableOpacity>
            )}
            scrollEnabled={false}
          />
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
    padding: 16,
  },
  toggleContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: lightTheme.colors.surface,
    borderRightWidth: 1,
    borderRightColor: lightTheme.colors.border,
  },
  toggleButtonActive: {
    backgroundColor: lightTheme.colors.primary,
  },
  toggleText: {
    textAlign: 'center',
    fontWeight: '600',
    color: '#666',
  },
  toggleTextActive: {
    color: 'white',
  },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  navButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: lightTheme.colors.secondary,
    borderRadius: 6,
  },
  navButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  dayHeadersRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayHeaderCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  dayHeaderText: {
    fontWeight: '700',
    color: lightTheme.colors.primary,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    borderWidth: 1,
    borderColor: lightTheme.colors.border,
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCellToday: {
    backgroundColor: lightTheme.colors.majorFeast,
    borderColor: lightTheme.colors.majorFeast,
  },
  dayCellOtherMonth: {
    opacity: 0.5,
  },
  dayNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  dayNumberToday: {
    color: 'white',
  },
  saintNameInCell: {
    fontSize: 9,
    marginTop: 2,
  },
  saintsSection: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    color: '#333',
  },
  saintListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: lightTheme.colors.surface,
    marginBottom: 4,
    borderRadius: 6,
  },
  saintColorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  saintListName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
});

export default CalendarScreen;
