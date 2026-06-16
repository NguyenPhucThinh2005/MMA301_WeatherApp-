import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, ScrollView, ActivityIndicator } from 'react-native';
import { weatherApi } from '../api/weatherApi';
import SearchBar from '../components/SearchBar';
import WeatherCard from '../components/WeatherCard';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const VIETNAM_CITIES = [
  'Hanoi', 'Ho Chi Minh', 'Da Nang', 'Hai Phong', 'Can Tho', 
  'Hue', 'Nha Trang', 'Da Lat', 'Vung Tau', 'Ha Long', 
  'Vinh', 'Thanh Hoa', 'Quy Nhon', 'Phan Thiet', 'Buon Ma Thuot', 
  'My Tho', 'Ca Mau', 'Thai Nguyen', 'Nam Dinh', 'Lao Cai', 
  'Lang Son', 'Pleiku', 'Tay Ninh', 'Ben Tre', 'Dong Hoi'
];

export default function AroundScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [allWeathers, setAllWeathers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    fetchAllCities();
  }, []);

  const fetchAllCities = async () => {
    try {
      setLoading(true);
      const promises = VIETNAM_CITIES.map(async (city) => {
        try {
          return await weatherApi.getWeatherByCityName(city);
        } catch (e) {
          return null; // Ignore failed cities to prevent crashing the whole list
        }
      });
      const results = await Promise.all(promises);
      setAllWeathers(results.filter(res => res != null));
      setError(null);
    } catch (err) {
      console.log('Error fetching cities:', err);
      setError('Đã xảy ra lỗi khi tải danh sách.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
  };

  const navigateToDetail = (weatherData) => {
    navigation.navigate('Detail', { weather: weatherData });
  };

  // Local filtering based on search query
  const normalizeText = (text) => {
    if (!text) return '';
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remove accents
      .replace(/đ/g, "d") // Fix Vietnamese 'đ'
      .replace(/ð/g, "d") // Fix OpenWeatherMap's incorrect 'Ð' (Eth)
      .replace(/\s+/g, ""); // Remove spaces to match "Dalat" and "Da Lat"
  };

  const filteredWeathers = allWeathers.filter(weather => {
    if (!searchQuery.trim()) return true;
    return normalizeText(weather.name).includes(normalizeText(searchQuery));
  });

  return (
    <SafeAreaView className="flex-1 bg-transparent">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="flex-1 px-6" style={{ paddingTop: Math.max(insets.top + 10, 24) }}>
            <ScrollView 
              showsVerticalScrollIndicator={false} 
              contentContainerStyle={{ paddingBottom: 100 }}
            >
              <View className="mt-5 mb-6 items-center">
                <Text className="text-2xl font-bold text-sky-700">Thời tiết Việt Nam</Text>
              </View>

              <View className="mb-6">
                <SearchBar 
                  value={searchQuery}
                  onChangeText={handleSearch}
                  onSearch={() => Keyboard.dismiss()}
                  loading={false}
                />
              </View>

              {error && (
                <View className="flex-row items-center bg-red-100 p-4 rounded-2xl mb-6">
                  <Feather name="alert-circle" size={24} color="#ef4444" className="mr-3" />
                  <Text className="text-red-500 flex-1 text-sm">{error}</Text>
                </View>
              )}

              {loading ? (
                <View className="py-10 items-center">
                  <ActivityIndicator size="large" color="#0ea5e9" />
                  <Text className="mt-4 text-slate-500 text-base">Đang tải dữ liệu các tỉnh thành...</Text>
                </View>
              ) : (
                <View className="mt-2">
                  {filteredWeathers.length > 0 ? (
                    filteredWeathers.map((weather, index) => (
                      <WeatherCard 
                        key={weather.id || index}
                        weather={weather} 
                        onPress={() => navigateToDetail(weather)}
                        delay={index < 5 ? index * 100 : 0} // Only animate first few
                      />
                    ))
                  ) : (
                    <Text className="text-center text-slate-500 mt-5 text-base">Không tìm thấy thành phố nào phù hợp.</Text>
                  )}
                </View>
              )}
            </ScrollView>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
