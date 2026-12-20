<template>
  <el-card class="panel-card" shadow="hover">
    <template #header>
      <div class="panel-card__header">
        <div class="panel-card__titles">
          <h3>{{ title }}</h3>
          <p v-if="description">{{ description }}</p>
        </div>
        <div v-if="$slots.extra" class="panel-card__extra">
          <slot name="extra" />
        </div>
      </div>
    </template>
    <slot />
  </el-card>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<style scoped lang="scss">
.panel-card {
  height: 100%;
  transition: box-shadow 0.25s;

  :deep(.el-card__header) {
    padding: 16px 20px;
    border-bottom: 1px solid var(--system-page-border-color);
  }

  :deep(.el-card__body) {
    padding: 18px 20px 20px;
  }
}

.panel-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.panel-card__titles {
  min-width: 0;

  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--system-page-color);
  }

  p {
    margin: 4px 0 0;
    font-size: 12px;
    line-height: 1.4;
    color: var(--system-page-tip-color);
  }
}

.panel-card__extra {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
