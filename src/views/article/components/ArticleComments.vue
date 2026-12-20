<template>
  <section id="comments" class="app-card article-comments">
    <div class="comments__header">
      <div>
        <h2>
          评论
          <span class="comments__count">{{ comments.length }}</span>
        </h2>
        <p>说说你的看法，和作者一起把问题聊透</p>
      </div>
      <el-tag v-if="replyTarget" type="info" effect="plain" round closable @close="cancelReply">
        正在回复 @{{ replyTarget.author }}
      </el-tag>
    </div>

    <div class="comments__editor">
      <el-avatar :size="40" :style="avatarStyle('#409eff')">我</el-avatar>
      <div class="comments__editor-main">
        <el-input
          v-model="commentText"
          type="textarea"
          :rows="3"
          maxlength="300"
          show-word-limit
          :placeholder="replyTarget ? `回复 @${replyTarget.author}，写下你的想法…` : '写下你的想法，和大家一起讨论…'"
        />
        <div class="comments__editor-actions">
          <el-button v-if="replyTarget" text @click="cancelReply">取消回复</el-button>
          <el-button type="primary" :icon="Promotion" @click="submitComment">发表评论</el-button>
        </div>
      </div>
    </div>

    <el-divider class="comments__divider" />

    <ul v-if="comments.length" class="comments__list">
      <ArticleCommentItem
        v-for="item in comments"
        :key="item.id"
        :comment="item"
        @like="toggleLike"
        @reply="setReply"
        @remove="removeComment"
      />
    </ul>
    <p v-else class="comments__empty">还没有评论，来抢个沙发吧。</p>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from "vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { Promotion } from "@element-plus/icons-vue"
import { avatarStyle } from "../utils"
import ArticleCommentItem from "./ArticleCommentItem.vue"
import type { ArticleComment } from "../mock"

const emit = defineEmits<{
  /** 评论数变化时通知详情页，用于文章头部的评论计数 */
  "count-change": [count: number]
}>()

const comments = ref<ArticleComment[]>([
  {
    id: 1,
    author: "晚舟",
    role: "前端工程师",
    color: "#409eff",
    time: "2 小时前",
    content: "看完立刻把这套目录和卡片结构搬进了自己的后台，评论模块的分层也很清楚，收藏了。",
    likes: 12,
    liked: false,
  },
  {
    id: 2,
    author: "Kite",
    role: "全栈开发",
    color: "#1cc88a",
    time: "5 小时前",
    content: "想请教一下页面缓存那部分：标签页关闭之后，组件状态是怎么释放的？",
    likes: 6,
    liked: false,
  },
  {
    id: 3,
    author: "林深",
    role: "作者",
    color: "#8b5cf6",
    time: "1 天前",
    content:
      "缓存列表由 tabs store 派生，关闭标签时同步收缩，keep-alive 会自动销毁对应实例；如果有全局监听，记得在 onBeforeUnmount 里手动清理。",
    likes: 18,
    liked: true,
    replyTo: "Kite",
  },
  {
    id: 4,
    author: "南瓜",
    role: "产品经理",
    color: "#e6a23c",
    time: "2 天前",
    content: "排版很舒服，长文阅读时右侧目录一直跟随，比顶部的锚点导航好用多了。",
    likes: 4,
    liked: false,
  },
])

const commentText = ref("")
const replyTarget = ref<ArticleComment | null>(null)

watch(
  () => comments.value.length,
  (count) => emit("count-change", count),
  { immediate: true },
)

function toggleLike(id: number) {
  const target = comments.value.find((comment) => comment.id === id)
  if (!target) {
    return
  }
  target.liked = !target.liked
  target.likes += target.liked ? 1 : -1
}

function setReply(id: number) {
  const target = comments.value.find((comment) => comment.id === id)
  if (target) {
    replyTarget.value = target
  }
}

function cancelReply() {
  replyTarget.value = null
}

function submitComment() {
  const content = commentText.value.trim()
  if (!content) {
    ElMessage.warning("先写点什么再发表吧")
    return
  }

  comments.value.unshift({
    id: Date.now(),
    author: "我",
    role: "访客",
    color: "#409eff",
    time: "刚刚",
    content,
    likes: 0,
    liked: false,
    replyTo: replyTarget.value?.author,
    mine: true,
  })
  commentText.value = ""
  replyTarget.value = null
  ElMessage.success("评论已发布")
}

async function removeComment(id: number) {
  try {
    await ElMessageBox.confirm("确定删除这条评论吗？", "删除评论", {
      type: "warning",
      confirmButtonText: "删除",
      cancelButtonText: "取消",
      confirmButtonClass: "el-button--danger",
    })
    comments.value = comments.value.filter((comment) => comment.id !== id)
    if (replyTarget.value?.id === id) {
      replyTarget.value = null
    }
    ElMessage.success("评论已删除")
  } catch {
    // 用户取消删除，无需提示
  }
}
</script>

<style scoped lang="scss">
.article-comments {
  margin-top: 16px;
  scroll-margin-top: 16px;
}

.comments__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;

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

.comments__count {
  display: inline-block;
  min-width: 22px;
  margin-left: 4px;
  padding: 0 7px;
  border-radius: 999px;
  background-color: color-mix(in srgb, var(--system-primary-color) 12%, transparent);
  color: var(--system-primary-color);
  font-size: 12px;
  line-height: 20px;
  text-align: center;
  vertical-align: 2px;
}

.comments__editor {
  display: flex;
  gap: 12px;
  margin-top: 18px;
}

.comments__editor-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.comments__editor-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.comments__divider {
  margin: 20px 0 4px;
  border-color: var(--system-page-border-color);
}

.comments__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.comments__empty {
  margin: 20px 0 4px;
  padding: 24px;
  border: 1px dashed var(--system-page-border-color);
  border-radius: var(--app-radius-md);
  color: var(--system-page-tip-color);
  font-size: 13px;
  text-align: center;
}

@media screen and (max-width: 768px) {
  .comments__editor {
    flex-direction: column;
  }
}
</style>
