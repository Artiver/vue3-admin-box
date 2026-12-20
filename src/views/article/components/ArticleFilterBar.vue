<template>
  <div class="article-filter">
    <div class="article-filter__heading">
      <h2>文章列表</h2>
      <p>共 {{ total }} 篇文章 · 当前筛选出 {{ filtered }} 篇</p>
    </div>

    <div class="article-filter__filters">
      <el-input
        v-model="keyword"
        :prefix-icon="Search"
        clearable
        placeholder="搜索标题 / 作者 / 标签"
        class="article-filter__search"
      />
      <el-select v-model="category" class="article-filter__select" placeholder="全部分类">
        <el-option label="全部分类" value="" />
        <el-option v-for="item in articleCategories" :key="item.label" :label="item.label" :value="item.label" />
      </el-select>
      <el-button :icon="RefreshLeft" @click="emit('reset')">重置</el-button>
      <el-button type="primary" :icon="Plus" @click="emit('create')">新建文章</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Plus, RefreshLeft, Search } from "@element-plus/icons-vue"
import { articleCategories } from "../mock"

defineProps<{
  /** 全部文章数 */
  total: number
  /** 当前筛选结果数 */
  filtered: number
}>()

const keyword = defineModel<string>("keyword", { default: "" })
const category = defineModel<string>("category", { default: "" })

const emit = defineEmits<{
  reset: []
  create: []
}>()
</script>

<style scoped lang="scss">
.article-filter {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px 20px;
}

.article-filter__heading {
  min-width: 0;

  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--system-page-color);
  }

  p {
    margin: 4px 0 0;
    font-size: 12px;
    color: var(--system-page-tip-color);
  }
}

.article-filter__filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.article-filter__search {
  width: 220px;
}

.article-filter__select {
  width: 130px;
}

@media screen and (max-width: 768px) {
  .article-filter__filters {
    width: 100%;
  }

  .article-filter__search,
  .article-filter__select {
    width: 100%;
  }
}
</style>
