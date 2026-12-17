/**
 * The React fixture host for the design-system quality gates (`apui-gates`).
 * The gate runner bundles this entry into the fixture page; it registers the
 * components by their manifest name.
 */
import type { ComponentProps } from 'react';
import { registerReactHost } from '@artisanpack-ui/testing/react-host';
import { ImageGallery } from '../src/components/data/ImageGallery/ImageGallery';
import { ImageSlider } from '../src/components/data/ImageSlider/ImageSlider';

import { Table } from '../src/components/data/Table/Table';
import { Button } from '../src/components/form/Button/Button';
import { Checkbox } from '../src/components/form/Checkbox/Checkbox';
import { Input } from '../src/components/form/Input/Input';
import { Select } from '../src/components/form/Select/Select';
import { Combobox } from '../src/components/form/Combobox/Combobox';
import { DatePicker } from '../src/components/form/DatePicker/DatePicker';
import { Textarea } from '../src/components/form/Textarea/Textarea';
import { Password } from '../src/components/form/Password/Password';
import { Pin } from '../src/components/form/Pin/Pin';
import { Range } from '../src/components/form/Range/Range';
import { Toggle } from '../src/components/form/Toggle/Toggle';
import { Fieldset } from '../src/components/form/Fieldset/Fieldset';
import { Form } from '../src/components/form/Form/Form';
import { ValidationSummary } from '../src/components/form/ValidationSummary/ValidationSummary';
import { RadioGroup } from '../src/components/form/RadioGroup/RadioGroup';
import { CheckboxGroup } from '../src/components/form/CheckboxGroup/CheckboxGroup';
import { Rating } from '../src/components/form/Rating/Rating';
import { ColorPicker } from '../src/components/form/ColorPicker/ColorPicker';
import { File } from '../src/components/form/File/File';
import { Signature } from '../src/components/form/Signature/Signature';
import { RichTextEditor } from '../src/components/form/RichTextEditor/RichTextEditor';
import { CodeEditor } from '../src/components/form/CodeEditor/CodeEditor';
import { Toast } from '../src/components/feedback/Toast/Toast';
import { Alert } from '../src/components/feedback/Alert/Alert';
import { Loading } from '../src/components/feedback/Loading/Loading';
import { Skeleton } from '../src/components/feedback/Skeleton/Skeleton';
import { EmptyState } from '../src/components/feedback/EmptyState/EmptyState';
import { ErrorState } from '../src/components/feedback/ErrorState/ErrorState';
import { Announcer } from '../src/components/feedback/Announcer/Announcer';
import { Progress } from '../src/components/data/Progress/Progress';
import { ProgressRadial } from '../src/components/data/ProgressRadial/ProgressRadial';
import { Card } from '../src/components/layout/Card/Card';
import { Dialog } from '../src/components/layout/Dialog/Dialog';
import { DropdownMenu } from '../src/components/layout/DropdownMenu/DropdownMenu';
import { Drawer } from '../src/components/layout/Drawer/Drawer';
import { Popover } from '../src/components/layout/Popover/Popover';
import { Tooltip } from '../src/components/utility/Tooltip/Tooltip';
import { Tabs } from '../src/components/layout/Tabs/Tabs';
import { Menu } from '../src/components/navigation/Menu/Menu';
import { Navbar } from '../src/components/navigation/Navbar/Navbar';
import { Breadcrumbs } from '../src/components/navigation/Breadcrumbs/Breadcrumbs';
import { Link } from '../src/components/navigation/Link/Link';
import { Pagination } from '../src/components/navigation/Pagination/Pagination';
import { Steps } from '../src/components/navigation/Steps/Steps';
import { Spotlight } from '../src/components/navigation/Spotlight/Spotlight';
import { GlobalBar } from '../src/components/navigation/GlobalBar/GlobalBar';
import { Accordion } from '../src/components/layout/Accordion/Accordion';
import { AppShell } from '../src/components/layout/AppShell/AppShell';
import { ReportShell } from '../src/components/layout/ReportShell/ReportShell';
import { Collapse } from '../src/components/layout/Collapse/Collapse';
import { Divider } from '../src/components/layout/Divider/Divider';
import { Grid } from '../src/components/layout/Grid/Grid';
import { PageHeader } from '../src/components/layout/PageHeader/PageHeader';
import { Stack } from '../src/components/layout/Stack/Stack';

