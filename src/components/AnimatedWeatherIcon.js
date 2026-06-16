import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';

export default function AnimatedWeatherIcon({ condition, size = 100 }) {
  const isSunny = condition.includes('clear') || condition.includes('sun');
  const isRainy = condition.includes('rain') || condition.includes('drizzle');
  const isCloudy = condition.includes('cloud');
  const isThunder = condition.includes('thunder');
  const isSnow = condition.includes('snow');

  let iconCode = '01d'; // default clear
  if (isThunder) iconCode = '11d';
  else if (isSnow) iconCode = '13d';
  else if (isRainy) iconCode = '10d';
  else if (isCloudy) iconCode = '02d';

  const imageUrl = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

  // Animations
  const floatY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, { toValue: -8, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(floatY, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
      ])
    ).start();
  }, [condition]);

  const floatStyle = {
    transform: [{ translateY: floatY }],
  };

  return (
    <View className="justify-center items-center" style={{ width: size, height: size }}>
      <Animated.Image 
        source={{ uri: imageUrl }} 
        style={[
          floatStyle, 
          { 
            width: size * 1.2, 
            height: size * 1.2,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 15 },
            shadowOpacity: 0.4,
            shadowRadius: 15,
          }
        ]} 
        resizeMode="contain"
      />
    </View>
  );
}
