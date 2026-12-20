<template>
  <el-table :data="rows" row-key="id" style="width: 100%" empty-text="没有匹配的文章，换个关键词试试">
    <el-table-column label="文章" min-width="300">
      <template #default="{ row }">
        <div class="article-table__article">
          <span class="article-table__badge" :style="badgeStyle(row.category)">{{ row.title.slice(0, 1) }}</span>
          <div class="article-table__text">
            <strong>{{ row.title }}</strong>
            <span>{{ row.summary }}</span>
          </div>
        </div>
      </template>
    </el-table-column>

    <el-table-column label="分类" width="112">
      <template #default="{ row }">
        <ArticleCategoryTag :category="row.category" />
      </template>
    </el-table-column>

    <el-table-column prop="author" label="作者" width="110" />

    <el-table-column label="状态" width="96">
      <template #default="{ row }">
        <el-tag :type="statusMeta(row.status).type" effect="light" round>
          {{ statusMeta(row.status).label }}
        </el-tag>
      </template>
    </el-table-column>

    <el-table-column label="浏览量" width="100" align="right">
      <template #default="{ row }">{{ row.views.toLocaleString("zh-CN") }}</template>
    </el-table-column>

    <el-table-column prop="updatedAt" label="更新时间" width="150" />

    <el-table-column fixed="right" label="操作" width="214" align="right">
      <template #default="{ row }">
        <el-button link type="primary" :icon="View" @click="emit('view', row.id)">查看</el-button>
        <el-button link type="warning" :icon="EditPen" @click="emit('edit', row.id)">编辑</el-button>
        <el-button link type="danger" :icon="Delete" @click="emit('delete', row.id)">删除</el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
import { Delete, EditPen, View } from "@element-plus/icons-vue"
import { articleColor, articleStatusMeta, type Article, type ArticleStatus } from "../mock"
import { avatarStyle } from "../utils"
import ArticleCategoryTag from "./ArticleCategoryTag.vue"

defineProps<{
  rows: Article[]
}>()

const emit = defineEmits<{
  view: [id: number]
  edit: [id: number]
  delete: [id: number]
}>()

const statusMeta = (status: ArticleStatus) => articleStatusMeta[status]
const badgeStyle = (category: string) => avatarStyle(articleColor(category))
</script>

<style scoped lang="scss">
.article-table__article {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.article-table__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: var(--app-radius-sm);
  font-size: 14px;
  font-weight: 600;
}

.article-table__text {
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
    margin-top: 2px;
    font-size: 12px;
    color: var(--system-page-tip-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

// 操作列固定在右侧，需要和卡片背景一致的底色，避免横向滚动时内容透出
:deep(.el-table__fixed-right) {
  background-color: var(--app-card-background);
}
</style>