import { Avatar } from '../src/components/data/Avatar/Avatar';
import { Badge } from '../src/components/data/Badge/Badge';
import { Heading } from '../src/components/layout/Heading/Heading';
import { ListItem } from '../src/components/layout/ListItem/ListItem';
import { Text } from '../src/components/layout/Text/Text';
import { UserMenu } from '../src/components/layout/UserMenu/UserMenu';
import { Stat } from '../src/components/data/Stat/Stat';
import { KpiCard } from '../src/components/data/KpiCard/KpiCard';
import { Sparkline } from '../src/components/data/Sparkline/Sparkline';
import { Timeline } from '../src/components/data/Timeline/Timeline';
import { Diff } from '../src/components/data/Diff/Diff';
import { Chart } from '../src/components/data/Chart/Chart';
import { FunnelChart } from '../src/components/data/FunnelChart/FunnelChart';
import { GeoMap } from '../src/components/data/GeoMap/GeoMap';
import { Calendar } from '../src/components/data/Calendar/Calendar';
import { Carousel } from '../src/components/data/Carousel/Carousel';
import { Code } from '../src/components/data/Code/Code';
import { Icon } from '../src/components/utility/Icon/Icon';
import { ThemeToggle } from '../src/components/utility/ThemeToggle/ThemeToggle';
import { Markdown } from '../src/components/utility/Markdown/Markdown';
import { Kbd } from '../src/components/utility/Kbd/Kbd';
import { Swap } from '../src/components/utility/Swap/Swap';
import { Clipboard } from '../src/components/utility/Clipboard/Clipboard';
import { WidgetFrame } from '../src/components/layout/WidgetFrame/WidgetFrame';
import { SummaryCallout } from '../src/components/data/SummaryCallout/SummaryCallout';
import { LiveIndicator } from '../src/components/feedback/LiveIndicator/LiveIndicator';
import { SaveStatus } from '../src/components/feedback/SaveStatus/SaveStatus';
import { Outline } from '../src/components/navigation/Outline/Outline';
import { SegmentedControl } from '../src/components/form/SegmentedControl/SegmentedControl';
import { EventLog } from '../src/components/data/EventLog/EventLog';
import { RestrictedValue } from '../src/components/feedback/RestrictedValue/RestrictedValue';
import { LockedField } from '../src/components/form/LockedField/LockedField';
import { TruncateMiddle } from '../src/components/utility/TruncateMiddle/TruncateMiddle';
import { ConditionBuilder } from '../src/components/form/ConditionBuilder/ConditionBuilder';
import { FilterChip } from '../src/components/form/FilterChip/FilterChip';
import { DashboardGrid } from '../src/components/layout/DashboardGrid/DashboardGrid';
import { DashboardWidget } from '../src/components/layout/DashboardWidget/DashboardWidget';
/**
 * The Announcer with its regions in place (#158). It portals them to the end
 * of `document.body` by default, out of the case element the gate looks in;
 * the manifest renders them with the page.
 */
function InPlaceAnnouncer(props: ComponentProps<typeof Announcer>) {
  return <Announcer {...props} portal={false} />;
}

registerReactHost({
  ConditionBuilder,
  FilterChip,
  DashboardGrid,
  DashboardWidget,
  WidgetFrame,
  SummaryCallout,
  LiveIndicator,
  SaveStatus,
  EventLog,
  RestrictedValue,
  LockedField,
  TruncateMiddle,
  Avatar,
  Badge,
  Heading,
  ListItem,
  Text,
  UserMenu,
  ImageGallery,
  ImageSlider,
  Table,
  Button,
  Card,
  Checkbox,
  Dialog,
  DropdownMenu,
  Drawer,
  Popover,
  Tooltip,
  Tabs,
  Menu,
  Navbar,
  Breadcrumbs,
  Outline,
  Link,
  Pagination,
  Steps,
  Input,
  Select,
  Combobox,
  DatePicker,
  Toast,
  Alert,
  Loading,
  Progress,
  ProgressRadial,
  Skeleton,
  EmptyState,
  ErrorState,
  Announcer: InPlaceAnnouncer,
  Textarea,
  Password,
  Pin,
  Range,
  Toggle,
  Fieldset,
  Form,
  ValidationSummary,
  RadioGroup,
  SegmentedControl,
  CheckboxGroup,
  Rating,
  ColorPicker,
  File,
  Spotlight,
  GlobalBar,
  Signature,
  RichTextEditor,
  CodeEditor,
  Accordion,
  AppShell,
  ReportShell,
  Collapse,
  Divider,
  Grid,
  PageHeader,
  Stack,
  Stat,
  KpiCard,
  Sparkline,
  Timeline,
  Diff,
  Chart,
  FunnelChart,
  GeoMap,
  Calendar,
  Carousel,
  Code,
  Icon,
  ThemeToggle,
  Markdown,
  Kbd,
  Swap,
  Clipboard,
});
