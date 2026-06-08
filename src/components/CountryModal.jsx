import React from 'react';

function CountryModal({ isOpen, onClose, data }) {
  if (!isOpen) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <button style={styles.closeBtn} onClick={onClose}>X</button>
        
        {/* 상단: 국기 이미지와 한글 나라 이름 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
          {data.flagUrl && <img src={data.flagUrl} alt="국기" style={{ width: '40px', height: 'auto', border: '1px solid #ccc' }} />}
          <h2 style={{ margin: 0 }}>{data.nameKo}</h2>
        </div>
        
        {data.isLoading ? (
          <p>데이터를 불러오는 중입니다...</p>
        ) : (
          <div>
            <p><strong>🏛️ 수도:</strong> {data.capital}</p>
            <p><strong>⏱️ 현지 시각:</strong> {data.timeUTC}</p>
            
            {/*아이콘과 텍스트를 나란히 배치 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', margin: '14px 0' }}>
              <strong>☁️ 날씨:</strong> 
              {data.weatherIcon && <img src={data.weatherIcon} alt="날씨 아이콘" style={{ width: '30px', height: '30px' }} />}
              <span>{data.weather}</span>
            </div>

            <p><strong>💱 환율:</strong> {data.exchangeRate}</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000 
  },
  modal: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '12px',
    width: '320px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    position: 'relative'
  },
  closeBtn: {
    position: 'absolute',
    top: '15px',
    right: '15px',
    cursor: 'pointer',
    border: 'none',
    background: 'none',
    fontSize: '18px',
    fontWeight: 'bold'
  }
};

export default CountryModal;