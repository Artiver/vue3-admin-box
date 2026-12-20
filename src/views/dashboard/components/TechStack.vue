<template>
  <PanelCard title="技术栈分布" description="按代码仓库统计">
    <template #extra>
      <el-tag type="info" effect="plain" round>{{ techStackRepoCount }} 个仓库</el-tag>
    </template>

    <div class="tech">
      <div v-for="item in techStackLanguages" :key="item.name" class="tech__item">
        <div class="tech__head">
          <span class="tech__name">
            <i :style="{ backgroundColor: item.color }" />
            {{ item.name }}
          </span>
          <span class="tech__percent">{{ item.percent }}%</span>
        </div>
        <el-progress :percentage="item.percent" :stroke-width="8" :color="item.color" :show-text="false" />
      </div>
    </div>

    <el-divider class="tech__divider" />

    <div class="tech__frameworks">
      <span class="tech__frameworks-title">核心框架</span>
      <div class="tech__tags">
        <el-tag v-for="tag in techStackFrameworks" :key="tag" effect="plain" round>{{ tag }}</el-tag>
      </div>
    </div>
  </PanelCard>
</template>

<script setup lang="ts">
import PanelCard from "./PanelCard.vue"
import { techStackFrameworks, techStackLanguages, techStackRepoCount } from "../mock"
</script>

<style scoped lang="scss">
.tech {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tech__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 7px;
}

.tech__name {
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

.tech__percent {
  font-size: 13px;
  font-weight: 600;
  color: var(--system-page-color);
  font-variant-numeric: tabular-nums;
}

.tech__divider {
  margin: 18px 0 14px;
  border-color: var(--system-page-border-color);
}

.tech__frameworks {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tech__frameworks-title {
  font-size: 12px;
  color: var(--system-page-tip-color);
}

.tech__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
