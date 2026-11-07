import React from 'react';
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Image } from 'expo-image';
import { AppGradient } from '@/components/ui/AppGradient';
import { AppTheme, Typography } from '@/constants/theme';
import { HomeBanner } from '@/services/banner.service';

type HomeBannerSliderProps = {
  banner: HomeBanner;
  onPress: () => void;
  style?: ViewStyle;
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_WIDTH = SCREEN_WIDTH - 40;
const BANNER_HEIGHT = 160;
const AUTO_PLAY_MS = 4500;

export function HomeBannerSlider({ banner, onPress, style }: HomeBannerSliderProps) {
  const listRef = React.useRef<FlatList<string>>(null);
  const activeIndexRef = React.useRef(0);
  const [activeIndex, setActiveIndex] = React.useState(0);

  const sliderImages = React.useMemo(() => {
    if (!banner.bannerEnabled) return [];
    if (banner.activeImageUrls?.length) return banner.activeImageUrls;
    if (banner.activeImageUrl) return [banner.activeImageUrl];
    return [];
  }, [banner.activeImageUrls, banner.activeImageUrl, banner.bannerEnabled]);

  const showImageOnlyBanner = banner.imageOnly && sliderImages.length > 0;
  const hasSlider = sliderImages.length > 0;
  const hasMultipleSlides = sliderImages.length > 1;

  const goToSlide = React.useCallback((index: number, animated = true) => {
    if (!hasMultipleSlides) return;
    const nextIndex = ((index % sliderImages.length) + sliderImages.length) % sliderImages.length;
    activeIndexRef.current = nextIndex;
    setActiveIndex(nextIndex);
    listRef.current?.scrollToOffset({ offset: nextIndex * BANNER_WIDTH, animated });
  }, [hasMultipleSlides, sliderImages.length]);

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / BANNER_WIDTH);
    activeIndexRef.current = index;
    setActiveIndex(index);
  };

  React.useEffect(() => {
    activeIndexRef.current = 0;
    setActiveIndex(0);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [sliderImages.join('|')]);

  React.useEffect(() => {
    if (!hasMultipleSlides) return undefined;

    const timer = setInterval(() => {
      goToSlide(activeIndexRef.current + 1);
    }, AUTO_PLAY_MS);

    return () => clearInterval(timer);
  }, [goToSlide, hasMultipleSlides, sliderImages.length]);

  const renderTextOverlay = (withImageBackground: boolean) => (
    <>
      {withImageBackground ? <View style={styles.bannerImageOverlay} /> : null}
      <View style={styles.bannerContent}>
        <View style={styles.bannerTextBlock}>
          <View style={[styles.bannerTag, withImageBackground && styles.bannerTagOnImage]}>
            <Text style={[styles.bannerTagText, withImageBackground && styles.bannerTextOnImage]}>
              {banner.tag}
            </Text>
          </View>
          <Text style={[styles.bannerTitle, withImageBackground && styles.bannerTextOnImage]}>
            {banner.title}
          </Text>
          <Text style={[styles.bannerSubtitle, withImageBackground && styles.bannerSubtextOnImage]}>
            {banner.subtitle}
          </Text>
        </View>
        <View style={styles.bannerAction}>
          <Text style={styles.bannerActionText}>{banner.discount}%</Text>
          <Text style={styles.bannerActionLabel}>{banner.discountLabel}</Text>
        </View>
      </View>
    </>
  );

  const renderSlide = ({ item: url }: { item: string }) => (
    <Pressable
      style={[styles.bannerSlide, { width: BANNER_WIDTH }]}
      onPress={onPress}>
      {showImageOnlyBanner ? (
        <Image source={{ uri: url }} style={styles.slideImage} contentFit="cover" />
      ) : (
        <>
          <Image source={{ uri: url }} style={styles.bannerImage} contentFit="cover" />
          {renderTextOverlay(true)}
        </>
      )}
    </Pressable>
  );

  return (
    <View style={style}>
      <View
        style={[
          styles.bannerCard,
          showImageOnlyBanner && styles.bannerCardImageOnly,
          { width: BANNER_WIDTH },
        ]}>
        {hasSlider ? (
          <>
            <FlatList
              ref={listRef}
              data={sliderImages}
              keyExtractor={(url, index) => `${url}-${index}`}
              renderItem={renderSlide}
              horizontal
              pagingEnabled
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={16}
              onMomentumScrollEnd={handleScrollEnd}
              onScrollEndDrag={handleScrollEnd}
              snapToInterval={BANNER_WIDTH}
              snapToAlignment="start"
              decelerationRate="fast"
              disableIntervalMomentum
              bounces={false}
              overScrollMode="never"
              getItemLayout={(_, index) => ({
                length: BANNER_WIDTH,
                offset: BANNER_WIDTH * index,
                index,
              })}
              style={styles.slider}
            />
            {hasMultipleSlides && (
              <View style={styles.dotsRow} pointerEvents="none">
                {sliderImages.map((url, index) => (
                  <View
                    key={`${url}-${index}`}
                    style={[styles.dot, index === activeIndex && styles.dotActive]}
                  />
                ))}
              </View>
            )}
          </>
        ) : (
          <Pressable
            style={styles.fallbackBanner}
            onPress={onPress}>
            <AppGradient variant="light" />
            {!showImageOnlyBanner && renderTextOverlay(false)}
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bannerCard: {
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: AppTheme.borderLight,
    minHeight: 130,
    alignSelf: 'center',
  },
  bannerCardImageOnly: {
    minHeight: BANNER_HEIGHT,
  },
  slider: {
    width: BANNER_WIDTH,
    height: BANNER_HEIGHT,
  },
  bannerSlide: {
    height: BANNER_HEIGHT,
    position: 'relative',
    overflow: 'hidden',
  },
  slideImage: {
    width: '100%',
    height: '100%',
    backgroundColor: AppTheme.surfaceMuted,
  },
  fallbackBanner: {
    minHeight: 130,
    overflow: 'hidden',
  },
  bannerImage: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: AppTheme.surfaceMuted,
  },
  bannerImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  bannerContent: {
    flexDirection: 'row',
    padding: 20,
    alignItems: 'center',
    zIndex: 1,
    minHeight: 130,
  },
  bannerTextBlock: {
    flex: 1,
  },
  bannerTag: {
    alignSelf: 'flex-start',
    backgroundColor: AppTheme.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 10,
  },
  bannerTagOnImage: {
    backgroundColor: AppTheme.accent,
  },
  bannerTagText: {
    fontSize: Typography.xs,
    fontWeight: '800',
    color: AppTheme.primaryDeep,
    letterSpacing: 0.5,
  },
  bannerTitle: {
    fontSize: Typography.xxl,
    fontWeight: '800',
    color: AppTheme.primaryDeep,
  },
  bannerSubtitle: {
    marginTop: 6,
    fontSize: Typography.sm,
    fontWeight: '500',
    color: AppTheme.textSecondary,
  },
  bannerTextOnImage: {
    color: '#FFFFFF',
  },
  bannerSubtextOnImage: {
    color: 'rgba(255,255,255,0.9)',
  },
  bannerAction: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppTheme.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginLeft: 16,
    minWidth: 64,
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  bannerActionText: {
    fontSize: Typography.display,
    fontWeight: '800',
    color: '#D97706',
    lineHeight: 30,
  },
  bannerActionLabel: {
    fontSize: Typography.xs,
    fontWeight: '700',
    color: AppTheme.textSecondary,
    letterSpacing: 1,
  },
  dotsRow: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    zIndex: 2,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  dotActive: {
    backgroundColor: '#FFFFFF',
    width: 18,
  },
});
