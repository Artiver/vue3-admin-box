<template>
  <PanelCard title="集群资源" :description="`${clusterInfo.totalNodes} 节点 · ${clusterInfo.samplingLabel}`">
    <template #extra>
      <el-tag type="success" effect="plain" round>{{ clusterInfo.statusLabel }}</el-tag>
    </template>

    <div class="resource">
      <div v-for="item in clusterResources" :key="item.name" class="resource__item">
        <div class="resource__head">
          <span class="resource__name">
            <i :style="{ backgroundColor: item.color }" />
            {{ item.name }}
          </span>
          <span class="resource__percent">{{ item.percent.toFixed(1) }}%</span>
        </div>
        <el-progress :percentage="item.percent" :stroke-width="8" :color="item.color" :show-text="false" />
        <div class="resource__meta">{{ item.used }} / {{ item.total }} {{ item.unit }}</div>
      </div>
    </div>

    <div class="resource__footer">
      <span class="resource__update">
        <el-icon><Timer /></el-icon>
        {{ clusterInfo.updatedAgo }}
      </span>
      <el-tag type="info" effect="plain">{{ clusterInfo.onlineNodes }} / {{ clusterInfo.totalNodes }} 节点在线</el-tag>
    </div>
  </PanelCard>
</template>

<script setup lang="ts">
import { Timer } from "@element-plus/icons-vue"
import PanelCard from "./PanelCard.vue"
import { clusterInfo, clusterResources } from "../mock"
</script>

<style scoped lang="scss">
.resource {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.resource__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.resource__name {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--system-page-color);

  i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }
}

.resource__percent {
  font-size: 13px;
  font-weight: 600;
  color: var(--system-page-color);
  font-variant-numeric: tabular-nums;
}

.resource__meta {
  margin-top: 6px;
  font-size: 12px;
  color: var(--system-page-tip-color);
  font-variant-numeric: tabular-nums;
}

.resource__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px dashed var(--system-page-border-color);
}

.resource__update {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--system-page-tip-color);
}
</style>
