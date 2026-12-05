// src/components/Shared/Header.tsx

import React from 'react';
import {View,Text,TouchableOpacity,useAppearance} from '@theme/Appearance';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {StyleSheet} from 'react-native';


interface HeaderProps {
  title: string;
  subtitle?: string;
  onSettings?: () => void;
  onBack?: () => void;
  showSettings?: boolean;
  showBack?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  onSettings,
  onBack,
  showSettings = false,
  showBack = false,
}) => {
  const {colors:c}=useAppearance();
  const insets=useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: c.background, paddingTop:Math.max(12,insets.top), borderBottomWidth:1,borderBottomColor:c.border }]}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          {showBack && onBack && (
            <TouchableOpacity onPress={onBack} style={styles.iconButton}>
              <Text style={[styles.backIcon,{color:c.gold}]}>←</Text>
            </TouchableOpacity>
          )}
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: c.text }]}>{title}</Text>
            {subtitle && (
              <Text style={[styles.subtitle, { color: c.muted }]}>
                {subtitle}
              </Text>
            )}
          </View>
        </View>

        {showSettings && onSettings && (
          <TouchableOpacity onPress={onSettings} style={styles.iconButton}>
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 16,
    elevation: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0,
    shadowRadius: 4,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '400',
  },
  iconButton: {
    padding: 8,
    marginLeft: 8,
  },
  backIcon: {
    fontSize: 20,
    color: 'white',
  },
  settingsIcon: {
    fontSize: 20,
  },
});

export default Header;
