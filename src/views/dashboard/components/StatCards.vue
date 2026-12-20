<template>
  <el-row :gutter="16" class="stat-cards">
    <el-col v-for="row in statCards" :key="row.id" :xs="24" :sm="12" :lg="6" class="stat-cards__col">
      <el-card class="stat-card" shadow="hover" :style="{ '--accent': row.color }">
        <div class="stat-card__head">
          <span class="stat-card__name">{{ row.name }}</span>
          <span class="stat-card__icon">
            <el-icon>
              <component :is="resolveIcon(row.icon)" />
            </el-icon>
          </span>
        </div>

        <el-statistic class="stat-card__value" :value="row.value" :precision="row.precision ?? 0" group-separator=",">
          <template #suffix>
            <span class="stat-card__unit">{{ row.unit }}</span>
          </template>
        </el-statistic>

        <div class="stat-card__foot">
          <el-tag class="stat-card__trend" :type="row.trend.type" effect="light" round>
            <el-icon>
              <CaretBottom v-if="row.trend.down" />
              <CaretTop v-else />
            </el-icon>
            {{ row.trend.text }}
          </el-tag>
          <span class="stat-card__hint">{{ row.hint }}</span>
        </div>
      </el-card>
    </el-col>
  </el-row>
</template>

<script setup lang="ts">
import { CaretBottom, CaretTop } from "@element-plus/icons-vue"
import { resolveIcon } from "@/icons"
import { statCards } from "../mock"
</script>

<style scoped lang="scss">
// 窄屏下 el-col 会换行，需要给每张卡片补上纵向间距（与原页面 .dashboard__col 保持一致）
@media screen and (max-width: 1199px) {
  .stat-cards__col {
    margin-bottom: 16px;
  }
}

.stat-card {
  position: relative;
  height: 100%;
  overflow: hidden;
  transition:
    transform 0.25s,
    box-shadow 0.25s;

  // 顶部强调线
  &::before {
    content: "";
    position: absolute;
    inset: 0 0 auto;
    height: 3px;
    background: linear-gradient(90deg, var(--accent), transparent 85%);
  }

  &:hover {
    transform: translateY(-2px);
  }

  :deep(.el-card__body) {
    padding: 18px 20px 16px;
  }

  :deep(.el-statistic__content) {
    font-size: 30px;
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -0.5px;
    color: var(--system-page-color);
    font-variant-numeric: tabular-nums;
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 10px;
  }

  &__name {
    font-size: 14px;
    color: var(--system-page-tip-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    border-radius: var(--app-radius-sm);
    font-size: 20px;
    color: var(--accent);
    background-color: color-mix(in srgb, var(--accent) 14%, transparent);
  }

  &__value {
    margin-bottom: 12px;
  }

  &__unit {
    margin-left: 4px;
    font-size: 13px;
    font-weight: 400;
    color: var(--system-page-tip-color);
  }

  &__foot {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  &__trend {
    flex-shrink: 0;

    :deep(.el-icon) {
      margin-right: 2px;
      vertical-align: -2px;
    }
  }

  &__hint {
    min-width: 0;
    font-size: 12px;
    color: var(--system-page-tip-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
