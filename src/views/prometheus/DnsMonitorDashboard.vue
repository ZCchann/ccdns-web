<template>
  <div class="dns-dashboard">
    <h1 class="dashboard-title">DNS 监控仪表盘</h1>

    <!-- 时间范围选择器 -->
    <div class="time-controls">
      <select v-model="timeRange" @change="refreshAllCharts">
        <option value="5m">最近 5 分钟</option>
        <option value="15m">最近 15 分钟</option>
        <option value="1h">最近 1 小时</option>
        <option value="6h">最近 6 小时</option>
        <option value="24h">最近 24 小时</option>
      </select>
      <button @click="refreshAllCharts" :disabled="loading">
        {{ loading ? '刷新中...' : '刷新数据' }}
      </button>
      <button @click="toggleAutoRefresh" :class="{ active: autoRefresh }">
        {{ autoRefresh ? '停止自动刷新' : '开启自动刷新' }}
      </button>
      <span v-if="lastUpdate" class="last-update">
        最后更新: {{ lastUpdate }}
      </span>
    </div>

    <!-- 错误提示 -->
    <div v-if="globalError" class="global-error">
      {{ globalError }}
    </div>

    <!-- 指标卡片网格 -->
    <div class="metrics-grid">
      <!-- 1. DNS 查询速率 -->
      <div class="metric-card">
        <div class="card-header">
          <h3>DNS 查询速率 (QPS)</h3>
          <span class="metric-value" v-if="currentValues.queryRate !== null">
            {{ formatNumber(currentValues.queryRate) }} queries/s
          </span>
        </div>
        <div v-if="errors.queryRate" class="error">{{ errors.queryRate }}</div>
        <v-chart
            v-else
            :option="charts.queryRate"
            :autoresize="true"
            style="height: 250px; width: 100%"
        />
      </div>

      <!-- 2. DNS QPS -->
      <div class="metric-card">
        <div class="card-header">
          <h3>DNS QPS (实时)</h3>
          <span class="metric-value" v-if="currentValues.dnsQps !== null">
            {{ formatNumber(currentValues.dnsQps) }} QPS
          </span>
        </div>
        <div v-if="errors.dnsQps" class="error">{{ errors.dnsQps }}</div>
        <v-chart
            v-else
            :option="charts.dnsQps"
            :autoresize="true"
            style="height: 250px; width: 100%"
        />
      </div>

      <!-- 3. 上游延迟 -->
      <div class="metric-card">
        <div class="card-header">
          <h3>上游服务器延迟</h3>
          <span class="metric-value" v-if="currentValues.upstreamLatency !== null">
            {{ formatNumber(currentValues.upstreamLatency) }} ms
          </span>
        </div>
        <div v-if="errors.upstreamLatency" class="error">{{ errors.upstreamLatency }}</div>
        <v-chart
            v-else
            :option="charts.upstreamLatency"
            :autoresize="true"
            style="height: 250px; width: 100%"
        />
      </div>

      <!-- 4. 查询处理时间 -->
      <div class="metric-card">
        <div class="card-header">
          <h3>查询处理时间</h3>
          <span class="metric-value" v-if="currentValues.queryDuration !== null">
            {{ formatNumber(currentValues.queryDuration) }} ms
          </span>
        </div>
        <div v-if="errors.queryDuration" class="error">{{ errors.queryDuration }}</div>
        <v-chart
            v-else
            :option="charts.queryDuration"
            :autoresize="true"
            style="height: 250px; width: 100%"
        />
      </div>

      <!-- 5. 缓存命中率 -->
      <div class="metric-card full-width">
        <div class="card-header">
          <h3>缓存命中率</h3>
          <span class="metric-value" v-if="currentValues.cacheHitRate !== null">
            {{ currentValues.cacheHitRate.toFixed(2) }}%
          </span>
        </div>
        <div v-if="errors.cacheHitRate" class="error">{{ errors.cacheHitRate }}</div>
        <v-chart
            v-else
            :option="charts.cacheHitRate"
            :autoresize="true"
            style="height: 250px; width: 100%"
        />
      </div>

      <!-- CPU 使用率 -->
      <div class="metric-card">
        <div class="card-header">
          <h3>CPU 使用率</h3>
          <div class="metric-value" v-if="currentValues.cpuUsage.length">
            <div v-for="item in currentValues.cpuUsage" :key="item.instance">
              {{ item.instance }}: {{ item.value.toFixed(2) }}%
            </div>
          </div>
        </div>
        <div v-if="errors.cpuUsage" class="error">{{ errors.cpuUsage }}</div>
        <v-chart
            v-else
            :option="charts.cpuUsage"
            :autoresize="true"
            style="height: 250px; width: 100%"
        />
      </div>

      <!-- 内存使用率 -->
      <div class="metric-card">
        <div class="card-header">
          <h3>内存使用率</h3>
          <div class="metric-value" v-if="currentValues.memoryUsage.length">
            <div v-for="item in currentValues.memoryUsage" :key="item.instance">
              {{ item.instance }}: {{ item.value.toFixed(2) }}%
            </div>
          </div>
        </div>
        <div v-if="errors.memoryUsage" class="error">{{ errors.memoryUsage }}</div>
        <v-chart
            v-else
            :option="charts.memoryUsage"
            :autoresize="true"
            style="height: 250px; width: 100%"
        />
      </div>

      <!-- 上游 1分钟转发统计 -->
      <div class="metric-card">
        <div class="card-header">
          <h3>1 分钟上游转发统计</h3>
        </div>

        <div v-if="errors.upstreamList" class="error">
          {{ errors.upstreamList }}
        </div>

        <div v-else class="upstream-list">
          <div
              v-for="item in currentValues.upstreamList"
              :key="item.server"
              class="upstream-item"
          >
            <span class="upstream-name">{{ item.server }}</span>
            <span class="upstream-value">
        {{ formatNumber(item.value) }}
      </span>
          </div>
        </div>
      </div>

      <!-- 上游 1分钟转发趋势 -->
      <div class="metric-card full-width">
        <div class="card-header">
          <h3>上游 1 分钟转发趋势</h3>
        </div>

        <v-chart
            :option="charts.upstreamTrend"
            :autoresize="true"
            style="height: 320px; width: 100%"
        />
      </div>

    </div>
  </div>
