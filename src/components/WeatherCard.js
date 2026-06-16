import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import AnimatedWeatherIcon from './AnimatedWeatherIcon';

export default function WeatherCard({ weather, onPress, delay = 0 }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: delay,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 6,
        tension: 40,
        delay: delay,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  if (!weather) return null;

  const { main, weather: weatherDetails, name } = weather;
  const temp = Math.round(main.temp);
  const condition = weatherDetails[0];

  return (
    <View>
      <TouchableOpacity 
        className="bg-white rounded-[32px] p-6 mt-5 flex-row justify-between items-center shadow-lg shadow-sky-200/60 elevation-8 overflow-visible"
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View className="flex-1 z-10 justify-between">
          <View className="mb-5">
            <Text className="text-slate-900 text-[64px] font-bold leading-[70px]">{temp}°</Text>
            <Text className="text-slate-400 text-base mt-1">
              {condition.description.charAt(0).toUpperCase() + condition.description.slice(1)}
            </Text>
          </View>
          <Text className="text-slate-500 text-lg font-semibold">{name}</Text>
        </View>
        <View className="w-[140px] h-[140px] justify-center items-center z-10 -mt-5">
          <AnimatedWeatherIcon condition={condition.main.toLowerCase()} size={110} />
        </View>
      </TouchableOpacity>
    </View>
  );
}
