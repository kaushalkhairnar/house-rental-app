import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';

export type AuthRole = 'renter' | 'owner';

interface AuthRoleTabsProps {
  role: AuthRole;
  onChangeRole: (role: AuthRole) => void;
}

const ROLE_TABS: Array<{
  key: AuthRole;
  label: string;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
}> = [
  {
    key: 'renter',
    label: 'User',
    activeIcon: 'person',
    inactiveIcon: 'person-outline',
  },
  {
    key: 'owner',
    label: 'Owner',
    activeIcon: 'business',
    inactiveIcon: 'business-outline',
  },
];

/**
 * Two-tab role selector placed at the top of the Login and Sign Up forms
 * so users can switch between User (Renter) and Owner accounts.
 */
export const AuthRoleTabs: React.FC<AuthRoleTabsProps> = ({ role, onChangeRole }) => {
  return (
    <View style={styles.container} accessibilityRole="tablist">
      {ROLE_TABS.map((tab) => {
        const isActive = role === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, isActive && styles.tabActive]}
            onPress={() => onChangeRole(tab.key)}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Ionicons
              name={isActive ? tab.activeIcon : tab.inactiveIcon}
              size={18}
              color={isActive ? Colors.primary : Colors.secondaryText}
            />
            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.borderLight,
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
    gap: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 11,
  },
  tabActive: {
    backgroundColor: Colors.white,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  tabLabel: {
    fontSize: 14,
    fontFamily: Typography.medium,
    color: Colors.secondaryText,
  },
  tabLabelActive: {
    fontFamily: Typography.semiBold,
    color: Colors.primary,
  },
});

export default AuthRoleTabs;
