import React, { useState, useEffect, useRef } from 'react';
import { View, Text, SafeAreaView, ScrollView, ActivityIndicator, Animated, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { weatherApi } from '../api/weatherApi';
import AnimatedWeatherIcon from '../components/AnimatedWeatherIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { groupForecastByDay } from '../utils/weatherUtils';

export default function HomeScreen() {
  const [localWeather, setLocalWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [dailyForecast, setDailyForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const insets = useSafeAreaInsets();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    fetchLocalData();
  }, []);

  const fetchLocalData = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Cần cấp quyền vị trí để xem thời tiết hiện tại.');
        setLoading(false);
        return;
      }
      
      let location = await Location.getCurrentPositionAsync({});
      const data = await weatherApi.getWeatherByCoords(location.coords.latitude, location.coords.longitude);
      setLocalWeather(data);

      const forecastData = await weatherApi.getForecastByCoords(location.coords.latitude, location.coords.longitude);
      setForecast(forecastData.list.slice(0, 8));
      setDailyForecast(groupForecastByDay(forecastData.list));

      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, friction: 6, tension: 40, useNativeDriver: true })
      ]).start();

    } catch (err) {
      console.log('Error fetching local weather:', err);
      setError('Không thể lấy thông tin vị trí hiện tại.');
    } finally {
      setLoading(false);
    }
  };

  const DetailItem = ({ icon, label, value, unit }) => (
    <View className="w-[47%] bg-white rounded-3xl p-5 flex-col shadow-lg shadow-sky-200/50 elevation-5">
      <View className="w-12 h-12 rounded-full bg-sky-50 justify-center items-center mb-4">
        <Feather name={icon} size={24} color="#0ea5e9" />
      </View>
      <View className="flex-col">
        <Text className="text-slate-500 text-sm mb-1">{label}</Text>
        <Text className="text-slate-900 text-2xl font-bold">
          {value} <Text className="text-base font-normal text-slate-400">{unit}</Text>
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-transparent justify-center items-center p-6">
        <ActivityIndicator size="large" color="#0ea5e9" />
      </SafeAreaView>
    );
  }

  if (error || !localWeather) {
    return (
      <SafeAreaView className="flex-1 bg-transparent justify-center items-center p-6">
        <Feather name="map-pin" size={48} color="#94a3b8" />
        <Text className="mt-4 text-base text-slate-500 text-center">{error || 'Chưa có thông tin vị trí'}</Text>
        <TouchableOpacity className="mt-6 bg-sky-500 px-6 py-3 rounded-2xl" onPress={() => { setLoading(true); fetchLocalData(); }}>
          <Text className="text-white font-bold">Thử lại</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const { main, wind, name, sys, weather: weatherDetails } = localWeather;
  const condition = weatherDetails[0];

  const currentDate = new Date();
  const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const dateTimeString = `${days[currentDate.getDay()]}, ${currentDate.getHours().toString().padStart(2, '0')}:${currentDate.getMinutes().toString().padStart(2, '0')}`;

  return (
    <SafeAreaView className="flex-1 bg-transparent">
      <View className="px-6 pb-2" style={{ paddingTop: Math.max(insets.top + 10, 24) }}>
        <Text className="text-2xl font-bold text-slate-800">
          <Feather name="map-pin" size={24} color="#0f172a" /> {name}, {sys.country}
        </Text>
      </View>

      <Animated.ScrollView 
        className="flex-1"
        contentContainerClassName="p-6"
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom + 100, 100) }}
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center mb-10">
          <AnimatedWeatherIcon condition={condition.main.toLowerCase()} size={160} />
          <Text className="text-[80px] font-bold text-slate-900 -mt-2">{Math.round(main.temp)}°</Text>
          <Text className="text-2xl text-slate-500 mt-2 font-medium">
            {condition.description.charAt(0).toUpperCase() + condition.description.slice(1)}
          </Text>
          <View className="flex-row mt-3 gap-4">
            <Text className="text-lg text-slate-400 font-semibold">{dateTimeString}</Text>
          </View>
        </View>

        <View className="mb-8">
          <Text className="text-xl font-bold text-slate-800 mb-4">Diễn biến thời tiết</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="pb-4">
            {forecast.map((item) => {
              const time = new Date(item.dt * 1000);
              const hourStr = time.getHours() + ':00';
              const dateStr = time.getDate() + '/' + (time.getMonth() + 1);
              return (
                <View key={item.dt} className="items-center bg-white rounded-3xl py-4 px-3 mr-4 w-20 shadow-lg shadow-sky-200/50 elevation-5">
                  <Text className="text-xs text-slate-400 mb-0.5 font-bold">{dateStr}</Text>
                  <Text className="text-base text-slate-500 mb-2">{hourStr}</Text>
                  <AnimatedWeatherIcon condition={item.weather[0].main.toLowerCase()} size={40} />
                  <Text className="text-xl font-bold text-slate-900 mt-2">{Math.round(item.main.temp)}°</Text>
                </View>
              );
            })}
          </ScrollView>
        </View>

        <View className="flex-row flex-wrap gap-4 justify-between">
          <DetailItem icon="thermometer" label="Cảm giác như" value={Math.round(main.feels_like)} unit="°C" />
          <DetailItem icon="droplet" label="Độ ẩm" value={main.humidity} unit="%" />
          <DetailItem icon="wind" label="Gió" value={Math.round(wind.speed * 3.6)} unit="km/h" />
          <DetailItem icon="activity" label="Áp suất" value={main.pressure} unit="hPa" />
        </View>

        <View className="mt-8">
          <Text className="text-xl font-bold text-slate-800 mb-4">Dự báo 5 ngày tới</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="pb-4">
            {dailyForecast.map((day, index) => (
              <View 
                key={day.dateKey} 
                className="items-center bg-white rounded-3xl py-4 px-3 mr-4 w-28 shadow-lg shadow-sky-200/50 elevation-5"
              >
                <Text className="text-sm font-bold text-slate-600 mb-1 text-center" numberOfLines={1}>
                  {index === 0 ? 'Hôm nay' : day.dayName}
                </Text>
                
                <View className="flex-row items-center mb-2">
                  <Feather name="droplet" size={10} color="#38bdf8" />
                  <Text className="text-xs font-semibold text-sky-500 ml-1">{day.humidity}%</Text>
                </View>
                
                <AnimatedWeatherIcon condition={day.icon} size={40} />
                
                <View className="flex-row items-baseline justify-center mt-3 gap-1.5">
                  <Text className="text-base font-bold text-slate-700">{day.maxTemp}°</Text>
                  <Text className="text-xs font-medium text-slate-400">{day.minTemp}°</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}
