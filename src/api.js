// OpenWeatherMap API 키 
const WEATHER_API_KEY = '6131d5431ce4ad15495a7380c0c7757e';

// ExchangeRate-API 키
const EXCHANGE_API_KEY = '4a8e17a1c3cad72abd527b91';

// 1. 사전 데이터 
// 땅이 넓어 통일되지 않고 여러 시각을 사용하는 나라들을 수도시각으로 통일 (일부 국가만)
const capitalTimezoneMap = {
  "US": "UTC-05:00", "RU": "UTC+03:00", "CA": "UTC-05:00", 
  "AU": "UTC+10:00", "BR": "UTC-03:00", "ID": "UTC+07:00", 
  "KZ": "UTC+05:00", "ES": "UTC+01:00", "CL": "UTC-04:00",
};

// 2. 헬퍼 함수
const calculateLocalTime = (utcString) => {
  if (!utcString || utcString === "UTC") {
    return new Date().toISOString().substring(0, 16).replace('T', ' ');
  }
  try {
    const sign = utcString.includes('+') ? 1 : -1;
    const timePart = utcString.split(/[+-]/)[1]; 
    const [hours, minutes] = timePart.split(':').map(Number);
    
    const offsetMs = sign * ((hours * 60) + minutes) * 60 * 1000;
    const targetTime = new Date(Date.now() + offsetMs);
    
    return targetTime.toISOString().substring(0, 16).replace('T', ' ');
  } catch (error) {
    return "시간 계산 오류";
  }
};

const fetchWeather = async (lat, lon) => {
  if (!WEATHER_API_KEY || WEATHER_API_KEY.includes('여기에')) {
    return { weatherString: "API 키 필요", weatherIconUrl: null };
  }
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric&lang=kr`
    );
    if (!response.ok) throw new Error("날씨 정보 요청 실패");
    
    const data = await response.json();
    const iconCode = data.weather[0].icon;
    const description = data.weather[0].description;
    const temp = Math.round(data.main.temp);
    
    return {
      weatherString: `${description}, ${temp}°C`,
      weatherIconUrl: `https://openweathermap.org/img/wn/${iconCode}.png`
    };
  } catch (error) {
    console.error("날씨 정보 패치 에러:", error);
    return { weatherString: "정보 없음", weatherIconUrl: null };
  }
};

// 환율 정보 가져오기 함수
const fetchExchangeRate = async (targetCurrency) => {
  if (!EXCHANGE_API_KEY || EXCHANGE_API_KEY.includes('여기에')) {
    return "API 키 필요";
  }

  // 클릭한 나라가 한국(KRW)일 경우
  if (targetCurrency === 'KRW') {
    return "1 KRW = 1 KRW";
  }

  try {
    // 1. 기준 통화를 타겟 국가의 통화로 호출 (예: latest/EUR, latest/JPY)
    const response = await fetch(`https://v6.exchangerate-api.com/v6/${EXCHANGE_API_KEY}/latest/${targetCurrency}`);
    if (!response.ok) throw new Error("환율 정보 요청 실패");
    
    const data = await response.json();
    
    // 2. 타겟 국가 1단위 당 원화(KRW) 가치 추출
    const rateToKrw = data.conversion_rates['KRW'];
    
    if (rateToKrw) {
      let baseUnit = 1;
      let calcRate = rateToKrw;

      // 한국에서 보통 100단위로 표기하는 통화들 예외 처리
      if (['JPY', 'VND', 'IDR'].includes(targetCurrency)) {
        baseUnit = 100;
        calcRate = rateToKrw * 100;
      }

      // 소수점 둘째 자리까지 표기 (불필요한 0은 제거) 및 천 단위 콤마 찍기
      const formattedRate = Number(calcRate.toFixed(2)).toLocaleString();
      
      return `${baseUnit} ${targetCurrency} = ${formattedRate} KRW`;
    } else {
      return "지원하지 않는 통화";
    }
  } catch (error) {
    console.error("환율 정보 패치 에러:", error);
    return "정보 없음";
  }
};


// 3. 메인 함수 (App.jsx로 내보내는 부분)
export const fetchCountryInfo = async (code, nameEn) => {
  try {
    const response = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
    if (!response.ok) throw new Error("REST Countries API 요청 실패");
    
    const data = await response.json();
    const countryData = data[0];

    const nameKo = countryData.translations?.kor?.common || nameEn;
    const capital = countryData.capital?.[0] || '정보 없음'; 
    const flagUrl = `https://flagcdn.com/w80/${code.toLowerCase()}.png`;
    const timezone = capitalTimezoneMap[code] || countryData.timezones?.[0] || "UTC";
    const localTime = calculateLocalTime(timezone);

    // 날씨 정보 추출
    let weatherString = "정보 없음";
    let weatherIconUrl = null;
    if (countryData.capitalInfo && countryData.capitalInfo.latlng) {
      const [lat, lon] = countryData.capitalInfo.latlng;
      const weatherData = await fetchWeather(lat, lon);
      weatherString = weatherData.weatherString;
      weatherIconUrl = weatherData.weatherIconUrl;
    }

    // 통화 코드 추출 및 환율 정보 가져오기
    let exchangeRateString = "정보 없음";
    if (countryData.currencies) {
      // 국가 데이터에서 첫 번째 통화 코드를 가져옵니다. (예: "KRW")
      const currencyCode = Object.keys(countryData.currencies)[0];
      exchangeRateString = await fetchExchangeRate(currencyCode);
    }

    return {
      nameKo, 
      capital, 
      flagUrl, 
      localTime, 
      weatherString, 
      weatherIconUrl, 
      exchangeRate: exchangeRateString,
      success: true
    };
  } catch (error) {
    console.error("국가 정보 패치 에러:", error);
    return { success: false };
  }
};