</template>

<script>
import {use} from 'echarts/core'
import {CanvasRenderer} from 'echarts/renderers'
import {LineChart} from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  MarkLineComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import prometheusService from '@/api/prometheus.js'


use([
  CanvasRenderer,
  LineChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  MarkLineComponent
])

export default {
  name: 'DnsMonitorDashboard',
  components: {VChart},

  data() {
    return {
      timeRange: '1h',
      loading: false,
      globalError: null,
      autoRefresh: false,
      refreshTimer: null,
      lastUpdate: null,

      // 当前值
      currentValues: {
        queryRate: null,
        dnsQps: null,
        upstreamLatency: null,
        queryDuration: null,
        cacheHitRate: null,
        cpuUsage: [],
        memoryUsage: [],
        upstreamList: null
      },

      // 图表配置
      charts: {
        queryRate: {},
        dnsQps: {},
        upstreamLatency: {},
        queryDuration: {},
        cacheHitRate: {},
        cpuUsage: {},
        memoryUsage: {},
        upstreamTrend: {}
      },

      // 错误信息
      errors: {
        queryRate: null,
        dnsQps: null,
        upstreamLatency: null,
        queryDuration: null,
        cacheHitRate: null,
        cpuUsage: null,
        memoryUsage: null,
        upstreamList: null
      }
    }
  },

  mounted() {
    this.refreshAllCharts()
  },

  beforeUnmount() {
    this.stopAutoRefresh()
  },

  methods: {
    async refreshAllCharts() {
      this.loading = true
      this.globalError = null

      // 重置错误
      Object.keys(this.errors).forEach(key => {
        this.errors[key] = null
      })

      const now = Math.floor(Date.now() / 1000)
      const ranges = {
        '5m': 300,
        '15m': 900,
        '1h': 3600,
        '6h': 21600,
        '24h': 86400
      }
      const start = now - ranges[this.timeRange]
      const step = this.getStep()

      try {
        await Promise.all([
          this.fetchQueryRate(start, now, step),
          this.fetchDnsQps(start, now, step),
          this.fetchUpstreamLatency(start, now, step),
          this.fetchQueryDuration(start, now, step),
          this.fetchCacheHitRate(start, now, step),
          this.fetchCpuUsage(start, now, step),
          this.fetchMemoryUsage(start, now, step),
          this.fetchUpstreamList(),
          this.fetchUpstreamTrend(start, now, step)
        ])

        this.lastUpdate = new Date().toLocaleTimeString()
      } catch (err) {
        this.globalError = '数据加载失败: ' + err.message
        console.error('刷新错误:', err)
      } finally {
        this.loading = false
      }
    },

    getStep() {
      const steps = {
        '5m': '5s',
        '15m': '15s',
        '1h': '30s',
        '6h': '2m',
        '24h': '5m'
      }
      return steps[this.timeRange]
    },

    async fetchQueryRate(start, end, step) {
      try {
        const query = 'sum(rate(dns_queries_by_protocol[1m]))'
        const results = await this.queryPrometheus(query, start, end, step)

        if (!results || results.length === 0) {
          this.errors.queryRate = '暂无数据,请检查 Prometheus 中是否有 dns_queries_by_protocol 指标'
          console.warn('Query returned no results:', query)
          return
        }

        const data = results[0].values.map(([timestamp, value]) => [
          timestamp * 1000,
          parseFloat(value)
        ])

        // 更新当前值
        if (data.length > 0) {
          this.currentValues.queryRate = data[data.length - 1][1]
        }

        this.charts.queryRate = this.createLineChart(
            data,
            'DNS 查询速率',
            'queries/s',
            '#5470c6'
        )
      } catch (err) {
        console.error('fetchQueryRate error:', err)
        this.errors.queryRate = '加载失败: ' + (err.response?.data?.error || err.message)
      }
    },

    async fetchDnsQps(start, end, step) {
      try {
        const query = 'dns_qps'
        const results = await this.queryPrometheus(query, start, end, step)

        if (!results || results.length === 0) {
          this.errors.dnsQps = '暂无数据,请检查 Prometheus 中是否有 dns_qps 指标'
          return
        }

        // 处理多个时间序列
        const series = results.map(result => {
          const label = this.formatMetricLabel(result.metric)
          return {
            name: label,
            type: 'line',
            smooth: true,
            symbol: 'none',
            data: result.values.map(([timestamp, value]) => [
              timestamp * 1000,
              parseFloat(value)
            ])
          }
        })

        // 更新当前值（取最后一个序列的最后一个值）
        if (series.length > 0 && series[0].data.length > 0) {
          this.currentValues.dnsQps = series.reduce((sum, s) => {
            return sum + s.data[s.data.length - 1][1]
          }, 0)
        }

        this.charts.dnsQps = this.createMultiLineChart(
            series,
            'DNS QPS',
            'QPS'
        )
      } catch (err) {
        console.error('fetchDnsQps error:', err)
        this.errors.dnsQps = '加载失败: ' + (err.response?.data?.error || err.message)
      }
    },

    async fetchUpstreamTrend(start, end, step) {
      try {
        const query = `
      floor(
          sum by (server)(
            increase(dns_upstream_queries{
              server!~"PrivateReverse|RR-AllFailed"
            }[1m])
          )
        )
    `

        const results = await this.queryPrometheus(query, start, end, step)

        if (!results || results.length === 0) {
          return
        }

        const series = results.map(result => {
          let server = result.metric.server || ''
          server = server.replace(/^RR-/, '')

          return {
            name: server,
            type: 'line',
            smooth: true,
            symbol: 'none',
            data: result.values.map(([t, v]) => [
              t * 1000,
              parseFloat(v)
            ])
          }
        })

        this.charts.upstreamTrend = this.createMultiLineChart(
            series,
            '上游 1分钟转发趋势',
            'queries'
        )

      } catch (err) {
        console.error('fetchUpstreamTrend error:', err)
      }
    },
    async fetchUpstreamList() {
      try {
        const query = `
      floor(
          sum by (server)(
            increase(dns_upstream_queries{
              server!~"PrivateReverse|RR-AllFailed"
            }[1m])
          )
        )
    `

        const now = Math.floor(Date.now() / 1000)
        const result = await prometheusService.query(query, now)

        if (!result || result.length === 0) {
          this.errors.upstreamList = '暂无数据'
          return
        }

        this.currentValues.upstreamList = result.map(item => {
          let server = item.metric.server || ''

          // 去掉 RR- 前缀
          server = server.replace(/^RR-/, '')

          return {
            server,
            value: parseFloat(item.value[1])
          }
        }).sort((a, b) => b.value - a.value) // 按次数排序
      } catch (err) {
        this.errors.upstreamList = '加载失败: ' + err.message
      }
    },
    async fetchUpstreamLatency(start, end, step) {
      try {
        const query = 'dns_upstream_latency_milliseconds'
        const results = await this.queryPrometheus(query, start, end, step)

        if (!results || results.length === 0) {
          this.errors.upstreamLatency = '暂无数据,请检查 Prometheus 中是否有 dns_upstream_latency_milliseconds 指标'
          return
        }

        const series = results.map(result => {
          const label = this.formatMetricLabel(result.metric)
          return {
            name: label,
            type: 'line',
            smooth: true,
            symbol: 'none',
            data: result.values.map(([timestamp, value]) => [
              timestamp * 1000,
              parseFloat(value)
            ])
          }
        })

        // 更新当前值（取平均值）
        if (series.length > 0) {
          const lastValues = series.map(s => s.data[s.data.length - 1][1])
          this.currentValues.upstreamLatency = lastValues.reduce((a, b) => a + b, 0) / lastValues.length
        }

        this.charts.upstreamLatency = this.createMultiLineChart(
            series,
            '上游延迟',
            'ms',
            {low: 50, high: 200}
        )
      } catch (err) {
        console.error('fetchUpstreamLatency error:', err)
        this.errors.upstreamLatency = '加载失败: ' + (err.response?.data?.error || err.message)
      }
    },

    async fetchQueryDuration(start, end, step) {
      try {
        const query = 'dns_query_duration_milliseconds'
        const results = await this.queryPrometheus(query, start, end, step)

        if (!results || results.length === 0) {
          this.errors.queryDuration = '暂无数据,请检查 Prometheus 中是否有 dns_query_duration_milliseconds 指标'
          return
        }

        const series = results.map(result => {
          const label = this.formatMetricLabel(result.metric)
          return {
            name: label,
            type: 'line',
            smooth: true,
            symbol: 'none',
            data: result.values.map(([timestamp, value]) => [
              timestamp * 1000,
              parseFloat(value)
            ])
          }
        })

        // 更新当前值
        if (series.length > 0) {
          const lastValues = series.map(s => s.data[s.data.length - 1][1])
          this.currentValues.queryDuration = lastValues.reduce((a, b) => a + b, 0) / lastValues.length
        }

        this.charts.queryDuration = this.createMultiLineChart(
            series,
            '查询处理时间',
            'ms',
            {low: 10, high: 100}
        )
      } catch (err) {
        console.error('fetchQueryDuration error:', err)
        this.errors.queryDuration = '加载失败: ' + (err.response?.data?.error || err.message)
      }
    },

    async fetchCacheHitRate(start, end, step) {
      try {
        const query = 'dns_cache_hit_rate'
        const results = await this.queryPrometheus(query, start, end, step)

        if (!results || results.length === 0) {
          this.errors.cacheHitRate = '暂无数据,请检查 Prometheus 中是否有 dns_cache_hit_rate 指标'
          return
        }

        const data = results[0].values.map(([timestamp, value]) => [
          timestamp * 1000,
          parseFloat(value)
        ])

        // 更新当前值
        if (data.length > 0) {
          this.currentValues.cacheHitRate = data[data.length - 1][1]
        }

        this.charts.cacheHitRate = this.createLineChart(
            data,
            '缓存命中率',
            '%',
            '#91cc75',
            {min: 0, max: 100, formatter: (value) => value.toFixed(1) + '%'}
        )
      } catch (err) {
        console.error('fetchCacheHitRate error:', err)
        this.errors.cacheHitRate = '加载失败: ' + (err.response?.data?.error || err.message)
      }
    },

    async queryPrometheus(query, start, end, step) {
      try {
        const results = await prometheusService.queryRange(query, start, end, step)

        if (!results) {
          console.warn('查询无结果:', query)
          return []
        }

        return results

      } catch (error) {
        console.error('Prometheus 查询失败:', error)
        console.error('Query:', query)
        console.error('Error details:', error.response?.data)
        throw error
      }
    },

    createLineChart(data, title, unit, color = '#5470c6', yAxisConfig = {}) {
      return {
        tooltip: {
          trigger: 'axis',
          axisPointer: {type: 'cross'},
          formatter: (params) => {
            const time = new Date(params[0].value[0]).toLocaleString()
            const value = params[0].value[1].toFixed(2)
            return `${time}<br/>${params[0].marker}${value} ${unit}`
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: '5%',
          containLabel: true
        },
        xAxis: {
          type: 'time',
          axisLabel: {
            formatter: (value) => {
              const date = new Date(value)
              if (this.timeRange === '5m' || this.timeRange === '15m') {
                return date.toLocaleTimeString()
              }
              return date.getHours() + ':' + String(date.getMinutes()).padStart(2, '0')
            }
          }
        },
        yAxis: {
          type: 'value',
          name: unit,
          axisLabel: {
            formatter: yAxisConfig.formatter || ((value) => value.toFixed(1))
          },
          min: yAxisConfig.min,
          max: yAxisConfig.max
        },
        series: [{
          type: 'line',
          data: data,
          smooth: true,
          symbol: 'none',
          lineStyle: {width: 2, color: color},
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                {offset: 0, color: color + '40'},
                {offset: 1, color: color + '10'}
              ]
            }
          }
        }]
      }
    },

    async fetchCpuUsage(start, end, step) {
      try {
        const query = '100 - (avg by(instance)(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)'
        const results = await this.queryPrometheus(query, start, end, step)

        if (!results || results.length === 0) {
          this.errors.cpuUsage = '暂无 CPU 数据'
          return
        }

        const series = results.map(result => {
          const label = this.formatMetricLabel(result.metric)
          return {
            name: label,
            type: 'line',
            smooth: true,
            symbol: 'none',
            data: result.values.map(([timestamp, value]) => [
              timestamp * 1000,
              parseFloat(value)
            ])
          }
        })

        this.charts.cpuUsage = this.createMultiLineChart(
            series,
            'CPU 使用率',
            '%'
        )

        const lastValues = series.map(s => s.data[s.data.length - 1][1])
        this.currentValues.cpuUsage =
            lastValues.reduce((a, b) => a + b, 0) / lastValues.length

        this.charts.cpuUsage = this.createMultiLineChart(
            series,
            'CPU 使用率',
            '%',
            {low: 70, high: 90}
        )
      } catch (err) {
        this.errors.cpuUsage = '加载失败: ' + err.message
      }
    },

    async fetchMemoryUsage(start, end, step) {
      try {
        const query = '(node_memory_MemTotal_bytes - node_memory_MemAvailable_bytes) / node_memory_MemTotal_bytes * 100'
        const results = await this.queryPrometheus(query, start, end, step)

        if (!results || results.length === 0) {
          this.errors.memoryUsage = '暂无内存数据'
          return
        }

        const series = results.map(result => ({
          name: this.formatMetricLabel(result.metric),
          type: 'line',
          smooth: true,
          symbol: 'none',
          data: result.values.map(([t, v]) => [t * 1000, parseFloat(v)])
        }))

        const lastValues = series.map(s => s.data[s.data.length - 1][1])
        this.currentValues.memoryUsage =
            lastValues.reduce((a, b) => a + b, 0) / lastValues.length

        this.charts.memoryUsage = this.createMultiLineChart(
            series,
            '内存使用率',
            '%'
        )
      } catch (err) {
        this.errors.memoryUsage = '加载失败: ' + err.message
      }
    },

    createMultiLineChart(series, title, unit, threshold = null) {
      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {type: 'cross'}
        },
        legend: {
          type: 'scroll',
          bottom: 0,
          textStyle: {fontSize: 10}
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: series.length > 1 ? '12%' : '3%',
          top: '5%',
          containLabel: true
        },
        xAxis: {
          type: 'time',
          axisLabel: {
            formatter: (value) => {
              const date = new Date(value)
              if (this.timeRange === '5m' || this.timeRange === '15m') {
                return date.toLocaleTimeString()
              }
              return date.getHours() + ':' + String(date.getMinutes()).padStart(2, '0')
            }
          }
        },
        yAxis: {
          type: 'value',
          name: unit,
          axisLabel: {
            formatter: (value) => value.toFixed(1)
          }
        },
        series: series
      }

      // 添加阈值线
      if (threshold) {
        option.series.push({
          name: '警告线',
          type: 'line',
          markLine: {
            silent: true,
            lineStyle: {type: 'dashed', color: '#faad14'},
            data: [{yAxis: threshold.low, label: {formatter: '低: {c}'}}]
          }
        })
        option.series.push({
          name: '危险线',
          type: 'line',
          markLine: {
            silent: true,
            lineStyle: {type: 'dashed', color: '#ff4d4f'},
            data: [{yAxis: threshold.high, label: {formatter: '高: {c}'}}]
          }
        })
      }

      return option
    },

    formatMetricLabel(metric) {
      // 格式化指标标签
      const keys = Object.keys(metric).filter(k => k !== '__name__')
      if (keys.length === 0) return 'default'

      return keys.map(k => `${k}=${metric[k]}`).join(', ')
    },

    formatNumber(value) {
      if (value === null) return '-'
      if (value >= 1000000) return (value / 1000000).toFixed(2) + 'M'
      if (value >= 1000) return (value / 1000).toFixed(2) + 'K'
      return value.toFixed(2)
    },

    toggleAutoRefresh() {
      if (this.autoRefresh) {
        this.stopAutoRefresh()
      } else {
        this.startAutoRefresh()
      }
    },

    startAutoRefresh() {
      this.autoRefresh = true
      this.refreshTimer = setInterval(() => {
        this.refreshAllCharts()
      }, 30000) // 每 30 秒刷新
    },

    stopAutoRefresh() {
      this.autoRefresh = false
      if (this.refreshTimer) {
        clearInterval(this.refreshTimer)
        this.refreshTimer = null
      }
    }
  }
}
</script>

