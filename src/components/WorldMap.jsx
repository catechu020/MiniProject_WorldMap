import React, { useEffect } from 'react';
import * as am4core from "@amcharts/amcharts4/core";
import * as am4maps from "@amcharts/amcharts4/maps";
import am4geodata_worldLow from "@amcharts/amcharts4-geodata/worldLow";

function WorldMap({ onCountryClick }) {
  useEffect(() => {
    let map = am4core.create("chartdiv", am4maps.MapChart);
    map.geodata = am4geodata_worldLow;
    map.projection = new am4maps.projections.Miller();

    let polygonSeries = new am4maps.MapPolygonSeries();
    polygonSeries.useGeodata = true;
    map.series.push(polygonSeries);

    let polygonTemplate = polygonSeries.mapPolygons.template;
    polygonTemplate.tooltipText = "{name}";
    
    // 기본 색상 (API 데이터를 불러오기 전이나, 데이터가 없는 곳의 색상)
    polygonTemplate.fill = am4core.color("#D1D5DB"); 

    // 데이터 안에 있는 'fill'이라는 값을 읽어와서 색상으로 적용하라는 설정
    polygonTemplate.propertyFields.fill = "fill";

    // hover 이벤트
    let hs = polygonTemplate.states.create("hover");
    hs.properties.fill = am4core.color("#4B5563");

    map.zoomControl = new am4maps.ZoomControl();
    map.zoomControl.slider.height = 300;

    polygonTemplate.events.on("hit", function(ev) {
      const countryName = ev.target.dataItem.dataContext.name;
      const countryCode = ev.target.dataItem.dataContext.id;
      onCountryClick(countryName, countryCode);
    });

    // REST Countries API로 모든 국가의 '대륙(region)' 정보 가져오기
    fetch('https://restcountries.com/v3.1/all?fields=cca2,region')
      .then(res => res.json())
      .then(data => {
        // 대륙별 파스텔톤 색상 팔레트
        const regionColors = {
          "Asia": am4core.color("#FDE68A"),       // 부드러운 노랑
          "Europe": am4core.color("#A78BFA"),     // 연보라
          "Africa": am4core.color("#FCA5A5"),     // 코랄 핑크
          "Americas": am4core.color("#6EE7B7"),   // 민트 초록
          "Oceania": am4core.color("#93C5FD"),    // 하늘색
          "Antarctic": am4core.color("#E5E7EB")   // 밝은 회색
        };

        // amCharts 형식에 맞게 [ { id: "KR", fill: "색상" }, ... ] 배열 생성
        const mapData = data.map(country => ({
          id: country.cca2,
          fill: regionColors[country.region] || am4core.color("#D1D5DB")
        }));

        // 완성된 색상 데이터를 지도에 주입
        polygonSeries.data = mapData;
      })
      .catch(err => console.error("대륙 정보 로딩 실패", err));

    return () => {
      map.dispose();
    };
  }, [onCountryClick]);

  return (
    <div 
      id='chartdiv' 
      style={{ 
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
        width: '100%', height: '100%', overflow: 'hidden',
        backgroundColor: '#E0F2FE' //대륙들과의 가시성이 좋게 배경색 변경
      }} 
    />
  );
}

export default React.memo(WorldMap);