import type { Plugin } from 'chart.js'

import type { ChartTheme } from './chart-theme'

const GAP = 4

/** Число над каждым столбцом. Подходит, когда столбцов мало. */
export const createValueLabels = ({ muted, font }: ChartTheme): Plugin<'bar'> => ({
  id: 'value-labels',
  afterDatasetsDraw(chart) {
    const { ctx, data } = chart
    ctx.save()
    ctx.fillStyle = muted
    ctx.font = `13px ${font}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    chart.getDatasetMeta(0).data.forEach(({ x, y }, index) => {
      ctx.fillText(String(data.datasets[0]?.data[index] ?? ''), x, y - GAP)
    })
    ctx.restore()
  },
})
