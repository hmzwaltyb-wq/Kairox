import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
  TextInput,
  Modal,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

// ضع مفتاح TMDB API الخاص بك هنا
const TMDB_API_KEY = '528f62cf506fbad9624dc873e997c02d';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMG_BASE = 'https://image.tmdb.org/t/p/w500';

// روابط بث تجريبية متعددة الدقات (للتجربة حتى تربط سيرفرك الخاص)
const VIDEO_SOURCES = {
  Auto: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  '1080p': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  '720p': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  '480p': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  '360p': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
};

const QUALITIES = ['Auto', '1080p', '720p', '480p', '360p'];

const GENRE_MAP = {
  28: { ar: 'أكشن', en: 'Action', key: 'action' },
  12: { ar: 'مغامرة', en: 'Adventure', key: 'action' },
  18: { ar: 'دراما', en: 'Drama', key: 'drama' },
  878: { ar: 'خيال علمي', en: 'Sci-Fi', key: 'scifi' },
  10765: { ar: 'خيال علمي وفانتازيا', en: 'Sci-Fi & Fantasy', key: 'scifi' },
  80: { ar: 'جريمة', en: 'Crime', key: 'action' },
  53: { ar: 'إثارة', en: 'Thriller', key: 'drama' },
  9648: { ar: 'غموض', en: 'Mystery', key: 'drama' },
  35: { ar: 'كوميديا', en: 'Comedy', key: 'drama' },
};

const CATEGORIES = [
  { key: 'all', labelAr: 'الكل', labelEn: 'All' },
  { key: 'scifi', labelAr: 'خيال علمي', labelEn: 'Sci-Fi' },
  { key: 'action', labelAr: 'أكشن', labelEn: 'Action' },
  { key: 'drama', labelAr: 'دراما', labelEn: 'Drama' },
];

const TRANSLATIONS = {
  ar: {
    welcome: 'مرحباً بك في Kairox',
    subtitle: 'مشغل مدمج بدقات متعددة ومحتوى حي من TMDB',
    featuredBadge: 'الأكثر رواجاً الآن',
    searchPlaceholder: 'ابحث عن أي فيلم أو مسلسل...',
    clear: 'مسح',
    trending: 'الرائج عالمياً',
    topRated: 'الأعلى تقييماً',
    upcoming: 'قريباً في السينما',
    searchResults: 'نتائج البحث',
    favoritesTitle: 'قائمتي المفضلة',
    watch: 'شاهد الآن',
    aiRec: 'بحث واكتشاف Kairox',
    changeLang: 'English',
    noResults: 'لا توجد نتائج مطابقة لبحثك.',
    emptyFav: 'لم تضف أي عمل للمفضلة بعد. اضغط على ♡ لحفظه.',
    qualityLabel: 'الدقة:',
    streamReady: 'قناة البث جاهزة',
    playStatus: 'حالة التشغيل:',
    playing: 'يعمل الآن',
    paused: 'متوقف مؤقتاً',
    togglePlay: 'تبديل التشغيل',
    episodesTitle: 'المواسم والحلقات',
    close: 'إغلاق',
    tabAll: 'الكل',
    tabMovies: 'أفلام',
    tabSeries: 'مسلسلات',
    navExplore: 'استكشف',
    navFav: 'المفضلة',
    saveBtn: 'حفظ',
    savedBtn: 'محفوظ',
    noKeyWarning: 'أضف مفتاح TMDB_API_KEY في الكود لجلب الأفلام والمسلسلات الحقيقية.',
    loading: 'جاري تحميل الأعمال...',
    errorFetch: 'تعذر الاتصال بـ TMDB. تأكد من المفتاح أو الإنترنت.',
  },
  en: {
    welcome: 'Welcome to Kairox',
    subtitle: 'Built-in multi-quality player & live TMDB data',
    featuredBadge: 'Top Trending Spotlight',
    searchPlaceholder: 'Search any movie or TV series...',
    clear: 'Clear',
    trending: 'Trending Worldwide',
    topRated: 'Top Rated',
    upcoming: 'Upcoming Releases',
    searchResults: 'Search Results',
    favoritesTitle: 'My Favorites',
    watch: 'Watch Now',
    aiRec: 'Kairox Smart Search',
    changeLang: 'العربية',
    noResults: 'No matching titles found.',
    emptyFav: 'No favorites yet. Tap ♡ on any card to save it.',
    qualityLabel: 'Quality:',
    streamReady: 'Stream Channel Ready',
    playStatus: 'Playback:',
    playing: 'Playing',
    paused: 'Paused',
    togglePlay: 'Toggle Play',
    episodesTitle: 'Seasons & Episodes',
    close: 'Close',
    tabAll: 'All',
    tabMovies: 'Movies',
    tabSeries: 'Series',
    navExplore: 'Explore',
    navFav: 'Favorites',
    saveBtn: 'Save',
    savedBtn: 'Saved',
    noKeyWarning: 'Add your TMDB_API_KEY in the code to load real movies and series.',
    loading: 'Loading titles...',
    errorFetch: 'Failed to reach TMDB. Check your API key or connection.',
  },
};

