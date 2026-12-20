<template>
  <aside class="article-sidebar">
    <div class="app-card side-card">
      <h3 class="side-card__title">目录</h3>
      <ul class="side-toc">
        <li v-for="(section, index) in article.sections" :key="section.id" @click="emit('select', section.id)">
          <span class="side-toc__index">{{ String(index + 1).padStart(2, "0") }}</span>
          <span class="side-toc__label">{{ section.title }}</span>
        </li>
      </ul>
    </div>

    <div class="app-card side-card">
      <h3 class="side-card__title">文章信息</h3>
      <dl class="side-info">
        <div>
          <dt>分类</dt>
          <dd>
            <ArticleCategoryTag :category="article.category" />
          </dd>
        </div>
        <div>
          <dt>作者</dt>
          <dd>{{ article.author }}</dd>
        </div>
        <div>
          <dt>发布于</dt>
          <dd>{{ article.publishedAt }}</dd>
        </div>
        <div>
          <dt>更新于</dt>
          <dd>{{ article.updatedAt }}</dd>
        </div>
        <div>
          <dt>字数</dt>
          <dd>{{ wordCount }} 字</dd>
        </div>
        <div>
          <dt>阅读</dt>
          <dd>{{ article.views.toLocaleString("zh-CN") }}</dd>
        </div>
      </dl>

      <div class="side-tags">
        <el-tag v-for="tag in article.tags" :key="tag" size="small" effect="plain" round># {{ tag }}</el-tag>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { articleWordCount, type Article } from "../mock"
import ArticleCategoryTag from "./ArticleCategoryTag.vue"

const props = defineProps<{
  article: Article
}>()

const emit = defineEmits<{
  select: [id: string]
}>()

const wordCount = computed(() => articleWordCount(props.article))
</script>

<style scoped lang="scss">
.article-sidebar {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.side-card {
  padding: 18px 20px;
}

.side-card__title {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--system-page-color);
}

.side-toc {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    align-items: baseline;
    gap: 8px;
    padding: 7px 8px;
    border-radius: var(--app-radius-xs);
    font-size: 13px;
    line-height: 1.5;
    color: var(--system-page-tip-color);
    cursor: pointer;
    transition:
      color 0.2s,
      background-color 0.2s;

    &:hover {
      color: var(--system-primary-color);
      background-color: color-mix(in srgb, var(--system-primary-color) 6%, transparent);
    }
  }
}

.side-toc__index {
  flex-shrink: 0;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--system-primary-color);
  opacity: 0.85;
}

.side-toc__label {
  flex: 1;
  min-width: 0;
}

.side-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;

  div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    font-size: 13px;
  }

  dt {
    flex-shrink: 0;
    color: var(--system-page-tip-color);
  }

  dd {
    margin: 0;
    color: var(--system-page-color);
    text-align: right;
  }
}

.side-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px dashed var(--system-page-border-color);
}

@media screen and (max-width: 1199px) {
  .article-sidebar {
    position: static;
  }
}
</style>
