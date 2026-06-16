import React from 'react';
import { View, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';

export default function SearchBar({ value, onChangeText, onSearch, loading }) {
  return (
    <View className="flex-row items-center bg-white rounded-3xl px-4 h-[60px] shadow-lg shadow-sky-200/50 elevation-5">
      <Feather name="search" size={20} color="#94a3b8" className="mr-3" />
      <TextInput
        className="flex-1 text-slate-900 text-base h-full"
        placeholder="Nhập tên thành phố..."
        placeholderTextColor="#94a3b8"
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSearch}
        returnKeyType="search"
      />
      {loading ? (
        <ActivityIndicator size="small" color="#38bdf8" className="p-1 ml-2" />
      ) : (
        value.length > 0 && (
          <TouchableOpacity onPress={() => onChangeText('')} className="p-1 ml-2">
            <Feather name="x" size={20} color="#94a3b8" />
          </TouchableOpacity>
        )
      )}
    </View>
  );
}
