import React, { useState, useCallback } from 'react';
import WorldMap from './components/WorldMap';
import CountryModal from './components/CountryModal';
import { fetchCountryInfo } from './api'; 

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalData, setModalData] = useState({
    nameKo: '',
    flagUrl: '',
    capital: '',
    timeUTC: '',
    weather: '',
    weatherIcon: null,
    exchangeRate: '',
    isLoading: false,
  });

  const handleCountryClick = useCallback(async (nameEn, code) => {
    setIsModalOpen(true);
    setModalData(prev => ({ ...prev, isLoading: true }));
    
    const result = await fetchCountryInfo(code, nameEn);

    if (result.success) {
      setModalData({
        nameKo: result.nameKo, //나라이름 한국명
        flagUrl: result.flagUrl, //국기 이미지
        capital: result.capital, //나라의 정보
        timeUTC: result.localTime, //현지 시작
        weather: result.weatherString, //날씨의 상태(문자)
        weatherIcon: result.weatherIconUrl, //날씨의 상태(아이콘)
        exchangeRate: result.exchangeRate, // api.js에서 넘겨주는 환율 정보 매핑
        isLoading: false,
      });
    } else {
      setModalData(prev => ({ ...prev, isLoading: false, nameKo: '오류 발생' }));
    }
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', margin: 0, padding: 0 }}>
      <WorldMap onCountryClick={handleCountryClick} />
      <CountryModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        data={modalData} 
      />
    </div>
  );
}

export default App;