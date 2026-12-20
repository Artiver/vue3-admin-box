<template>
  <PanelCard title="最近部署" description="持续集成与交付流水线">
    <template #extra>
      <el-tag type="info" effect="plain" round>{{ deployments.length }} 条流水线</el-tag>
    </template>

    <el-table :data="deployments" style="width: 100%">
      <el-table-column label="服务" min-width="150">
        <template #default="{ row }">
          <div class="deploy__service">
            <span class="deploy__avatar" :style="{ backgroundColor: `${row.color}1f`, color: row.color }">
              <el-icon>
                <component :is="resolveIcon(row.icon)" />
              </el-icon>
            </span>
            <div class="deploy__info">
              <strong>{{ row.service }}</strong>
              <span>{{ row.branch }}</span>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="version" label="版本" width="100" />
      <el-table-column label="环境" width="72">
        <template #default="{ row }">
          <el-tag :type="envMeta(row.env).type" effect="plain">
            {{ envMeta(row.env).label }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="86">
        <template #default="{ row }">
          <el-tag :type="statusMeta(row.status).type" effect="light" round>
            {{ statusMeta(row.status).label }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="duration" label="耗时" width="68" align="right" />
      <el-table-column prop="time" label="时间" width="84" align="right" />
    </el-table>

    <div class="deploy__footer">
      <span>
        今日部署 <strong>{{ deploymentSummary.todayTotal }}</strong> 次
      </span>
      <span>
        成功率 <strong class="is-success">{{ deploymentSummary.successRate }}</strong>
      </span>
      <span>
        平均耗时 <strong>{{ deploymentSummary.averageDuration }}</strong>
      </span>
    </div>
  </PanelCard>
</template>

<script setup lang="ts">
import { resolveIcon } from "@/icons"
import PanelCard from "./PanelCard.vue"
import {
  deploymentEnvMeta,
  deploymentStatusMeta,
  deploymentSummary,
  deployments,
  type DeploymentEnv,
  type DeploymentStatus,
} from "../mock"

// el-table 插槽里的 row 是 any，用取值的包装函数收窄类型
const envMeta = (env: DeploymentEnv) => deploymentEnvMeta[env]
const statusMeta = (status: DeploymentStatus) => deploymentStatusMeta[status]
</script>

<style scoped lang="scss">
.deploy__service {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.deploy__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  font-size: 15px;
}

.deploy__info {
  display: flex;
  flex-direction: column;
  min-width: 0;

  strong {
    font-size: 13px;
    font-weight: 600;
    color: var(--system-page-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  span {
    margin-top: 1px;
    font-size: 11px;
    color: var(--system-page-tip-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.deploy__footer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 20px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px dashed var(--system-page-border-color);
  font-size: 12px;
  color: var(--system-page-tip-color);

  strong {
    margin-left: 2px;
    font-weight: 600;
    color: var(--system-page-color);
    font-variant-numeric: tabular-nums;

    &.is-success {
      color: #67c23a;
    }
  }
}
</style>
