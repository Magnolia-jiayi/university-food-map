import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Search, 
  Map as MapIcon, 
  ChevronLeft, 
  ChevronRight,
  Star, 
  Zap, 
  Wifi, 
  Volume2, 
  Clock, 
  MapPin,
  Navigation,
  Utensils,
  Coffee,
  Moon,
  Wallet,
  User,
  ChevronDown,
  Target,
  Quote
} from 'lucide-react';

// --- 统一模拟数据 (确保所有字段完整，防止 scenarios.includes 报错) ---
const RESTAURANTS = [
  { id: 1, name: "书香咖啡 Corner", pos: [39.916, 116.392], scenarios: ["study"], budget: 35, study_score: 9.2, space: { socket: "极多", wifi: "极速", noise: "低(20dB)" }, tip: "WiFi密码是校友会日期。靠窗位插座最稳，老板不赶人。", img: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&q=80", category: "咖啡馆", reviews: ["有插座，期末复习圣地", "拿铁很好喝，适合待一下午"], tags: ["学习圣地", "安静"], price_avg: 35, score: 4.8, address: "南门学术区1号", openHours: { start: 8, end: 23 } },
  { id: 2, name: "老张15元盖饭", pos: [39.914, 116.388], scenarios: ["budget"], budget: 15, study_score: 2.1, space: { socket: "无", wifi: "弱", noise: "高(75dB)" }, tip: "凭学生证加饭免费。后厨全透明，月底吃土首选。", img: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&q=80", category: "中式快餐", reviews: ["分量很足，月底救星", "老板人很好，加面免费"], tags: ["便宜", "出餐快"], price_avg: 15, score: 4.5, address: "美食街中段", openHours: { start: 10, end: 20 } },
  { id: 3, name: "社团大乐聚", pos: [39.920, 116.400], scenarios: ["group"], budget: 65, study_score: 1.5, space: { socket: "包间有", wifi: "一般", noise: "喧闹(80dB)" }, tip: "有支持12人的旋转圆桌，适合开换届会议。", img: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80", category: "火锅聚餐", reviews: ["气氛很好，适合社团聚会", "味道正宗，人多划算"], tags: ["聚餐", "大桌"], price_avg: 65, score: 4.2, address: "西广场3楼", openHours: { start: 11, end: 22 } },
  { id: 4, name: "深夜灵感面馆", pos: [39.922, 116.408], scenarios: ["late"], budget: 22, study_score: 5.4, space: { socket: "吧台有", wifi: "不稳定", noise: "高(70dB)" }, tip: "凌晨2点依然亮灯，是熬夜赶DDL后的深夜避风港。", img: "https://images.unsplash.com/photo-1514355315815-2b64b0216b14?w=800&q=80", category: "面馆", reviews: ["羊肉串一绝", "开到凌晨3点"], tags: ["夜宵", "出餐快"], price_avg: 22, score: 4.4, address: "东门小吃街", openHours: { start: 10, end: 3 } },
  { id: 5, name: "静谧学术研讨室", pos: [39.912, 116.395], scenarios: ["study"], budget: 45, study_score: 9.8, space: { socket: "密集", wifi: "光纤", noise: "安静(40dB)" }, tip: "绝对禁止大声喧哗，适合期末考公闭关。", img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80", category: "日料简餐", reviews: ["环境非常幽静", "定食味道很棒"], tags: ["自习友好", "安静"], price_avg: 45, score: 4.7, address: "图书馆东翼", openHours: { start: 9, end: 21 } },
  { id: 6, name: "跨校聚餐中心", pos: [39.920, 116.397], scenarios: ["group"], budget: 70, study_score: 2.0, space: { socket: "少量", wifi: "稳定", noise: "热闹" }, tip: "位于三校几何中心，步行距离最公平的一家店。", img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80", category: "合菜", reviews: ["位置很好找", "适合聚会"], tags: ["跨校聚餐", "大空间"], price_avg: 70, score: 4.0, address: "跨校路十字路口", openHours: { start: 10, end: 22 } }
];

const CAMPUSES = {
  uni_a: { name: "A大学 (主校区)", center: [39.915, 116.390] },
  uni_b: { name: "B大学 (东校区)", center: [39.925, 116.405] },
  uni_c: { name: "C大学 (医学部)", center: [39.905, 116.415] }
};

// --- 子组件: 导航栏 ---
const Navbar = ({ setView, navigateToMap, isAuthenticated, currentUser, openAuthModal, handleLogout }) => (
  <nav className="bg-[#FFD000] sticky top-0 z-[3000] px-8 py-3 shadow-md flex items-center justify-between">
    <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('home')}>
      <div className="bg-black p-1.5 rounded-lg">
        <Utensils className="text-[#FFD000]" size={24} />
      </div>
      <span className="text-xl font-black text-black italic tracking-tighter uppercase leading-none">Campus Food</span>
    </div>
    <div className="flex items-center gap-8">
      <button onClick={() => setView('home')} className="text-sm font-bold text-black border-b-2 border-transparent hover:border-black">首页</button>
      <button onClick={() => navigateToMap()} className="text-sm font-bold text-black border-b-2 border-transparent hover:border-black">探索地图</button>
      {isAuthenticated ? (
            <div className="relative group">
              <div className="flex items-center gap-2 bg-white/30 px-4 py-1.5 rounded-full cursor-pointer hover:bg-white/50 transition-all">
                <User size={16} className="text-black" />
                <span className="text-sm font-bold text-black">{currentUser?.name || '校友中心'}</span>
                <ChevronDown size={14} className="text-black" />
              </div>
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-zinc-100 py-2 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                <div className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">个人中心</div>
                <div className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">我的评价</div>
                <div className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-gray-50 cursor-pointer" onClick={handleLogout}>登出</div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-white/30 px-4 py-1.5 rounded-full cursor-pointer hover:bg-white/50 transition-all" onClick={() => openAuthModal('login')}>
              <User size={16} className="text-black" />
              <span className="text-sm font-bold text-black">校友中心</span>
            </div>
          )}
    </div>
  </nav>
);

// --- 首页视图 ---
const HomeView = ({ navigateToMap, navigateToDetail, navigateToRanking }) => (
  <div className="bg-[#F8F8F8] min-h-screen">
    <div className="bg-[#FFD000] pt-12 pb-24 relative overflow-hidden text-left">
      <div className="max-w-7xl mx-auto px-8 grid grid-cols-2 gap-12 items-center relative z-10">
        <div className="text-left">
          <h1 className="text-7xl font-black text-black leading-[1.05] mb-6">高校联盟<br /><span className="bg-black text-[#FFD000] px-3">美食地图</span></h1>
          <p className="text-black/80 text-xl font-medium mb-10 max-w-md">专为学子打造。基于地理、空间、信任的三重过滤，发现最懂学生的校园好店。</p>
          <div className="flex gap-4">
            <button onClick={() => navigateToMap()} className="bg-black text-[#FFD000] px-10 py-5 rounded-2xl font-black flex items-center gap-3 hover:translate-y-[-4px] transition-all shadow-xl"><MapIcon size={24} /> 开启全屏发现地图</button>
          </div>
        </div>
        <div className="relative h-[450px]">
          <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80" className="absolute top-0 right-10 w-[280px] h-[350px] object-cover rounded-[3rem] shadow-2xl border-8 border-white/30 z-20" alt="Food 1" />
          <img src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80" className="absolute bottom-0 right-48 w-[280px] h-[350px] object-cover rounded-[3rem] shadow-2xl border-8 border-white/30 rotate-6 z-10" alt="Food 2" />
        </div>
      </div>
    </div>
    <div className="max-w-7xl mx-auto px-8 -mt-16 mb-20 relative z-20">
      <div className="grid grid-cols-4 gap-6">
        {[
          { id: 'study', label: '期末战位', icon: <Coffee />, text: 'text-[#FFC300]', desc: '安静有插座' },
          { id: 'budget', label: '穷鬼友好', icon: <Wallet />, text: 'text-green-500', desc: '15元吃饱' },
          { id: 'group', label: '社团聚餐', icon: <Utensils />, text: 'text-blue-500', desc: '大桌开会' },
          { id: 'late', label: '深夜补给', icon: <Moon />, text: 'text-indigo-500', desc: '凌晨亮灯' }
        ].map(item => (
          <button key={item.id} onClick={() => navigateToMap(item.id)} className="bg-white p-8 rounded-[2.5rem] shadow-lg hover:shadow-2xl transition-all group border border-transparent hover:border-[#FFD000] text-left">
            <div className={`${item.text} mb-4 scale-150 transform origin-left`}>{item.icon}</div>
            <h3 className="text-xl font-black text-gray-900 mb-1">{item.label}</h3>
            <p className="text-sm text-gray-400 font-bold">{item.desc}</p>
          </button>
        ))}
      </div>
    </div>
    <div className="max-w-7xl mx-auto px-8 pb-24 text-left">
      <div className="flex justify-between items-end mb-8 text-left">
        <h2 className="text-3xl font-black text-gray-900 text-left">校友热选榜单</h2>
        <button onClick={navigateToRanking} className="text-sm font-bold text-gray-400 hover:text-black">查看全部排行</button>
      </div>
      <div className="grid grid-cols-4 gap-8">
        {RESTAURANTS.slice(0, 4).map(res => (
          <div key={res.id} onClick={() => navigateToDetail(res)} className="bg-white rounded-[2.5rem] shadow-sm overflow-hidden hover:shadow-xl transition-all group cursor-pointer text-left">
            <div className="h-48 overflow-hidden relative">
              <img src={res.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={res.name} />
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-black">{res?.category || '美食'}</div>
            </div>
            <div className="p-6">
              <h3 className="font-black text-lg text-gray-800 truncate mb-2 text-black">{res.name}</h3>
              <div className="flex items-center gap-3 text-sm text-gray-500 mb-4">
                <div className="flex items-center text-[#FFC300]"><Star size={16} className="fill-current" /><span className="ml-1 font-black">{res.score}</span></div>
                <span>¥{res.budget}/人</span>
              </div>
              <div className="flex gap-1 overflow-hidden">
                {(res?.tags || []).slice(0, 2).map(t => (
                  <span key={t} className="text-[9px] bg-gray-50 text-gray-400 px-2 py-1 rounded-md font-black">#{t}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// --- 地图模式视图 (完全修复渲染与点位失踪问题) ---
const MapDiscoveryView = ({ activeFilter, setActiveFilter, setSelectedRes, setIsSidePanelOpen, isSidePanelOpen, selectedRes, navigateToDetail }) => {
  const mapContainer = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef([]);
  const [timeMode, setTimeMode] = useState(14);
  const [isMeetupMode, setIsMeetupMode] = useState(false);
  const [meetupPoints, setMeetupPoints] = useState([]);
  const [isLReady, setIsLReady] = useState(false);
  const [selectedCampus, setSelectedCampus] = useState('all');
  const [isCampusDropdownOpen, setIsCampusDropdownOpen] = useState(false);
  const meetupCircle = useRef(null);

  // 加载 Leaflet 依赖
  useEffect(() => {
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
    if (!window.L) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => setIsLReady(true);
      document.head.appendChild(script);
    } else {
      setIsLReady(true);
    }
  }, []);

  // 初始化地图与点位
  useEffect(() => {
    if (!isLReady || !mapContainer.current || mapInstance.current) return;

    const L = window.L;
    mapInstance.current = L.map(mapContainer.current, { zoomControl: false }).setView([39.915, 116.40], 14);
    
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; CartoDB'
    }).addTo(mapInstance.current);

    // 校区
    Object.keys(CAMPUSES).forEach(key => {
      const c = CAMPUSES[key];
      const m = L.circleMarker(c.center, { 
        radius: 14, fillColor: '#FFD000', color: '#000', weight: 4, fillOpacity: 1 
      }).addTo(mapInstance.current).bindTooltip(c.name, { 
        permanent: true, direction: 'top', className: 'custom-tooltip' 
      });
      m.on('click', () => { window.dispatchEvent(new CustomEvent('map-campus-clicked', { detail: c })); });
    });

    // 餐厅
    RESTAURANTS.forEach(res => {
      const m = L.circleMarker(res.pos, { 
        radius: 10, fillColor: '#000', color: '#FFD000', weight: 2, fillOpacity: 0.9 
      }).addTo(mapInstance.current);
      m.on('click', () => { setSelectedRes(res); setIsSidePanelOpen(true); });
      markersRef.current.push({ marker: m, data: res });
    });

    setTimeout(() => { if(mapInstance.current) mapInstance.current.invalidateSize(); }, 400);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
        markersRef.current = [];
      }
    };
  }, [isLReady, setSelectedRes, setIsSidePanelOpen]);

  // 约饭逻辑交互
  useEffect(() => {
    const handleTap = (e) => {
      if (!isMeetupMode) return;
      const c = e.detail;
      setMeetupPoints(prev => prev.some(p => p.name === c.name) ? prev : [...prev, c]);
    };
    window.addEventListener('map-campus-clicked', handleTap);
    return () => window.removeEventListener('map-campus-clicked', handleTap);
  }, [isMeetupMode]);

  // 检查餐厅是否在当前时间营业
  const isRestaurantOpen = (restaurant, currentHour) => {
    const { start, end } = restaurant.openHours || { start: 0, end: 24 };
    if (start < end) {
      // 正常营业时间 (例如 8:00 - 22:00)
      return currentHour >= start && currentHour < end;
    } else {
      // 跨午夜营业时间 (例如 10:00 - 3:00)
      return currentHour >= start || currentHour < end;
    }
  };

  // 视觉状态更新 (变淡与约饭)
  useEffect(() => {
    if (!mapInstance.current) return;

    if (meetupPoints.length >= 2) {
      if (meetupCircle.current) mapInstance.current.removeLayer(meetupCircle.current);
      const lats = meetupPoints.map(p => p.center[0]);
      const lngs = meetupPoints.map(p => p.center[1]);
      const center = [lats.reduce((a, b) => a + b) / lats.length, lngs.reduce((a, b) => a + b) / lngs.length];
      
      meetupCircle.current = window.L.circle(center, { radius: 700, color: '#000', fillColor: '#FFD000', fillOpacity: 0.2, weight: 2, dashArray: '8, 12' }).addTo(mapInstance.current);
      mapInstance.current.flyTo(center, 15);

      markersRef.current.forEach(({ marker, data }) => {
        const dist = mapInstance.current.distance(marker.getLatLng(), center);
        const isOpen = isRestaurantOpen(data, timeMode);
        const el = marker.getElement();
        if (el) {
          const isMatch = dist < 700 && isOpen;
          el.style.opacity = isMatch ? "1" : "0.2";
          el.style.filter = isMatch ? "none" : "grayscale(1)";
          marker.setStyle({ weight: isMatch ? 4 : 1 });
        }
      });
    } else {
      if (meetupCircle.current) { mapInstance.current.removeLayer(meetupCircle.current); meetupCircle.current = null; }
      
      // 校区过滤逻辑
      if (selectedCampus !== 'all' && CAMPUSES[selectedCampus]) {
        const campusCenter = CAMPUSES[selectedCampus].center;
        mapInstance.current.flyTo(campusCenter, 15);
        
        markersRef.current.forEach(({ marker, data }) => {
          const el = marker.getElement();
          if (!el) return;
          const dist = mapInstance.current.distance(marker.getLatLng(), campusCenter);
          const isOpen = isRestaurantOpen(data, timeMode);
          const isMatch = dist < 1000 && (activeFilter === 'all' || (data.scenarios?.includes(activeFilter))) && isOpen;
          el.style.opacity = isMatch ? "1" : "0.2";
          el.style.filter = isMatch ? "none" : "grayscale(1)";
          marker.setRadius(isMatch ? 12 : 7);
        });
      } else {
        // 全校区模式
        markersRef.current.forEach(({ marker, data }) => {
          const el = marker.getElement();
          if (!el) return;
          const isOpen = isRestaurantOpen(data, timeMode);
          const isMatch = (activeFilter === 'all' || (data.scenarios?.includes(activeFilter))) && isOpen;
          el.style.opacity = isMatch ? "1" : "0.2";
          el.style.filter = isMatch ? "none" : "grayscale(1)";
          marker.setRadius(isMatch ? 12 : 7);
        });
      }
    }
  }, [meetupPoints, activeFilter, isMeetupMode, selectedCampus, timeMode]);

  return (
    <div className="relative h-[calc(100vh-64px)] w-full overflow-hidden bg-[#F0F2F5]">
      {/* 顶部悬浮操作区 */}
      <div className="absolute top-6 left-6 right-6 z-[2000] flex flex-col gap-4 pointer-events-none text-left">
        <div className="flex items-center gap-3">
          <div className="bg-white shadow-2xl rounded-2xl flex items-center px-5 py-3 w-full max-w-lg pointer-events-auto border border-zinc-100 relative">
            <Search className="text-zinc-400 mr-3" size={20} />
            <input type="text" placeholder="搜索校区门或餐厅名..." className="w-full outline-none text-sm font-medium text-black" />
            <div className="h-6 w-px bg-zinc-200 mx-4"></div>
            <div className="text-sm font-black text-zinc-800 flex items-center cursor-pointer" onClick={() => setIsCampusDropdownOpen(!isCampusDropdownOpen)}>
              {selectedCampus === 'all' ? '全联盟校区' : CAMPUSES[selectedCampus]?.name}
              <ChevronDown className={`ml-1 transition-transform ${isCampusDropdownOpen ? 'rotate-180' : ''}`} size={16}/>
            </div>
            {isCampusDropdownOpen && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-zinc-100 py-2 z-10">
                <div className={`px-4 py-2 text-sm font-medium cursor-pointer ${selectedCampus === 'all' ? 'bg-[#FFD000] text-black' : 'text-gray-700 hover:bg-gray-50'}`} onClick={() => { setSelectedCampus('all'); setIsCampusDropdownOpen(false); }}>
                  全联盟校区
                </div>
                {Object.entries(CAMPUSES).map(([key, campus]) => (
                  <div key={key} className={`px-4 py-2 text-sm font-medium cursor-pointer ${selectedCampus === key ? 'bg-[#FFD000] text-black' : 'text-gray-700 hover:bg-gray-50'}`} onClick={() => { setSelectedCampus(key); setIsCampusDropdownOpen(false); }}>
                    {campus.name}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button 
            onClick={() => { setIsMeetupMode(!isMeetupMode); setMeetupPoints([]); setActiveFilter('all'); }}
            className={`shadow-2xl rounded-2xl px-6 py-3 pointer-events-auto flex items-center gap-2 transition-all border ${isMeetupMode ? 'bg-[#FFD000] border-[#FFD000]' : 'bg-white border-zinc-100'}`}
          >
            <Target size={18} className="text-black" />
            <span className="text-sm font-black text-black leading-none uppercase">跨校约饭中心点</span>
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pointer-events-auto">
          {[{ id: 'all', label: '全部发现', icon: null }, { id: 'study', label: '期末战位', icon: <Coffee size={16} /> }, { id: 'budget', label: '穷鬼友好', icon: <Wallet size={16} /> }, { id: 'group', label: '社团聚餐', icon: <Utensils size={16} /> }, { id: 'late', label: '深夜补给', icon: <Moon size={16} /> }].map(item => (
            <button key={item.id} onClick={() => { setActiveFilter(item.id); setMeetupPoints([]); setIsMeetupMode(false); }} className={`whitespace-nowrap shadow-xl border-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all hover:scale-105 flex items-center gap-2 ${activeFilter === item.id && !isMeetupMode ? 'bg-[#FFD000] border-[#FFD000] text-black font-black' : 'bg-white border-white text-zinc-500'}`}>{item.icon} {item.label}</button>
          ))}
        </div>
      </div>

      {isMeetupMode && meetupPoints.length < 2 && (
        <div className="absolute top-32 left-1/2 -translate-x-1/2 z-[2001] bg-black text-[#FFD000] px-8 py-3 rounded-full shadow-2xl text-sm font-black animate-pulse border border-[#FFD000]">请在地图上依次点击多个校区中心点...</div>
      )}

      {/* 地图主体容器 */}
      <div ref={mapContainer} className="h-full w-full z-10" />

      {/* 底部时间模拟轴 */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-[2001] bg-black/90 backdrop-blur-xl shadow-2xl rounded-3xl px-8 py-4 flex items-center gap-8 border border-white/10">
        <div className="flex flex-col text-left">
          <span className="text-[9px] uppercase tracking-[0.2em] text-zinc-500 font-black leading-none mb-1">商家共生时段模拟</span>
          <div className="flex items-center gap-3">
            <span className="text-xl font-mono font-black text-[#FFD000] leading-none">{timeMode.toString().padStart(2, '0')}:00</span>
            <div className={`text-[10px] font-black px-2 py-0.5 rounded ${ (timeMode >= 11 && timeMode <= 13) ? 'bg-red-600 text-white' : 'bg-[#FFD000] text-black'}`}>{(timeMode >= 11 && timeMode <= 13) ? '用餐高峰' : '闲时推荐'}</div>
          </div>
        </div>
        <input type="range" min="8" max="23" value={timeMode} onChange={(e) => setTimeMode(parseInt(e.target.value))} className="w-40 h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-[#FFD000]" />
      </div>

      {/* 右侧详情抽屉 (黑金风格) */}
      <div className={`absolute top-0 right-0 h-full w-full md:w-[420px] bg-white shadow-[-20px_0_60px_rgba(0,0,0,0.1)] z-[2500] transition-transform duration-500 transform ${isSidePanelOpen ? 'translate-x-0' : 'translate-x-full'} overflow-y-auto`}>
        <button onClick={() => setIsSidePanelOpen(false)} className="absolute top-6 left-6 w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full hover:bg-[#FFD000] transition-all group text-black border border-zinc-200 shadow-sm"><ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" /></button>
        {selectedRes && (
          <div className="p-10 pt-24 text-left">
            <span className="bg-black text-[#FFD000] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter">{selectedRes?.category || '校园推荐'}</span>
            <h2 className="text-4xl font-black text-black leading-none mt-4 mb-4">{selectedRes.name}</h2>
            <div className="flex items-end gap-3 mb-8"><span className="text-3xl font-black text-zinc-900">¥{selectedRes.budget}<span className="text-sm text-zinc-400 font-bold ml-1">/人</span></span></div>
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-black text-[#FFD000] p-6 rounded-[2rem] shadow-xl flex flex-col justify-between h-36 text-left"><span className="text-[10px] font-black uppercase opacity-60">学习指数</span><div className="flex items-baseline gap-1"><span className="text-5xl font-black leading-none">{selectedRes.study_score}</span><span className="text-sm font-bold opacity-60">/10</span></div></div>
              <div className="bg-[#FFD000] text-black p-6 rounded-[2rem] shadow-xl flex flex-col justify-between h-36 text-left text-black"><span className="text-[10px] font-black uppercase opacity-50">WiFi 质量</span><span className="text-xl font-black leading-none uppercase">{selectedRes.space?.wifi || '稳定'}</span></div>
            </div>
            <div className="space-y-8 text-left">
              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100 flex items-center gap-3"><Zap className="text-orange-500" size={20} /><div><p className="text-[10px] text-gray-400 font-bold uppercase leading-none">插座</p><p className="text-sm font-black mt-1 leading-none text-black">{selectedRes.space?.socket || '无'}</p></div></div>
                <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100 flex items-center gap-3 text-left"><Volume2 className="text-blue-500" size={20} /><div><p className="text-[10px] text-gray-400 font-bold uppercase leading-none">噪音</p><p className="text-sm font-black mt-1 leading-none text-black">{selectedRes.space?.noise || '适中'}</p></div></div>
              </div>
              <section className="bg-zinc-900 p-8 rounded-[2.5rem] relative overflow-hidden shadow-2xl text-left">
                <Quote className="absolute -right-4 -bottom-4 w-24 h-24 text-white/5" />
                <h4 className="text-[10px] font-black text-[#FFD000] uppercase tracking-widest mb-3">学长私藏 Tips</h4>
                <p className="text-sm text-zinc-300 italic leading-relaxed text-left">“{selectedRes.tip}”</p>
              </section>
              <button onClick={() => navigateToDetail(selectedRes)} className="w-full bg-[#FFD000] text-black font-black py-5 rounded-2xl hover:scale-[1.02] transition-transform shadow-xl flex items-center justify-center gap-3 text-lg leading-none uppercase"><Navigation size={20} /> 查看分析报告 <ChevronRight size={20} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// --- 详情报告页 ---
const DetailView = ({ setView, selectedRes, openRatingModal }) => {
  if (!selectedRes) return null;
  return (
    <div className="bg-[#F5F5F5] min-h-screen pb-20 text-left">
      <div className="max-w-7xl mx-auto px-8 py-10 text-left">
        <button onClick={() => setView('map')} className="flex items-center gap-2 text-gray-500 hover:text-black font-bold mb-6 transition-colors"><ChevronLeft size={20} /> 返回探索地图</button>
        <div className="grid grid-cols-3 gap-8 text-left">
          <div className="col-span-2 space-y-8 text-left">
            <div className="bg-white p-10 rounded-[40px] shadow-sm text-left">
              <div className="flex justify-between items-start text-left">
                <div><h1 className="text-5xl font-black text-gray-900 mb-6 leading-none text-black">{selectedRes.name}</h1><p className="text-gray-500 font-bold mb-4">{selectedRes.address}</p></div>
                <div className="bg-gray-50 p-6 rounded-3xl text-center border border-gray-100"><p className="text-[10px] text-gray-400 font-black mb-1 text-center">综合评分</p><p className="text-4xl font-black text-[#FFC300] leading-none">{selectedRes.score}</p></div>
              </div>
              <div className="flex gap-8 text-gray-500 font-medium border-t border-b border-gray-50 py-6 my-8 text-left">
                <div className="flex items-center gap-2 leading-none"><MapPin size={18} className="text-[#FFD000]" /> 距离校门 {selectedRes?.distance || '300m'}</div>
                <div className="flex items-center gap-2 leading-none"><Clock size={18} className="text-[#FFD000]" /> 10:00 - 22:00</div>
                <div className="flex items-center gap-2 leading-none"><Wallet size={18} className="text-[#FFD000]" /> 人均 ¥{selectedRes.price_avg}</div>
              </div>
              <h2 className="text-2xl font-black mb-6 text-left leading-none uppercase text-black">空间维度深度分析报告</h2>
              <div className="grid grid-cols-3 gap-6 text-left">
                <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 text-left"><Zap size={24} className="text-orange-600 mb-4" /><p className="text-gray-400 text-xs font-bold uppercase">插座</p><p className="text-xl font-black mt-1 leading-none text-black">{selectedRes.space?.socket || '无'}</p></div>
                <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 text-left"><Wifi size={24} className="text-blue-600 mb-4" /><p className="text-gray-400 text-xs font-bold uppercase">WiFi</p><p className="text-xl font-black mt-1 leading-none text-black">{selectedRes.space?.wifi || '稳定'}</p></div>
                <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 text-left"><Volume2 size={24} className="text-indigo-600 mb-4" /><p className="text-gray-400 text-xs font-bold uppercase">环境噪音</p><p className="text-xl font-black mt-1 leading-none text-black">{selectedRes.space?.noise || '一般'}</p></div>
              </div>
            </div>
            <section className="bg-white p-10 rounded-[40px] shadow-sm text-left">
              <h2 className="text-2xl font-black mb-6 text-left leading-none uppercase text-black">本校校友实名评价</h2>
              <div className="space-y-4">
                {(selectedRes.reviews || []).map((rev, i) => (
                  <div key={i} className="flex gap-4 items-start p-6 bg-gray-50 rounded-3xl text-left"><div className="w-12 h-12 bg-[#FFD000] rounded-full flex items-center justify-center font-black">U</div><p className="text-gray-600 italic mt-1 leading-relaxed text-left">“{rev}”</p></div>
                ))}
              </div>
            </section>
          </div>
          <div className="space-y-8 text-left">
            <div className="bg-black text-white p-10 rounded-[40px] shadow-2xl text-left">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-[#FFD000] mb-4 text-left">Studyability Score</h3>
              <p className="text-7xl font-black mb-4 leading-none text-white">{selectedRes.study_score}</p>
              <p className="text-gray-400 text-sm mb-8 leading-relaxed italic text-left">“{selectedRes.tip}”</p>
              <button onClick={openRatingModal} className="w-full bg-[#FFD000] text-black py-4 rounded-2xl font-black hover:scale-105 transition-transform uppercase leading-none">我也要打分</button>
            </div>
            <img src={selectedRes.img} className="w-full h-80 object-cover rounded-[40px] shadow-lg" alt={selectedRes.name} />
          </div>
        </div>
      </div>
    </div>
  );
};

// --- 排行榜视图 ---
const RankingView = ({ setView, navigateToDetail }) => {
  const [sortBy, setSortBy] = useState('score'); // score, price, study_score
  
  const sortedRestaurants = [...RESTAURANTS].sort((a, b) => {
    if (sortBy === 'score') return b.score - a.score;
    if (sortBy === 'price') return a.budget - b.budget;
    if (sortBy === 'study_score') return b.study_score - a.study_score;
    return 0;
  });

  return (
    <div className="bg-[#F5F5F5] min-h-screen pb-20 text-left">
      <div className="max-w-7xl mx-auto px-8 py-10 text-left">
        <button onClick={() => setView('home')} className="flex items-center gap-2 text-gray-500 hover:text-black font-bold mb-8 transition-colors"><ChevronLeft size={20} /> 返回首页</button>
        <h1 className="text-4xl font-black text-gray-900 mb-8 leading-none text-black">校友热选完整榜单</h1>
        
        <div className="flex gap-4 mb-8">
          {[
            { id: 'score', label: '综合评分' },
            { id: 'price', label: '价格实惠' },
            { id: 'study_score', label: '学习指数' }
          ].map(item => (
            <button 
              key={item.id} 
              onClick={() => setSortBy(item.id)}
              className={`px-6 py-3 rounded-full text-sm font-bold transition-all ${sortBy === item.id ? 'bg-[#FFD000] text-black' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        
        <div className="grid grid-cols-4 gap-6">
          {sortedRestaurants.map((res, index) => (
            <div key={res.id} onClick={() => navigateToDetail(res)} className="bg-white rounded-[2.5rem] shadow-sm overflow-hidden hover:shadow-xl transition-all group cursor-pointer text-left">
              <div className="h-48 overflow-hidden relative">
                <img src={res.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={res.name} />
                <div className="absolute top-4 left-4 bg-[#FFD000] text-black px-2 py-1 rounded-lg text-[12px] font-black">#{index + 1}</div>
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-black">{res?.category || '美食'}</div>
              </div>
              <div className="p-6">
                <h3 className="font-black text-lg text-gray-800 truncate mb-2 text-black">{res.name}</h3>
                <div className="flex items-center gap-3 text-sm text-gray-500 mb-4">
                  <div className="flex items-center text-[#FFC300]"><Star size={16} className="fill-current" /><span className="ml-1 font-black">{res.score}</span></div>
                  <span>¥{res.budget}/人</span>
                </div>
                {sortBy === 'study_score' && (
                  <div className="mb-4">
                    <div className="text-xs text-gray-400 font-bold mb-1">学习指数</div>
                    <div className="text-sm font-black text-[#FFD000]">{res.study_score}/10</div>
                  </div>
                )}
                <div className="flex gap-1 overflow-hidden">
                  {(res?.tags || []).slice(0, 2).map(t => (
                    <span key={t} className="text-[9px] bg-gray-50 text-gray-400 px-2 py-1 rounded-md font-black">#{t}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- 主组件 --- 
export default function App() {
  const [view, setView] = useState('home'); 
  const [selectedRes, setSelectedRes] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [userReview, setUserReview] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // login or register
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });

  const navigateToMap = (filter = 'all') => {
    setActiveFilter(filter);
    setView('map');
    setIsSidePanelOpen(false);
  };

  const navigateToDetail = (res) => {
    setSelectedRes(res);
    setView('detail');
  };
  
  const navigateToRanking = () => {
    setView('ranking');
  };
  
  const openRatingModal = () => {
    setShowRatingModal(true);
    setUserRating(0);
    setUserReview('');
  };
  
  const closeRatingModal = () => {
    setShowRatingModal(false);
  };
  
  const submitRating = () => {
    if (userRating > 0 && selectedRes) {
      // 这里可以添加评分提交逻辑
      console.log(`提交评分: ${userRating}星, 评价: ${userReview}`);
      // 关闭模态框
      closeRatingModal();
      // 可以显示成功提示
      alert('评分提交成功！');
    }
  };
  
  const openAuthModal = (mode = 'login') => {
    setAuthMode(mode);
    setAuthForm({ email: '', password: '', name: '' });
    setShowAuthModal(true);
  };
  
  const closeAuthModal = () => {
    setShowAuthModal(false);
  };
  
  const handleAuthInputChange = (e) => {
    const { name, value } = e.target;
    setAuthForm(prev => ({ ...prev, [name]: value }));
  };
  
  const handleLogin = () => {
    // 这里可以添加登录逻辑
    console.log('登录:', authForm);
    // 模拟登录成功
    setIsAuthenticated(true);
    setCurrentUser({ name: '校友用户', email: authForm.email });
    closeAuthModal();
    alert('登录成功！');
  };
  
  const handleRegister = () => {
    // 这里可以添加注册逻辑
    console.log('注册:', authForm);
    // 模拟注册成功
    setIsAuthenticated(true);
    setCurrentUser({ name: authForm.name, email: authForm.email });
    closeAuthModal();
    alert('注册成功！');
  };
  
  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    alert('已登出');
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-[#FFD000] selection:text-black">
      <Navbar setView={setView} navigateToMap={navigateToMap} isAuthenticated={isAuthenticated} currentUser={currentUser} openAuthModal={openAuthModal} handleLogout={handleLogout} />
      <main>
        {view === 'home' && <HomeView navigateToMap={navigateToMap} navigateToDetail={navigateToDetail} navigateToRanking={navigateToRanking} />}
        {view === 'map' && (
          <MapDiscoveryView 
            activeFilter={activeFilter} 
            setActiveFilter={setActiveFilter} 
            setSelectedRes={setSelectedRes} 
            setIsSidePanelOpen={setIsSidePanelOpen} 
            isSidePanelOpen={isSidePanelOpen} 
            selectedRes={selectedRes} 
            navigateToDetail={navigateToDetail} 
          />
        )}
        {view === 'detail' && <DetailView setView={setView} selectedRes={selectedRes} openRatingModal={openRatingModal} />}
        {view === 'ranking' && <RankingView setView={setView} navigateToDetail={navigateToDetail} />}
      </main>
      
      {/* 评分模态框 */}
      {showRatingModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[5000]">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <h2 className="text-2xl font-black text-gray-900 mb-6">为 {selectedRes?.name} 打分</h2>
            <div className="mb-6">
              <p className="text-sm font-bold text-gray-600 mb-3">整体评分</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button 
                    key={star} 
                    onClick={() => setUserRating(star)}
                    className={`text-3xl ${userRating >= star ? 'text-[#FFC300]' : 'text-gray-300'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-6">
              <p className="text-sm font-bold text-gray-600 mb-3">写下你的评价</p>
              <textarea 
                value={userReview}
                onChange={(e) => setUserReview(e.target.value)}
                placeholder="分享你的用餐体验..."
                className="w-full border border-gray-200 rounded-xl p-4 text-sm resize-none h-32"
              />
            </div>
            <div className="flex gap-4">
              <button onClick={closeRatingModal} className="flex-1 bg-gray-100 text-gray-800 py-3 rounded-xl font-bold hover:bg-gray-200 transition-colors">
                取消
              </button>
              <button onClick={submitRating} className="flex-1 bg-[#FFD000] text-black py-3 rounded-xl font-bold hover:scale-105 transition-transform">
                提交评分
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 用户认证模态框 */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[5000]">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <h2 className="text-2xl font-black text-gray-900 mb-6">{authMode === 'login' ? '登录' : '注册'}</h2>
            
            {authMode === 'register' && (
              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-600 mb-2">姓名</label>
                <input 
                  type="text" 
                  name="name"
                  value={authForm.name}
                  onChange={handleAuthInputChange}
                  placeholder="请输入你的姓名"
                  className="w-full border border-gray-200 rounded-xl p-4 text-sm"
                />
              </div>
            )}
            
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-600 mb-2">邮箱</label>
              <input 
                type="email" 
                name="email"
                value={authForm.email}
                onChange={handleAuthInputChange}
                placeholder="请输入你的邮箱"
                className="w-full border border-gray-200 rounded-xl p-4 text-sm"
              />
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-bold text-gray-600 mb-2">密码</label>
              <input 
                type="password" 
                name="password"
                value={authForm.password}
                onChange={handleAuthInputChange}
                placeholder="请输入密码"
                className="w-full border border-gray-200 rounded-xl p-4 text-sm"
              />
            </div>
            
            <div className="flex gap-4 mb-4">
              <button 
                onClick={closeAuthModal} 
                className="flex-1 bg-gray-100 text-gray-800 py-3 rounded-xl font-bold hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button 
                onClick={authMode === 'login' ? handleLogin : handleRegister} 
                className="flex-1 bg-[#FFD000] text-black py-3 rounded-xl font-bold hover:scale-105 transition-transform"
              >
                {authMode === 'login' ? '登录' : '注册'}
              </button>
            </div>
            
            <div className="text-center">
              <button 
                onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} 
                className="text-sm font-bold text-[#FFD000] hover:underline"
              >
                {authMode === 'login' ? '还没有账号？立即注册' : '已有账号？立即登录'}
              </button>
            </div>
          </div>
        </div>
      )}
      {view !== 'map' && (
        <footer className="bg-black text-white py-12 text-left">
          <div className="max-w-7xl mx-auto px-8 flex justify-between items-center text-left">
            <div className="flex items-center gap-2 text-left">
              <div className="bg-[#FFD000] p-1 rounded-md text-left"><Utensils size={20} className="text-black" /></div>
              <span className="text-lg font-black italic text-left leading-none uppercase">Campus Food</span>
            </div>
            <div className="text-xs text-gray-500 font-medium uppercase tracking-widest text-left leading-none">© 2024 University Town Food Map · 校友互助社区</div>
            <div className="flex gap-6 text-sm font-bold text-left leading-none"><span className="cursor-pointer hover:text-[#FFD000]">商务合作</span><span className="cursor-pointer hover:text-[#FFD000]">申请志愿者</span></div>
          </div>
        </footer>
      )}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;700;800&display=swap');
        body { font-family: 'Plus Jakarta Sans', sans-serif; margin: 0; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-tooltip {
          background: #000 !important;
          color: #FFD000 !important;
          font-weight: 900 !important;
          font-size: 10px !important;
          padding: 4px 8px !important;
          border-radius: 6px !important;
          border: none !important;
          box-shadow: 0 4px 15px rgba(0,0,0,0.3) !important;
          white-space: nowrap;
          opacity: 1 !important;
        }
        .leaflet-marker-icon { transition: all 0.3s ease-out !important; }
      `}</style>
    </div>
  );
}