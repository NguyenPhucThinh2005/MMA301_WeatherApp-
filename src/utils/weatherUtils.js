export const groupForecastByDay = (list) => {
  if (!list || list.length === 0) return [];

  const daysMap = {};
  const dayNames = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

  list.forEach(item => {
    const date = new Date(item.dt * 1000);
    // Create a date string as key like "17/06"
    const dateKey = `${date.getDate()}/${date.getMonth() + 1}`;
    
    if (!daysMap[dateKey]) {
      daysMap[dateKey] = {
        dateKey,
        dayName: dayNames[date.getDay()],
        minTemp: item.main.temp_min,
        maxTemp: item.main.temp_max,
        maxHumidity: item.main.humidity,
        icons: [item.weather[0].main.toLowerCase()]
      };
    } else {
      // Update min/max temps
      if (item.main.temp_min < daysMap[dateKey].minTemp) {
        daysMap[dateKey].minTemp = item.main.temp_min;
      }
      if (item.main.temp_max > daysMap[dateKey].maxTemp) {
        daysMap[dateKey].maxTemp = item.main.temp_max;
      }
      if (item.main.humidity > daysMap[dateKey].maxHumidity) {
        daysMap[dateKey].maxHumidity = item.main.humidity;
      }
      daysMap[dateKey].icons.push(item.weather[0].main.toLowerCase());
    }
  });

  // Convert map to array and find the most common icon for each day
  const result = Object.values(daysMap).map(day => {
    // Find most frequent icon
    const iconCounts = {};
    let maxIcon = day.icons[0];
    let maxCount = 0;
    
    day.icons.forEach(icon => {
      iconCounts[icon] = (iconCounts[icon] || 0) + 1;
      if (iconCounts[icon] > maxCount) {
        maxCount = iconCounts[icon];
        maxIcon = icon;
      }
    });

    return {
      dateKey: day.dateKey,
      dayName: day.dayName,
      minTemp: Math.round(day.minTemp),
      maxTemp: Math.round(day.maxTemp),
      humidity: day.maxHumidity,
      icon: maxIcon
    };
  });

  // Skip the first day if we already have 5 days without it, 
  // or return the next 5 days
  return result.slice(0, 5);
};
