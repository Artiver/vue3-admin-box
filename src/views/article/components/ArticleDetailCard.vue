<template>
  <article class="app-card article-card">
    <header class="article__header">
      <ArticleCategoryTag :category="article.category" />
      <h1>{{ article.title }}</h1>
      <p class="article__lead">{{ article.summary }}</p>

      <div class="article__meta">
        <span class="article__author">
          <el-avatar :size="26" :style="avatarStyle('#409eff')">{{ article.author.slice(0, 1) }}</el-avatar>
          {{ article.author }} · {{ article.authorRole }}
        </span>
        <span class="article__meta-item">
          <el-icon><Calendar /></el-icon>
          {{ article.publishedAt }}
        </span>
        <span class="article__meta-item">
          <el-icon><View /></el-icon>
          {{ article.views.toLocaleString("zh-CN") }} 阅读
        </span>
        <span class="article__meta-item is-clickable" @click="emit('scroll-to-section', 'comments')">
          <el-icon><ChatLineSquare /></el-icon>
          {{ commentCount }} 评论
        </span>
      </div>
    </header>

    <el-divider class="article__divider" />

    <div class="article__content">
      <section v-for="section in article.sections" :id="section.id" :key="section.id" class="article__section">
        <h2>{{ section.title }}</h2>
        <p v-for="(paragraph, index) in section.paragraphs" :key="index">{{ paragraph }}</p>
        <blockquote v-if="section.quote">{{ section.quote }}</blockquote>
      </section>
    </div>

    <footer class="article__footer">
      <div class="article__tags">
        <el-tag v-for="tag in article.tags" :key="tag" effect="plain" round># {{ tag }}</el-tag>
      </div>
      <el-button
        class="article__like"
        :class="{ 'is-liked': liked }"
        :icon="liked ? StarFilled : Star"
        @click="liked = !liked"
      >
        {{ liked ? "已点赞" : "点赞" }} · {{ likeCount }}
      </el-button>
    </footer>
  </article>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import { Calendar, ChatLineSquare, Star, StarFilled, View } from "@element-plus/icons-vue"
import type { Article } from "../mock"
import { avatarStyle } from "../utils"
import ArticleCategoryTag from "./ArticleCategoryTag.vue"

const props = defineProps<{
  article: Article
  /** 评论模块的评论数，由详情页透传 */
  commentCount: number
}>()

const emit = defineEmits<{
  "scroll-to-section": [id: string]
}>()

const liked = ref(false)
const likeCount = computed(() => props.article.likes + (liked.value ? 1 : 0))
</script>

<style scoped lang="scss">
.article-card {
  padding: 28px 32px 24px;
}

.article__header {
  h1 {
    margin: 12px 0 10px;
    font-size: 27px;
    font-weight: 650;
    line-height: 1.35;
    letter-spacing: -0.2px;
    color: var(--system-page-color);
  }
}

.article__lead {
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--system-page-tip-color);
}

.article__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 18px;
  font-size: 12px;
  color: var(--system-page-tip-color);
}

.article__author {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--system-page-color);

  :deep(.el-avatar) {
    flex-shrink: 0;
    font-size: 12px;
  }
}

.article__meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;

  &.is-clickable {
    cursor: pointer;
    transition: color 0.2s;

    &:hover {
      color: var(--system-primary-color);
    }
  }
}

.article__divider {
  margin: 22px 0 8px;
  border-color: var(--system-page-border-color);
}

.article__section {
  scroll-margin-top: 16px;
}

.article__content {
  font-size: 15px;
  line-height: 1.9;
  color: var(--system-page-color);

  h2 {
    margin: 26px 0 10px;
    font-size: 19px;
    font-weight: 600;
    line-height: 1.4;
  }

  p {
    margin: 0 0 14px;
  }

  blockquote {
    margin: 16px 0;
    padding: 12px 16px;
    border-left: 3px solid var(--system-primary-color);
    border-radius: var(--app-radius-sm);
    background-color: color-mix(in srgb, var(--system-primary-color) 7%, transparent);
    font-size: 14px;
    line-height: 1.8;
    color: var(--system-page-tip-color);
  }
}

.article__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
  padding-top: 18px;
  border-top: 1px dashed var(--system-page-border-color);
}

.article__tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.article__like {
  flex-shrink: 0;

  &.is-liked {
    color: var(--system-primary-color);
    border-color: color-mix(in srgb, var(--system-primary-color) 45%, transparent);
    background-color: color-mix(in srgb, var(--system-primary-color) 8%, transparent);
  }
}

@media screen and (max-width: 768px) {
  .article-card {
    padding: 20px;
  }

  .article__header h1 {
    font-size: 22px;
  }
}
</style>