<style scoped>
.dns-dashboard {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.dashboard-title {
  margin: 0 0 20px 0;
  font-size: 28px;
  font-weight: 600;
  color: #1f2937;
}

.time-controls {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  padding: 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  flex-wrap: wrap;
  align-items: center;
}

.time-controls select {
  padding: 8px 32px 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
  font-size: 14px;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236b7280' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
}

.time-controls button {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.time-controls button:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #9ca3af;
}

.time-controls button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.time-controls button.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.last-update {
  margin-left: auto;
  font-size: 13px;
  color: #6b7280;
}

.global-error {
  padding: 16px;
  margin-bottom: 20px;
  background: #fee;
  color: #c00;
  border-radius: 8px;
  border-left: 4px solid #c00;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
}

.metric-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.2s;
}

.metric-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}


.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid #f3f4f6;
}

.card-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #374151;
}

.metric-value {
  font-size: 20px;
  font-weight: 700;
  color: #3b82f6;
}

.error {
  padding: 12px;
  background: #fee;
  color: #c00;
  border-radius: 4px;
  font-size: 13px;
  text-align: center;
}

@media (max-width: 1200px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }
}


.upstream-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.upstream-item {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px solid #f3f4f6;
}

.upstream-name {
  font-weight: 500;
  color: #374151;
}

.upstream-value {
  font-weight: 600;
  color: #3b82f6;
}
</style>
