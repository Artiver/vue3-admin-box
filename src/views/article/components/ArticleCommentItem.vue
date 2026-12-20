<template>
  <li class="comments__item">
    <el-avatar :size="40" :style="avatarStyle(comment.color)">{{ comment.author.slice(0, 1) }}</el-avatar>
    <div class="comments__body">
      <div class="comments__meta">
        <strong>{{ comment.author }}</strong>
        <el-tag v-if="comment.mine" size="small" effect="plain" round>我</el-tag>
        <span class="comments__role">{{ comment.role }}</span>
        <span class="comments__time">{{ comment.time }}</span>
      </div>
      <p class="comments__content">
        <span v-if="comment.replyTo" class="comments__reply">@{{ comment.replyTo }}</span>
        <span>{{ comment.content }}</span>
      </p>
      <div class="comments__actions">
        <el-button
          link
          :type="comment.liked ? 'primary' : 'info'"
          :icon="comment.liked ? StarFilled : Star"
          @click="emit('like', comment.id)"
        >
          {{ comment.likes }}
        </el-button>
        <el-button link type="info" :icon="ChatDotRound" @click="emit('reply', comment.id)">回复</el-button>
        <el-button v-if="comment.mine" link type="danger" :icon="Delete" @click="emit('remove', comment.id)"
          >删除</el-button
        >
      </div>
    </div>
  </li>
</template>

<script setup lang="ts">
import { ChatDotRound, Delete, Star, StarFilled } from "@element-plus/icons-vue"
import type { ArticleComment } from "../mock"
import { avatarStyle } from "../utils"

defineProps<{
  comment: ArticleComment
}>()

const emit = defineEmits<{
  like: [id: number]
  reply: [id: number]
  remove: [id: number]
}>()
</script>

<style scoped lang="scss">
.comments__item {
  display: flex;
  gap: 12px;
  padding: 16px 0;
}

.comments__item + .comments__item {
  border-top: 1px dashed var(--system-page-border-color);
}

.comments__body {
  flex: 1;
  min-width: 0;
}

.comments__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 20px;

  strong {
    font-size: 13px;
    font-weight: 600;
    color: var(--system-page-color);
  }
}

.comments__role,
.comments__time {
  font-size: 12px;
  color: var(--system-page-tip-color);
}

.comments__content {
  margin: 6px 0 8px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--system-page-color);
  word-break: break-word;
}

.comments__reply {
  margin-right: 4px;
  color: var(--system-primary-color);
  font-weight: 500;
}

.comments__actions {
  display: flex;
  align-items: center;
  gap: 4px;

  :deep(.el-button) {
    padding: 0 4px;
    font-size: 12px;
  }
}
</style>
