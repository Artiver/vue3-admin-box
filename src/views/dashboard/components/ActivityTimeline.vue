<template>
  <PanelCard title="最新动态" description="研发与运维事件流">
    <template #extra>
      <el-tag type="info" effect="plain" round>近 24 小时</el-tag>
    </template>

    <el-timeline class="activity">
      <el-timeline-item
        v-for="item in activities"
        :key="item.id"
        hide-timestamp
        :type="item.type"
        :hollow="item.hollow"
        :size="item.hollow ? 'large' : 'normal'"
      >
        <div class="activity__item">
          <div class="activity__top">
            <span class="activity__time">{{ item.time }}</span>
            <el-tag :type="item.tagType" effect="plain">{{ item.tag }}</el-tag>
          </div>
          <strong class="activity__title">{{ item.title }}</strong>
          <p>{{ item.description }}</p>
          <span class="activity__author">{{ item.author }}</span>
        </div>
      </el-timeline-item>
    </el-timeline>
  </PanelCard>
</template>

<script setup lang="ts">
import PanelCard from "./PanelCard.vue"
import { activities } from "../mock"
</script>

<style scoped lang="scss">
.activity {
  padding-left: 2px;

  :deep(.el-timeline-item) {
    padding-bottom: 18px;
  }

  :deep(.el-timeline-item:last-child) {
    padding-bottom: 0;
  }

  :deep(.el-timeline-item__tail) {
    border-left-color: var(--system-page-border-color);
  }
}

.activity__top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 4px;
}

.activity__time {
  font-size: 12px;
  color: var(--system-page-tip-color);
  font-variant-numeric: tabular-nums;
}

.activity__title {
  display: block;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--system-page-color);
}

.activity__item p {
  margin: 4px 0 6px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--system-page-tip-color);
}

.activity__author {
  font-size: 11px;
  color: var(--system-page-tip-color);
  opacity: 0.85;
}
</style>
