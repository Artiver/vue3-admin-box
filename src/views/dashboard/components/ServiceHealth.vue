<template>
  <PanelCard title="服务健康" description="核心服务可用性与响应延迟">
    <template #extra>
      <el-tag type="warning" effect="plain" round>{{ serviceHealthRatio(services) }}</el-tag>
    </template>

    <el-table :data="services" style="width: 100%">
      <el-table-column label="服务" min-width="130">
        <template #default="{ row }">
          <div class="health__service">
            <i :class="`is-${row.status}`" />
            <div class="health__info">
              <strong>{{ row.name }}</strong>
              <span>{{ row.version }}</span>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="instances" label="实例" width="52" align="center" />
      <el-table-column prop="latency" label="延迟" width="68" align="right" />
      <el-table-column prop="availability" label="可用性" width="76" align="right" />
      <el-table-column label="状态" width="72">
        <template #default="{ row }">
          <el-tag :type="statusMeta(row.status).type" effect="light" round>
            {{ statusMeta(row.status).label }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>

    <el-alert
      class="health__alert"
      :type="serviceHealthAlert.type"
      :closable="false"
      show-icon
      :title="serviceHealthAlert.message"
    />

    <div class="health__footer">
      <div class="health__stat">
        <span>总实例</span>
        <strong>{{ summary.totalInstances }}</strong>
      </div>
      <div class="health__stat">
        <span>平均可用性</span>
        <strong>{{ summary.averageAvailability }}</strong>
      </div>
      <div class="health__stat">
        <span>异常服务</span>
        <strong class="is-warning">{{ summary.abnormalServices }}</strong>
      </div>
    </div>
  </PanelCard>
</template>

<script setup lang="ts">
import { computed } from "vue"
import PanelCard from "./PanelCard.vue"
import {
  serviceHealthAlert,
  serviceHealthMeta,
  serviceHealthRatio,
  serviceHealthSummary,
  services,
  type HealthStatus,
} from "../mock"

const summary = computed(() => serviceHealthSummary(services))

// el-table 插槽里的 row 是 any，用取值的包装函数收窄类型
const statusMeta = (status: HealthStatus) => serviceHealthMeta[status]
</script>

<style scoped lang="scss">
.health__service {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;

  i {
    width: 8px;
    height: 8px;
    flex-shrink: 0;
    border-radius: 50%;

    &.is-healthy {
      background-color: #67c23a;
      box-shadow: 0 0 0 3px rgba(103, 194, 58, 0.16);
    }

    &.is-warning {
      background-color: #e6a23c;
      box-shadow: 0 0 0 3px rgba(230, 162, 60, 0.16);
    }

    &.is-degraded {
      background-color: #f56c6c;
      box-shadow: 0 0 0 3px rgba(245, 108, 108, 0.16);
    }
  }
}

.health__info {
  display: flex;
  flex-direction: column;
  min-width: 0;

  strong {
    font-size: 13px;
    font-weight: 600;
    color: var(--system-page-color);
  }

  span {
    margin-top: 1px;
    font-size: 11px;
    color: var(--system-page-tip-color);
  }
}

.health__alert {
  margin-top: 14px;
  border-radius: var(--app-radius-sm);
}

.health__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px dashed var(--system-page-border-color);
}

.health__stat {
  display: flex;
  flex-direction: column;
  gap: 2px;

  span {
    font-size: 12px;
    color: var(--system-page-tip-color);
  }

  strong {
    font-size: 16px;
    font-weight: 600;
    color: var(--system-page-color);
    font-variant-numeric: tabular-nums;

    &.is-warning {
      color: #e6a23c;
    }
  }
}
</style>
