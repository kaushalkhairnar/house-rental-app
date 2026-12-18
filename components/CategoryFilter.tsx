import React from 'react';
import {
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  StyleProp,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import { CATEGORIES, Category } from '../constants/DummyData';

interface CategoryFilterProps {
  selectedCategory: string; // 'all' | 'apartment' | 'house' | 'villa' | 'studio'
  onSelectCategory: (id: string) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  onSelectCategory,
  containerStyle,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.container, containerStyle]}
    >
      {CATEGORIES.map((category: Category) => {
        const isSelected = selectedCategory.toLowerCase() === category.name.toLowerCase() ||
          (selectedCategory.toLowerCase() === 'all' && category.id === 'all');

        return (
          <TouchableOpacity
            key={category.id}
            activeOpacity={0.75}
            onPress={() => onSelectCategory(category.name)}
            style={[
              styles.categoryPill,
              isSelected ? styles.categoryPillActive : styles.categoryPillInactive,
            ]}
          >
            <View
              style={[
                styles.iconWrapper,
                isSelected ? styles.iconWrapperActive : styles.iconWrapperInactive,
              ]}
            >
              <Ionicons
                name={category.iconName as any}
                size={16}
                color={isSelected ? Colors.white : Colors.secondaryText}
              />
            </View>
            <Text
              style={[
                styles.categoryText,
                isSelected ? styles.categoryTextActive : styles.categoryTextInactive,
              ]}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 6,
    gap: 10,
    flexDirection: 'row',
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1,
  },
  categoryPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  categoryPillInactive: {
    backgroundColor: Colors.white,
    borderColor: '#ECEFF6',
  },
  iconWrapper: {
    marginRight: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperActive: {},
  iconWrapperInactive: {},
  categoryText: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
  },
  categoryTextActive: {
    color: Colors.white,
  },
  categoryTextInactive: {
    color: Colors.secondaryText,
  },
});

export default CategoryFilter;

