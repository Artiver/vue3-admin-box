<template>
  <PanelCard title="接口请求趋势" description="接口调用量与稳定性观测">
    <template #extra>
      <el-radio-group v-model="rangeKey">
        <el-radio-button v-for="item in requestTrendRangeOptions" :key="item.key" :value="item.key">
          {{ item.label }}
        </el-radio-button>
      </el-radio-group>
    </template>

    <div class="trend__summary">
      <div v-for="item in summary" :key="item.label" class="trend__summary-item">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
      </div>
    </div>

    <div class="trend__chart">
      <div class="trend__axis">
        <span v-for="tick in yTicks" :key="tick">{{ tick }}</span>
      </div>
      <div class="trend__plot">
        <div class="trend__grid" aria-hidden="true">
          <i v-for="line in 5" :key="line" />
        </div>
        <div class="trend__bars">
          <div v-for="bar in bars" :key="bar.label" class="trend__bar-wrap">
            <el-tooltip effect="dark" placement="top" :show-after="0">
              <template #content>
                <div class="trend__tip">
                  <span>{{ bar.label }}</span>
                  <strong>{{ bar.display }}</strong>
                  <span>占区间总请求 {{ bar.share }}</span>
                </div>
              </template>
              <div class="trend__bar-hit">
                <div class="trend__bar" :style="{ height: bar.height }" />
              </div>
            </el-tooltip>
            <span class="trend__label">{{ bar.label }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="trend__legend">
      <span class="trend__legend-item">
        <i class="trend__dot" />
        请求量（{{ current.unit }}）
      </span>
      <span class="trend__legend-tip">悬浮柱状图可查看区间明细</span>
    </div>
  </PanelCard>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import PanelCard from "./PanelCard.vue"
import {
  requestTrendRangeOptions,
  requestTrendRanges,
  trendBars,
  trendSummary,
  trendTicks,
  type TrendRangeKey,
} from "../mock"

const rangeKey = ref<TrendRangeKey>("today")
const current = computed(() => requestTrendRanges[rangeKey.value])

const summary = computed(() => trendSummary(current.value))
const yTicks = computed(() => trendTicks(current.value))
const bars = computed(() => trendBars(current.value))
</script>

<style scoped lang="scss">
.trend__summary {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 32px;
}

.trend__summary-item {
  display: flex;
  flex-direction: column;
  gap: 2px;

  span {
    font-size: 12px;
    color: var(--system-page-tip-color);
  }

  strong {
    font-size: 18px;
    font-weight: 600;
    color: var(--system-page-color);
    font-variant-numeric: tabular-nums;
  }
}

.trend__chart {
  display: flex;
  gap: 10px;
  height: 230px;
  margin-top: 18px;
}

.trend__axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex-shrink: 0;
  width: 48px;
  padding-bottom: 22px;
  font-size: 11px;
  text-align: right;
  color: var(--system-page-tip-color);
  font-variant-numeric: tabular-nums;
}

.trend__plot {
  position: relative;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.trend__grid {
  position: absolute;
  inset: 0 0 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;

  i {
    border-top: 1px dashed var(--system-page-border-color);
    opacity: 0.8;
  }
}

.trend__bars {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-end;
  gap: clamp(6px, 1.4vw, 20px);
  flex: 1;
  padding: 0 2px 22px;
}

.trend__bar-wrap {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  flex: 1;
  height: 100%;
  min-width: 0;
}

.trend__bar-hit {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.trend__bar {
  width: min(26px, 68%);
  min-height: 4px;
  border-radius: 6px 6px 2px 2px;
  background: linear-gradient(
    180deg,
    var(--system-primary-color) 0%,
    color-mix(in srgb, var(--system-primary-color) 35%, transparent) 100%
  );
  transition:
    height 0.4s ease,
    filter 0.2s;
}

.trend__bar-hit:hover .trend__bar {
  filter: brightness(1.12) saturate(1.1);
}

.trend__label {
  position: absolute;
  bottom: -22px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  white-space: nowrap;
  color: var(--system-page-tip-color);
}

.trend__tip {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12px;
  line-height: 1.5;

  span {
    color: rgba(255, 255, 255, 0.72);
  }

  strong {
    font-size: 14px;
    font-weight: 600;
    color: #fff;
  }
}

.trend__legend {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 6px;
  font-size: 12px;
  color: var(--system-page-tip-color);
}

.trend__legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.trend__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--system-primary-color);
}

.trend__legend-tip {
  opacity: 0.8;
}

@media screen and (max-width: 600px) {
  .trend__bar-wrap:nth-child(even) .trend__label {
    display: none;
  }
}
</style>
