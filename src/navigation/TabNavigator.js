import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeScreen from '../screens/HomeScreen';
import AroundScreen from '../screens/AroundScreen';

const Tab = createBottomTabNavigator();

const TabIcon = ({ focused, iconName }) => {
  if (focused) {
    return (
      <View className="absolute bottom-2 self-center items-center justify-center w-[70px] h-[70px]">
        <View className="w-[70px] h-[70px] rounded-full bg-sky-100 justify-center items-center">
          <View className="w-14 h-14 rounded-full bg-sky-600 justify-center items-center shadow-md shadow-sky-600/40 elevation-5">
            <Feather name={iconName} size={24} color="#ffffff" />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="items-center justify-center h-[70px]">
      <Feather name={iconName} size={30} color="#94a3b8" />
    </View>
  );
};

export default function TabNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          borderTopWidth: 0,
          shadowColor: '#bae6fd',
          shadowOffset: { width: 0, height: -10 },
          shadowOpacity: 0.3,
          shadowRadius: 20,
          elevation: 10,
          height: 70 + insets.bottom,
          paddingBottom: insets.bottom 
        },
      }}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeScreen} 
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} iconName="home" />
          )
        }}
      />
      <Tab.Screen 
        name="AroundTab" 
        component={AroundScreen} 
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} iconName="map-pin" />
          )
        }}
      />
    </Tab.Navigator>
  );
}
