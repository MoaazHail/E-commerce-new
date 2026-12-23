import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexGrid,
  ApexLegend,
  ApexNonAxisChartSeries,
  ApexPlotOptions,
  ApexStroke,
  ApexTooltip,
  ApexXAxis,
  ApexYAxis,
} from 'ng-apexcharts';
import { AnalyticsOverview } from '../../../lib/types/analytics';

/** Everything an <apx-chart> of the overview needs (one object per chart). */
export interface ChartConfig {
  series: ApexAxisChartSeries | ApexNonAxisChartSeries;
  chart: ApexChart;
  xaxis?: ApexXAxis;
  yaxis?: ApexYAxis;
  colors: string[];
  stroke?: ApexStroke;
  fill?: ApexFill;
  dataLabels: ApexDataLabels;
  tooltip?: ApexTooltip;
  labels?: string[];
  legend?: ApexLegend;
  plotOptions?: ApexPlotOptions;
  grid?: ApexGrid;
}

export type TrendMetric = 'revenue' | 'orders';

interface ChartContext {
  t: (key: string) => string;
  money: (value: number) => string;
  locale: string;
  rtl: boolean;
}

/** Chart colors (validated categorical slots + reserved status colors). */
export const CHART_COLORS = {
  revenue: '#2a78d6',
  orders: '#6250d6',
  delivered: '#198754',
  processing: '#eda100',
  category: '#1baf7a',
};

const TEXT_MUTED = '#6c757d';
const GRID = '#eef0f2';
const FONT = 'inherit';

const baseChart = (type: ApexChart['type'], height: number): ApexChart => ({
  type,
  height,
  fontFamily: FONT,
  toolbar: { show: false },
  zoom: { enabled: false },
  animations: { enabled: true, speed: 350 },
  parentHeightOffset: 0,
});

const axisLabels = { style: { colors: TEXT_MUTED, fontSize: '12px' } };

/** "2026-11-28" -> "28 Nov", "2026-11" -> "Nov 26" in the active language. */
const bucketLabel = (key: string, monthly: boolean, locale: string) => {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d || 1);
  return date.toLocaleDateString(locale, monthly ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' });
};

const compact = (value: number, locale: string) =>
  new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);

/** Revenue (area) or orders (columns) over time: one measure, one axis. */
export function trendChart(data: AnalyticsOverview, metric: TrendMetric, ctx: ChartContext): ChartConfig {
  const monthly = data.granularity === 'month';
  const isRevenue = metric === 'revenue';
  const color = isRevenue ? CHART_COLORS.revenue : CHART_COLORS.orders;

  return {
    series: [
      {
        name: ctx.t(isRevenue ? 'dashboard.overview.revenue' : 'dashboard.overview.ordersCard'),
        data: data.series.map((point) => point[metric]),
      },
    ],
    chart: baseChart(isRevenue ? 'area' : 'bar', 320),
    colors: [color],
    stroke: isRevenue ? { width: 2, curve: 'smooth' } : { width: 0 },
    fill: isRevenue
      ? { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.28, opacityTo: 0.02, stops: [0, 95] } }
      : { opacity: 1 },
    plotOptions: { bar: { borderRadius: 4, borderRadiusApplication: 'end', columnWidth: data.series.length > 20 ? '70%' : '45%' } },
    dataLabels: { enabled: false },
    grid: { borderColor: GRID, strokeDashArray: 4, padding: { left: 8, right: 8 } },
    xaxis: {
      categories: data.series.map((point) => bucketLabel(point.date, monthly, ctx.locale)),
      labels: { ...axisLabels, rotate: 0, hideOverlappingLabels: true },
      tickAmount: Math.min(data.series.length, monthly ? 12 : 8),
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
    },
    yaxis: {
      opposite: ctx.rtl,
      min: 0,
      forceNiceScale: true,
      labels: {
        ...axisLabels,
        formatter: (value: number) => (isRevenue ? compact(value, ctx.locale) : String(Math.round(value))),
      },
    },
    tooltip: {
      shared: true,
      intersect: false,
      y: { formatter: (value: number) => (isRevenue ? ctx.money(value) : String(value)) },
    },
  };
}

/** Processing vs delivered orders (donut, status colors + labels). */
export function statusChart(data: AnalyticsOverview, ctx: ChartContext): ChartConfig {
  const total = data.status.delivered + data.status.processing;
  return {
    series: [data.status.delivered, data.status.processing],
    labels: [ctx.t('orders.status.completed'), ctx.t('orders.status.processing')],
    chart: baseChart('donut', 260),
    colors: [CHART_COLORS.delivered, CHART_COLORS.processing],
    stroke: { width: 2, colors: ['#ffffff'] },
    dataLabels: { enabled: false },
    legend: { show: false },
    tooltip: { y: { formatter: (value: number) => `${value} (${total ? Math.round((value / total) * 100) : 0}%)` } },
    plotOptions: {
      pie: {
        expandOnClick: false,
        donut: {
          size: '72%',
          labels: {
            show: true,
            name: { show: true, fontSize: '13px', color: TEXT_MUTED, offsetY: 18 },
            value: { show: true, fontSize: '26px', fontWeight: 700, offsetY: -14 },
            total: {
              show: true,
              showAlways: true,
              label: ctx.t('dashboard.overview.ordersCard'),
              color: TEXT_MUTED,
              formatter: () => String(total),
            },
          },
        },
      },
    },
  };
}

/** Revenue per category: one measure, horizontal bars sorted by size. */
export function categoryChart(data: AnalyticsOverview, ctx: ChartContext): ChartConfig {
  const rows = data.categories;
  const label = (name: string) =>
    name === 'other' ? ctx.t('dashboard.overview.otherCategories') : name.charAt(0).toUpperCase() + name.slice(1);

  return {
    series: [{ name: ctx.t('dashboard.overview.revenue'), data: rows.map((c) => c.revenue) }],
    chart: baseChart('bar', Math.max(180, rows.length * 46 + 40)),
    colors: [CHART_COLORS.category],
    plotOptions: { bar: { horizontal: true, borderRadius: 4, borderRadiusApplication: 'end', barHeight: '58%' } },
    dataLabels: { enabled: false },
    grid: { borderColor: GRID, strokeDashArray: 4, xaxis: { lines: { show: true } }, yaxis: { lines: { show: false } } },
    xaxis: {
      categories: rows.map((c) => label(c.name)),
      labels: { ...axisLabels, formatter: (value: string) => compact(Number(value), ctx.locale) },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: { opposite: ctx.rtl, labels: { ...axisLabels, maxWidth: 130 } },
    tooltip: { y: { formatter: (value: number) => ctx.money(value) } },
  };
}
