/**
 * @module data
 *
 * Data display component exports for the ArtisanPack UI React library.
 * Includes avatars, badges, calendars, carousels, charts, code blocks,
 * diffs, progress bars, sparklines, stats, tables, and timelines.
 */

export { Avatar, AvatarGroup, avatarColor, avatarInitials } from './Avatar/Avatar';
export type {
  AvatarProps,
  AvatarGroupProps,
  AvatarGroupItem,
  AvatarColor,
  AvatarSize,
  AvatarShape,
  AvatarStatus,
  AvatarPart,
} from './Avatar/Avatar';

export { Badge } from './Badge/Badge';
export type { BadgeProps, BadgeVariant, BadgeColor, BadgeSize, BadgePart } from './Badge/Badge';

export { Progress } from './Progress/Progress';
export type { ProgressProps, ProgressSize, ProgressColor, ProgressPart } from './Progress/Progress';

export { ProgressRadial } from './ProgressRadial/ProgressRadial';
export type { ProgressRadialProps, ProgressRadialPart } from './ProgressRadial/ProgressRadial';

export { Stat } from './Stat/Stat';
export type {
  StatProps,
  StatColor,
  StatPart,
  StatSize,
  StatTrend,
  StatSentiment,
  StatDeltaState,
} from './Stat/Stat';
export { formatNumber, formatDelta, formatShare } from '@artisanpack-ui/behavior';
export type {
  NumberFormatOptions,
  NumberStyle,
  NumberNotation,
  NumberStrings,
  DeltaFormatOptions,
  FormattedDelta,
  DeltaTrend,
  DeltaSentiment,
  DeltaState,
  ShareFormatOptions,
  FormattedShare,
  SampleSize,
} from '@artisanpack-ui/behavior';

export { KpiCard } from './KpiCard/KpiCard';
export type { KpiCardProps, KpiCardPart, KpiCardStat, KpiCardTarget } from './KpiCard/KpiCard';

export { SummaryCallout } from './SummaryCallout/SummaryCallout';
export type {
  SummaryCalloutProps,
  SummaryCalloutVariant,
  SummaryCalloutState,
  SummaryCalloutPart,
} from './SummaryCallout/SummaryCallout';

export { Timeline, TimelineItem, groupTimelineSessions } from './Timeline/Timeline';
export type {
  TimelineProps,
  TimelineItemProps,
  TimelineItemData,
  TimelineColor,
  TimelinePart,
  TimelineVariant,
  TimelineHeadingLevel,
  TimelineDay,
  TimelineDevice,
  TimelineSession,
  TimelineSessionEvent,
  TimelineSessionInput,
  TimelineSessionOptions,
} from './Timeline/Timeline';

export { EventLog, eventLogStrings } from './EventLog/EventLog';
export type {
  EventLogProps,
  EventLogPart,
  EventLogEntry,
  EventLogStrings,
} from './EventLog/EventLog';

export { Code } from './Code/Code';
export type { CodeProps, CodePart } from './Code/Code';

export { Diff } from './Diff/Diff';
export type { DiffProps, DiffPart, DiffView } from './Diff/Diff';

export { Carousel } from './Carousel/Carousel';
export type { CarouselProps, CarouselSlide, CarouselPart } from './Carousel/Carousel';

export { Table, tableValue } from './Table/Table';
export type {
  TableProps,
  TableColumn,
  TableHeader,
  TableKey,
  TablePart,
  TableSort,
  TableSortConfig,
  TableSurface,
} from './Table/Table';

export { Calendar } from './Calendar/Calendar';
export type {
  CalendarProps,
  CalendarEvent,
  CalendarColor,
  CalendarLabels,
  CalendarPart,
  CalendarView,
} from './Calendar/Calendar';

export { Sparkline } from './Sparkline/Sparkline';
export type { SparklineProps, SparklinePart, SparklineVariant } from './Sparkline/Sparkline';

export { Chart, chartStrings } from './Chart/Chart';
export type {
  ChartProps,
  ChartSeries,
  ChartType,
  ChartPart,
  ChartNotation,
  ChartOrientation,
  ChartAt,
  ChartAnnotationInput,
  ChartAnomalyInput,
  ChartRangeInput,
  ChartThresholdInput,
  ChartBandInput,
  ChartExpected,
  ChartStrings,
  ChartAnnotationSelect,
  ChartAnomalySelect,
  ChartMarkSelect,
} from './Chart/Chart';

export { FunnelChart, funnelChartStrings } from './FunnelChart/FunnelChart';
export { GeoMap, geoMapStrings } from './GeoMap/GeoMap';
export type {
  GeoMapProps,
  GeoMapPart,
  GeoMapTileSelect,
  GeoMapDatum,
  GeoMapLayout,
  GeoMapState,
  GeoMapStrings,
  GeoTileInput,
} from './GeoMap/GeoMap';
export type {
  FunnelChartProps,
  FunnelChartPart,
  FunnelChartStrings,
  FunnelGroupInput,
  FunnelGroupSelect,
  FunnelLayout,
  FunnelStepInput,
  FunnelStepSelect,
} from './FunnelChart/FunnelChart';

export { ImageGallery } from './ImageGallery/ImageGallery';
export type {
  ImageGalleryProps,
  ImageGalleryImage,
  ImageGalleryPart,
} from './ImageGallery/ImageGallery';

export { ImageSlider } from './ImageSlider/ImageSlider';
export type {
  ImageSliderProps,
  ImageSliderImage,
  ImageSliderPart,
} from './ImageSlider/ImageSlider';