export default function App() {
  const [lang, setLang] = useState('ar');
  const [activeNav, setActiveNav] = useState('explore');
  const [mediaType, setMediaType] = useState('all'); // 'all' | 'movie' | 'tv'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [items, setItems] = useState([]);
  const [topRatedItems, setTopRatedItems] = useState([]);
  const [upcomingItems, setUpcomingItems] = useState([]);
  const [favoritesList, setFavoritesList] = useState([]);

  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedQuality, setSelectedQuality] = useState('Auto');
  const [isPlaying, setIsPlaying] = useState(true);
  const [seasons, setSeasons] = useState([]);
  const [selectedSeasonNum, setSelectedSeasonNum] = useState(1);
  const [episodes, setEpisodes] = useState([]);
  const [selectedEpisodeName, setSelectedEpisodeName] = useState('');
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isRTL = lang === 'ar';
  const t = TRANSLATIONS[lang];
  const textAlignStyle = { textAlign: isRTL ? 'right' : 'left' };
  const rowDirStyle = { flexDirection: isRTL ? 'row-reverse' : 'row' };

  const hasValidKey = TMDB_API_KEY && TMDB_API_KEY !== 'YOUR_TMDB_API_KEY';

  const normalizeResults = (results, forcedType = null) => {
    return (results || [])
      .filter((r) => r.media_type !== 'person' && (r.poster_path || r.backdrop_path))
      .map((r) => {
        const type = forcedType || (r.media_type === 'tv' || mediaType === 'tv' ? 'tv' : 'movie');
        const title = r.title || r.name || 'Untitled';
        const date = r.release_date || r.first_air_date || '';
        const year = date ? date.slice(0, 4) : '—';
        const genreIds = r.genre_ids || [];
        const firstGenre = GENRE_MAP[genreIds[0]];

        return {
          id: r.id,
          type,
          title,
          year,
          rating: r.vote_average ? r.vote_average.toFixed(1) : '7.5',
          image: `${TMDB_IMG_BASE}${r.poster_path || r.backdrop_path}`,
          overview: r.overview || (isRTL ? 'لا يوجد وصف متاح حالياً.' : 'No overview available.'),
          genreLabel: firstGenre
            ? isRTL
              ? firstGenre.ar
              : firstGenre.en
            : type === 'tv'
            ? isRTL
              ? 'مسلسل'
              : 'Series'
            : isRTL
            ? 'فيلم'
            : 'Movie',
          categoryKeys: genreIds.map((gid) => GENRE_MAP[gid]?.key).filter(Boolean),
        };
      });
  };

  useEffect(() => {
    if (!hasValidKey) {
      setErrorMsg(t.noKeyWarning);
      setItems([]);
      return;
    }

    const timer = setTimeout(() => {
      fetchMainData();
    }, 350);

    return () => clearTimeout(timer);
  }, [lang, mediaType, searchQuery]);

  const fetchMainData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const apiLang = lang === 'ar' ? 'ar-SA' : 'en-US';
      const q = searchQuery.trim();

      if (q.length > 0) {
        const url = `${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&language=${apiLang}&query=${encodeURIComponent(
          q
        )}&include_adult=false`;
        const res = await fetch(url);
        const data = await res.json();
        if (!res.ok) throw new Error(data.status_message || 'TMDB Error');
        setItems(normalizeResults(data.results));
      } else {
        const [trendRes, topRes, upRes] = await Promise.all([
          fetch(`${TMDB_BASE_URL}/trending/${mediaType}/week?api_key=${TMDB_API_KEY}&language=${apiLang}`),
          fetch(`${TMDB_BASE_URL}/movie/top_rated?api_key=${TMDB_API_KEY}&language=${apiLang}`),
          fetch(`${TMDB_BASE_URL}/movie/upcoming?api_key=${TMDB_API_KEY}&language=${apiLang}`),
        ]);

        const [trendData, topData, upData] = await Promise.all([
          trendRes.json(),
          topRes.json(),
          upRes.json(),
        ]);

        if (!trendRes.ok) throw new Error(trendData.status_message || 'TMDB Error');

        setItems(normalizeResults(trendData.results));
        setTopRatedItems(normalizeResults(topData.results, 'movie'));
        setUpcomingItems(normalizeResults(upData.results, 'movie'));
      }
    } catch (err) {
      setErrorMsg(t.errorFetch);
    } finally {
      setLoading(false);
    }
  };

  const openModalWithDetails = async (item) => {
    setSelectedItem(item);
    setSelectedQuality('Auto');
    setIsPlaying(true);
    setSeasons([]);
    setEpisodes([]);
    setSelectedEpisodeName('');

    if (item.type === 'tv' && hasValidKey) {
      setLoadingDetails(true);
      try {
        const apiLang = lang === 'ar' ? 'ar-SA' : 'en-US';
        const res = await fetch(
          `${TMDB_BASE_URL}/tv/${item.id}?api_key=${TMDB_API_KEY}&language=${apiLang}`
        );
        const data = await res.json();
        const validSeasons = (data.seasons || []).filter((s) => s.season_number > 0);
        setSeasons(validSeasons);
        if (validSeasons.length > 0) {
          const firstSeason = validSeasons[0].season_number;
          setSelectedSeasonNum(firstSeason);
          await fetchEpisodesForSeason(item.id, firstSeason);
        }
      } catch (e) {
        // Ignore silent detail error
      } finally {
        setLoadingDetails(false);
      }
    }
  };

  const fetchEpisodesForSeason = async (tvId, seasonNum) => {
    setSelectedSeasonNum(seasonNum);
    try {
      const apiLang = lang === 'ar' ? 'ar-SA' : 'en-US';
      const res = await fetch(
        `${TMDB_BASE_URL}/tv/${tvId}/season/${seasonNum}?api_key=${TMDB_API_KEY}&language=${apiLang}`
      );
      const data = await res.json();
      const eps = data.episodes || [];
      setEpisodes(eps);
      if (eps.length > 0) {
        setSelectedEpisodeName(eps[0].name || 'Ep 1');
      }
    } catch (e) {
      setEpisodes([]);
    }
  };

  const toggleFavorite = (item) => {
    setFavoritesList((prev) => {
      const exists = prev.some((f) => f.id === item.id);
      if (exists) return prev.filter((f) => f.id !== item.id);
      return [item, ...prev];
    });
  };

  const isFavorite = (id) => favoritesList.some((f) => f.id === id);

  const visibleItems = useMemo(() => {
    if (activeNav === 'favorites') {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return favoritesList;
      return favoritesList.filter((item) => item.title.toLowerCase().includes(q));
    }

    return items.filter((item) => {
      if (mediaType !== 'all' && item.type !== mediaType) return false;
      if (selectedCategory !== 'all' && !item.categoryKeys.includes(selectedCategory)) {
        return false;
      }
      return true;
    });
  }, [activeNav, favoritesList, items, mediaType, selectedCategory, searchQuery]);

  const heroItem = items[0] || null;

  const renderCard = (item, horizontal = false) => {
    const fav = isFavorite(item.id);
    const typeBadge =
      item.type === 'tv' ? (isRTL ? 'مسلسل' : 'SERIES') : isRTL ? 'فيلم' : 'MOVIE';

    return (
      <TouchableOpacity
        key={`${item.type}-${item.id}`}
        style={[
          horizontal ? styles.movieCardHorizontal : styles.movieCardGrid,
          horizontal ? (isRTL ? { marginLeft: 14 } : { marginRight: 14 }) : null,
        ]}
        activeOpacity={0.9}
        onPress={() => openModalWithDetails(item)}
      >
        <Image source={{ uri: item.image }} style={styles.movieImage} />

        <View style={[styles.topBadgesRow, rowDirStyle]}>
          <View style={styles.typePill}>
            <Text style={styles.typePillText}>{typeBadge}</Text>
          </View>
          <TouchableOpacity
            style={styles.favCircleBtn}
            onPress={() => toggleFavorite(item)}
            activeOpacity={0.8}
          >
            <Text style={styles.favIconText}>{fav ? '♥' : '♡'}</Text>
          </TouchableOpacity>
        </View>

        <LinearGradient
          colors={['transparent', 'rgba(9,11,16,0.78)', 'rgba(9,11,16,0.97)']}
          style={styles.cardGradient}
        >
          <Text style={[styles.movieTitle, textAlignStyle]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.genreText, textAlignStyle]} numberOfLines={1}>
            {item.year} • {item.genreLabel}
          </Text>

          <View style={[styles.cardFooter, rowDirStyle]}>
            <Text style={styles.rating}>⭐ {item.rating}</Text>
            <TouchableOpacity
              style={styles.watchBtn}
              onPress={() => openModalWithDetails(item)}
              activeOpacity={0.85}
            >
              <Text style={styles.watchBtnText}>▶ {t.watch}</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090b10" />

      <LinearGradient colors={['#090b10', '#0e121b', '#090b10']} style={styles.bgGradient}>
        {/* Header */}
        <View style={[styles.header, rowDirStyle]}>
          <View>
            <View style={[styles.brandRow, rowDirStyle]}>
              <View style={styles.brandDot} />
              <Text style={styles.logoText}>Kairox</Text>
            </View>
            <Text style={[styles.welcomeText, textAlignStyle]}>{t.welcome}</Text>
          </View>

          <TouchableOpacity
            onPress={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
            style={styles.langBtn}
            activeOpacity={0.8}
          >
            <Text style={styles.langText}>{t.changeLang}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Hero Spotlight Banner */}
          {activeNav === 'explore' && heroItem && !searchQuery.trim() && (
            <TouchableOpacity
              style={styles.heroCard}
              activeOpacity={0.92}
              onPress={() => openModalWithDetails(heroItem)}
            >
              <Image source={{ uri: heroItem.image }} style={styles.heroImage} />
              <LinearGradient
                colors={['rgba(9,11,16,0.2)', 'rgba(9,11,16,0.72)', 'rgba(9,11,16,0.98)']}
                style={styles.heroOverlay}
              >
                <View style={[styles.heroBadge, { alignSelf: isRTL ? 'flex-end' : 'flex-start' }]}>
                  <Text style={styles.heroBadgeText}>★ {t.featuredBadge}</Text>
                </View>

                <Text style={[styles.heroTitle, textAlignStyle]} numberOfLines={1}>
                  {heroItem.title}
                </Text>
                <Text style={[styles.heroMeta, textAlignStyle]}>
                  {heroItem.year} • {heroItem.genreLabel} • ⭐ {heroItem.rating}
                </Text>
                <Text style={[styles.heroDesc, textAlignStyle]} numberOfLines={2}>
                  {heroItem.overview}
                </Text>

                <View style={[styles.heroActions, rowDirStyle]}>
                  <TouchableOpacity
                    style={styles.heroWatchBtn}
                    onPress={() => openModalWithDetails(heroItem)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.heroWatchText}>▶ {t.watch}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.heroFavBtn}
                    onPress={() => toggleFavorite(heroItem)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.heroFavText}>
                      {isFavorite(heroItem.id) ? `♥ ${t.savedBtn}` : `♡ ${t.saveBtn}`}
                    </Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* Smart Search Box */}
          <LinearGradient
            colors={['rgba(229, 9, 20, 0.15)', 'rgba(24, 29, 43, 0.94)', 'rgba(15, 19, 29, 0.99)']}
            start={{ x: isRTL ? 1 : 0, y: 0 }}
            end={{ x: isRTL ? 0 : 1, y: 1 }}
            style={styles.aiCard}
          >
            <Text style={[styles.aiBadge, textAlignStyle]}>✦ {t.aiRec}</Text>
            <Text style={[styles.aiSubtitle, textAlignStyle]}>{t.subtitle}</Text>

            <View style={[styles.searchBox, rowDirStyle]}>
              <Text style={[styles.searchIcon, isRTL ? { marginLeft: 10 } : { marginRight: 10 }]}>
                🔍
              </Text>
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={t.searchPlaceholder}
                placeholderTextColor="#8b92a5"
                style={[styles.searchInput, textAlignStyle]}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Text style={styles.clearBtnText}>{t.clear}</Text>
                </TouchableOpacity>
              )}
            </View>
          </LinearGradient>

          {activeNav === 'explore' ? (
            <>
              {/* Media Type Tabs */}
              <View style={[styles.tabsRow, rowDirStyle]}>
                {[
                  { id: 'all', label: t.tabAll },
                  { id: 'movie', label: t.tabMovies },
                  { id: 'tv', label: t.tabSeries },
                ].map((tab) => {
                  const active = mediaType === tab.id;
                  return (
                    <TouchableOpacity
                      key={tab.id}
                      style={[styles.typeTab, active && styles.typeTabActive]}
                      onPress={() => setMediaType(tab.id)}
                      activeOpacity={0.85}
                    >
                      <Text style={[styles.typeTabText, active && styles.typeTabTextActive]}>
                        {tab.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Genre Filter Pills */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoriesRow}
              >
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.key;
                  return (
                    <TouchableOpacity
                      key={cat.key}
                      style={[
                        styles.catPill,
                        active && styles.catPillActive,
                        isRTL ? { marginLeft: 8 } : { marginRight: 8 },
                      ]}
                      onPress={() => setSelectedCategory(cat.key)}
                    >
                      <Text style={[styles.catPillText, active && styles.catPillTextActive]}>
                        {isRTL ? cat.labelAr : cat.labelEn}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Trending / Search Section */}
              <View style={[styles.sectionHeader, rowDirStyle]}>
                <Text style={styles.sectionTitle}>
                  {searchQuery.trim() ? t.searchResults : t.trending}
                </Text>
                <Text style={styles.countBadge}>{visibleItems.length}</Text>
              </View>

              {loading ? (
                <View style={styles.emptyBox}>
                  <ActivityIndicator size="large" color="#e50914" />
                  <Text style={[styles.emptyText, { marginTop: 10 }]}>{t.loading}</Text>
                </View>
              ) : errorMsg ? (
                <View style={styles.emptyBox}>
                  <Text style={[styles.emptyText, textAlignStyle, { color: '#ff8a91' }]}>
                    {errorMsg}
                  </Text>
                </View>
              ) : visibleItems.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyText}>{t.noResults}</Text>
                </View>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.moviesRowContent}
                >
                  {visibleItems.map((movie) => renderCard(movie, true))}
                </ScrollView>
              )}

              {/* Top Rated Section */}
              {!searchQuery.trim() && topRatedItems.length > 0 && (
                <>
                  <View style={[styles.sectionHeader, rowDirStyle]}>
                    <Text style={styles.sectionTitle}>{t.topRated}</Text>
                    <Text style={styles.countBadge}>{topRatedItems.length}</Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.moviesRowContent}
                  >
                    {topRatedItems.map((movie) => renderCard(movie, true))}
                  </ScrollView>
                </>
              )}

              {/* Upcoming Section */}
              {!searchQuery.trim() && upcomingItems.length > 0 && (
                <>
                  <View style={[styles.sectionHeader, rowDirStyle]}>
                    <Text style={styles.sectionTitle}>{t.upcoming}</Text>
                    <Text style={styles.countBadge}>{upcomingItems.length}</Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.moviesRowContent}
                  >
                    {upcomingItems.map((movie) => renderCard(movie, true))}
                  </ScrollView>
                </>
              )}
            </>
          ) : (
            <>
              {/* Favorites Section */}
              <View style={[styles.sectionHeader, rowDirStyle]}>
                <Text style={styles.sectionTitle}>{t.favoritesTitle}</Text>
                <Text style={styles.countBadge}>{visibleItems.length}</Text>
              </View>

              {visibleItems.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={[styles.emptyText, textAlignStyle]}>{t.emptyFav}</Text>
                </View>
              ) : (
                <View style={styles.favGrid}>
                  {visibleItems.map((movie) => renderCard(movie, false))}
                </View>
              )}
            </>
          )}
        </ScrollView>

        {/* Bottom Navigation Bar */}
        <View style={[styles.bottomNav, rowDirStyle]}>
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setActiveNav('explore')}
            activeOpacity={0.85}
          >
            <Text style={[styles.navText, activeNav === 'explore' && styles.navTextActive]}>
              🎬 {t.navExplore}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setActiveNav('favorites')}
            activeOpacity={0.85}
          >
            <Text style={[styles.navText, activeNav === 'favorites' && styles.navTextActive]}>
              ♥ {t.navFav} ({favoritesList.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Watch / Player Modal */}
        <Modal
          visible={!!selectedItem}
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedItem(null)}
        >
          <View style={styles.modalBackdrop}>
            {selectedItem && (
              <View style={styles.modalCard}>
                <ScrollView showsVerticalScrollIndicator={false}>
                  {/* Built-in Player Area */}
                  <View style={styles.playerBox}>
                    {Platform.OS === 'web' ? (
                      <video
                        key={`${selectedQuality}-${isPlaying}`}
                        src={VIDEO_SOURCES[selectedQuality]}
                        controls
                        autoPlay={isPlaying}
                        style={{ width: '100%', height: 210, backgroundColor: '#000' }}
                      />
                    ) : (
                      <View style={styles.mobilePlayerFallback}>
                        <Image source={{ uri: selectedItem.image }} style={styles.mobilePlayerBg} />
                        <LinearGradient
                          colors={['rgba(9,11,16,0.45)', 'rgba(9,11,16,0.92)']}
                          style={styles.mobilePlayerOverlay}
                        >
                          <Text style={styles.mobilePlayerTitle}>▶ {t.streamReady}</Text>
                          <Text style={styles.mobilePlayerMeta}>
                            {t.qualityLabel} {selectedQuality} • {t.playStatus}{' '}
                            {isPlaying ? t.playing : t.paused}
                          </Text>
                          <TouchableOpacity
                            style={styles.togglePlayBtn}
                            onPress={() => setIsPlaying((prev) => !prev)}
                          >
                            <Text style={styles.togglePlayText}>
                              {isPlaying ? `❚❚ ${t.paused}` : `▶ ${t.togglePlay}`}
                            </Text>
                          </TouchableOpacity>
                        </LinearGradient>
                      </View>
                    )}
                  </View>

                  <View style={styles.modalBody}>
                    {/* Quality Selector */}
                    <View style={[styles.qualityRow, rowDirStyle]}>
                      <Text style={styles.qualityLabel}>{t.qualityLabel}</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {QUALITIES.map((q) => {
                          const active = selectedQuality === q;
                          return (
                            <TouchableOpacity
                              key={q}
                              style={[
                                styles.qualityChip,
                                active && styles.qualityChipActive,
                                isRTL ? { marginLeft: 6 } : { marginRight: 6 },
                              ]}
                              onPress={() => {
                                setSelectedQuality(q);
                                setIsPlaying(true);
                              }}
                            >
                              <Text
                                style={[
                                  styles.qualityChipText,
                                  active && styles.qualityChipTextActive,
                                ]}
                              >
                                {q}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    </View>

                    <View style={[styles.modalTopRow, rowDirStyle]}>
                      <Text style={[styles.modalTitle, textAlignStyle]} numberOfLines={2}>
                        {selectedItem.title}
                      </Text>
                      <Text style={styles.modalRating}>⭐ {selectedItem.rating}</Text>
                    </View>

                    <Text style={[styles.modalMeta, textAlignStyle]}>
                      {selectedItem.year} • {selectedItem.genreLabel}
                      {selectedEpisodeName ? ` • ${selectedEpisodeName}` : ''}
                    </Text>

                    <Text style={[styles.modalDesc, textAlignStyle]}>{selectedItem.overview}</Text>

                    {/* Real Seasons & Episodes for Series */}
                    {selectedItem.type === 'tv' && (
                      <View style={styles.seasonsBox}>
                        <Text style={[styles.seasonsTitle, textAlignStyle]}>{t.episodesTitle}</Text>
                        {loadingDetails ? (
                          <ActivityIndicator size="small" color="#e50914" />
                        ) : (
                          <>
                            <ScrollView
                              horizontal
                              showsHorizontalScrollIndicator={false}
                              style={styles.seasonTabsRow}
                            >
                              {seasons.map((s) => {
                                const active = s.season_number === selectedSeasonNum;
                                return (
                                  <TouchableOpacity
                                    key={s.id}
                                    style={[
                                      styles.seasonTab,
                                      active && styles.seasonTabActive,
                                      isRTL ? { marginLeft: 8 } : { marginRight: 8 },
                                    ]}
                                    onPress={() =>
                                      fetchEpisodesForSeason(selectedItem.id, s.season_number)
                                    }
                                  >
                                    <Text
                                      style={[
                                        styles.seasonTabText,
                                        active && styles.seasonTabTextActive,
                                      ]}
                                    >
                                      {isRTL
                                        ? `الموسم ${s.season_number}`
                                        : `Season ${s.season_number}`}
                                    </Text>
                                  </TouchableOpacity>
                                );
                              })}
                            </ScrollView>

                            {episodes.slice(0, 12).map((ep) => {
                              const epTitle = `${ep.episode_number}. ${ep.name}`;
                              const activeEp = selectedEpisodeName === ep.name;
                              return (
                                <TouchableOpacity
                                  key={ep.id}
                                  style={[
                                    styles.episodeRow,
                                    rowDirStyle,
                                    activeEp && styles.episodeRowActive,
                                  ]}
                                  onPress={() => setSelectedEpisodeName(ep.name)}
                                >
                                  <Text
                                    style={[styles.episodeTitle, textAlignStyle]}
                                    numberOfLines={1}
                                  >
                                    ▶ {epTitle}
                                  </Text>
                                </TouchableOpacity>
                              );
                            })}
                          </>
                        )}
                      </View>
                    )}

                    <View style={[styles.modalActions, rowDirStyle]}>
                      <TouchableOpacity
                        style={styles.saveModalBtn}
                        onPress={() => toggleFavorite(selectedItem)}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.saveModalBtnText}>
                          {isFavorite(selectedItem.id) ? `♥ ${t.savedBtn}` : `♡ ${t.saveBtn}`}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.closeBtn}
                        onPress={() => setSelectedItem(null)}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.closeBtnText}>{t.close}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </ScrollView>
              </View>
            )}
          </View>
        </Modal>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090b10' },
  bgGradient: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: { alignItems: 'center', gap: 8 },
  brandDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#e50914' },
  logoText: { fontSize: 25, fontWeight: '800', color: '#ffffff', letterSpacing: 0.5 },
  welcomeText: { fontSize: 13, color: '#9aa2b6', marginTop: 2 },
  langBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  langText: { color: '#f3f5f8', fontSize: 13, fontWeight: '600' },
  scrollContent: { paddingBottom: 24 },
  heroCard: {
    marginHorizontal: 20,
    marginTop: 8,
    height: 245,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#141925',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  heroImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    justifyContent: 'flex-end',
  },
  heroBadge: {
    backgroundColor: 'rgba(229, 9, 20, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  heroBadgeText: { color: '#ffffff', fontSize: 11, fontWeight: '700' },
  heroTitle: { color: '#ffffff', fontSize: 22, fontWeight: '800' },
  heroMeta: { color: '#ffd166', fontSize: 12, fontWeight: '600', marginTop: 3, marginBottom: 6 },
  heroDesc: { color: '#d8dfef', fontSize: 12, lineHeight: 18, marginBottom: 12 },
  heroActions: { gap: 10 },
  heroWatchBtn: {
    backgroundColor: '#e50914',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 11,
  },
  heroWatchText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  heroFavBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  heroFavText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  aiCard: {
    marginHorizontal: 20,
    marginTop: 14,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
  },
  aiBadge: { color: '#ff5c66', fontSize: 13, fontWeight: '700', marginBottom: 3 },
  aiSubtitle: { color: '#cbd2e1', fontSize: 12, marginBottom: 12 },
  searchBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(9, 11, 16, 0.75)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  searchIcon: { fontSize: 15 },
  searchInput: { flex: 1, color: '#ffffff', fontSize: 14, paddingVertical: 2 },
  clearBtnText: { color: '#ff5c66', fontSize: 12, fontWeight: '700', paddingHorizontal: 6 },
  tabsRow: { marginHorizontal: 20, marginTop: 16, gap: 8 },
  typeTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  typeTabActive: { backgroundColor: '#e50914', borderColor: '#ff4752' },
  typeTabText: { color: '#aab2c5', fontSize: 13, fontWeight: '600' },
  typeTabTextActive: { color: '#ffffff', fontWeight: '700' },
  categoriesRow: { paddingHorizontal: 20, marginTop: 12 },
  catPill: {
    paddingVertical: 6,
    paddingHorizontal: 13,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  catPillActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderColor: 'rgba(255, 255, 255, 0.32)',
  },
  catPillText: { color: '#9aa2b6', fontSize: 12, fontWeight: '600' },
  catPillTextActive: { color: '#ffffff' },
  sectionHeader: {
    marginHorizontal: 20,
    marginTop: 18,
    marginBottom: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { color: '#ffffff', fontSize: 19, fontWeight: '700' },
  countBadge: {
    color: '#9aa2b6',
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  moviesRowContent: { paddingHorizontal: 20 },
  favGrid: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 14,
  },
  movieCardHorizontal: {
    width: 180,
    height: 270,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#141925',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  movieCardGrid: {
    width: '47.5%',
    height: 245,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#141925',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  movieImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  topBadgesRow: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  typePill: {
    backgroundColor: 'rgba(9, 11, 16, 0.78)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  typePillText: { color: '#f3f5f8', fontSize: 10, fontWeight: '700' },
  favCircleBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(9, 11, 16, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  favIconText: { color: '#ff4757', fontSize: 15, fontWeight: 'bold' },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 11,
    paddingTop: 30,
  },
  movieTitle: { color: '#ffffff', fontSize: 14, fontWeight: '700', marginBottom: 2 },
  genreText: { color: '#aab2c5', fontSize: 11, marginBottom: 9 },
  cardFooter: { justifyContent: 'space-between', alignItems: 'center' },
  rating: { color: '#ffd166', fontSize: 12, fontWeight: '700' },
  watchBtn: {
    backgroundColor: '#e50914',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 9,
  },
  watchBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 11 },
  emptyBox: {
    marginHorizontal: 20,
    padding: 26,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    alignItems: 'center',
  },
  emptyText: { color: '#9aa2b6', fontSize: 13, lineHeight: 20 },
  bottomNav: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: '#0b0e15',
    paddingVertical: 10,
    paddingHorizontal: 20,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  navItem: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 12 },
  navText: { color: '#8b92a5', fontSize: 13, fontWeight: '600' },
  navTextActive: { color: '#ffffff', fontWeight: '800' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.88)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    maxHeight: '90%',
    backgroundColor: '#131824',
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  playerBox: {
    width: '100%',
    height: 210,
    backgroundColor: '#000000',
  },
  mobilePlayerFallback: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mobilePlayerBg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  mobilePlayerOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  mobilePlayerTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  mobilePlayerMeta: {
    color: '#ffd166',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  togglePlayBtn: {
    backgroundColor: '#e50914',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  togglePlayText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  modalBody: { padding: 16 },
  qualityRow: {
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  qualityLabel: {
    color: '#9aa2b6',
    fontSize: 12,
    fontWeight: '700',
  },
  qualityChip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  qualityChipActive: {
    backgroundColor: '#e50914',
  },
  qualityChipText: {
    color: '#cbd2e1',
    fontSize: 11,
    fontWeight: '700',
  },
  qualityChipTextActive: {
    color: '#ffffff',
  },
  modalTopRow: { justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  modalTitle: { flex: 1, color: '#ffffff', fontSize: 20, fontWeight: '800' },
  modalRating: { color: '#ffd166', fontSize: 14, fontWeight: '700' },
  modalMeta: { color: '#9aa2b6', fontSize: 12, marginTop: 5, marginBottom: 10 },
  modalDesc: { color: '#dce2f0', fontSize: 13, lineHeight: 20, marginBottom: 14 },
  seasonsBox: {
    backgroundColor: 'rgba(9, 11, 16, 0.55)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  seasonsTitle: { color: '#ffffff', fontSize: 13, fontWeight: '700', marginBottom: 8 },
  seasonTabsRow: { marginBottom: 10 },
  seasonTab: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  seasonTabActive: { backgroundColor: '#e50914' },
  seasonTabText: { color: '#aab2c5', fontSize: 11, fontWeight: '600' },
  seasonTabTextActive: { color: '#ffffff', fontWeight: '700' },
  episodeRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    marginBottom: 6,
  },
  episodeRowActive: {
    backgroundColor: 'rgba(229, 9, 20, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.4)',
  },
  episodeTitle: { flex: 1, color: '#e5eaf5', fontSize: 12, fontWeight: '600' },
  modalActions: { gap: 10 },
  saveModalBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  saveModalBtnText: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
  closeBtn: {
    flex: 1,
    backgroundColor: '#e50914',
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeBtnText: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
});
