// src/screens/SettingsScreen.tsx
import React from 'react';
import {View,Text,ScrollView,TouchableOpacity} from '@theme/Appearance';
import {StyleSheet,Switch} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { lightTheme } from '@theme/theme';
import { setDarkMode } from '@store/slices/settingsSlice';
import { RootState } from '@store/index';
import Header from '@components/Shared/Header';

export const SettingsScreen: React.FC<any> = ({navigation}) => {
  const dispatch = useDispatch();
  const darkMode = useSelector((state: RootState) => state.settings.display.darkMode);

  return (
    <View style={[styles.container, { backgroundColor: lightTheme.colors.background }]}>
      <Header title="Settings" showBack={true} onBack={()=>navigation.goBack()} />
      <ScrollView style={styles.content}>
        <View style={[styles.section, { backgroundColor: lightTheme.colors.surface }]}>
          <Text style={styles.sectionTitle}>Display</Text>
          <View style={styles.setting}>
            <Text style={styles.label}>Dark Mode (legacy screens pending)</Text>
            <Switch
              disabled={true} value={darkMode}
              onValueChange={(value) => { dispatch(setDarkMode(value)); }}
            />
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: lightTheme.colors.surface }]}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.setting}>
            <Text style={styles.label}>Daily Reminder (not connected)</Text>
            <Switch value={true} disabled={true} />
          </View>
          <View style={styles.setting}>
            <Text style={styles.label}>Feast Announcements (not connected)</Text>
            <Switch value={true} disabled={true} />
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: lightTheme.colors.surface }]}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.aboutText}>Patristic Mystic v2.1.0</Text>
          <Text style={styles.aboutText}>A patristic evangelical ministry of Torn Veil Ministries</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  section: { borderRadius: 8, padding: 16, marginBottom: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: lightTheme.colors.primary, marginBottom: 12 },
  setting: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  label: { fontSize: 14, color: '#333' },
  aboutText: { fontSize: 13, color: '#666', marginBottom: 8 },
});

export default SettingsScreen;
