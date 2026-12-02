import { StyleSheet } from 'react-native'
import { LIST_ROW_PADDING } from '../../components/list/ListGroup'
import { radii, spacing, type } from '../../theme/mobile-theme'
import { themedStyleSheet } from '../../theme/themed-styles'

// The dataviz spec: bars at most 24 pt wide, 4 pt rounded tips, a 2 pt gap between neighbours.
const BAR_MAX_WIDTH = 24
const BAR_GAP = 2
export const UIKA_CHART_HEIGHT = 96

export const uikaUsageStylesSheet = themedStyleSheet((colors) => ({
  balance: {
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    paddingHorizontal: LIST_ROW_PADDING
  },
  balanceLabel: { ...type.rowSubtitle, color: colors.textSecondary },
  // Proportional figures: tabular digits look loose at this size.
  balanceValue: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: colors.textPrimary
  },
  balanceAccount: { ...type.rowSubtitle, color: colors.textMuted },
  statRow: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.separator
  },
  statCell: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: 2,
    paddingTop: 11,
    paddingBottom: 10,
    paddingHorizontal: spacing.xs
  },
  statDivided: { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: colors.separator },
  statValue: { fontSize: 18, lineHeight: 23, fontWeight: '600', color: colors.textPrimary },
  statLabel: { ...type.meta, color: colors.textSecondary, textAlign: 'center' },
  note: {
    ...type.footnote,
    color: colors.textMuted,
    marginTop: spacing.sm,
    paddingHorizontal: LIST_ROW_PADDING
  },
  warning: { color: colors.statusAmberText },
  chart: { paddingTop: spacing.md, paddingBottom: spacing.sm, paddingHorizontal: LIST_ROW_PADDING },
  chartCaption: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  chartCaptionValue: { ...type.rowTitle, fontWeight: '600', color: colors.textPrimary },
  chartCaptionDetail: { ...type.meta, flexShrink: 1, color: colors.textSecondary },
  chartPeak: { ...type.meta, color: colors.textMuted, marginTop: spacing.sm },
  plot: {
    height: UIKA_CHART_HEIGHT,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: BAR_GAP,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.separator
  },
  // The whole column takes the tap, so a thin bar is still easy to hit.
  barSlot: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  bar: {
    width: '100%',
    maxWidth: BAR_MAX_WIDTH,
    borderTopLeftRadius: radii.mark,
    borderTopRightRadius: radii.mark,
    backgroundColor: colors.accentBlue
  },
  barEmpty: { height: 2, backgroundColor: colors.translucentFill },
  axis: { flexDirection: 'row', gap: BAR_GAP, marginTop: spacing.xs },
  axisSlot: { flex: 1, alignItems: 'center' },
  axisDot: { width: 4, height: 4, borderRadius: radii.pill, backgroundColor: colors.textPrimary },
  axisLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
  axisLabel: { ...type.meta, color: colors.textMuted },
  share: { marginTop: spacing.xs, marginBottom: 2 }
}))
