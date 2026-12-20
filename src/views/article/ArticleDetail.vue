<template>
  <div class="app-container article-detail">
    <div class="article-detail__toolbar">
      <el-button :icon="ArrowLeft" text @click="goBack">返回列表</el-button>
      <span class="article-detail__updated">最后更新 {{ article.updatedAt }}</span>
    </div>

    <el-row :gutter="16" class="article-detail__row">
      <el-col :xs="24" :lg="17" class="article-detail__col">
        <!-- 文章详情模块 -->
        <ArticleDetailCard :article="article" :comment-count="commentCount" @scroll-to-section="scrollToSection" />

        <!-- 评论模块 -->
        <ArticleComments @count-change="commentCount = $event" />
      </el-col>

      <el-col :xs="24" :lg="7" class="article-detail__col">
        <ArticleSidebar :article="article" @select="scrollToSection" />
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import { useRouter } from "vue-router"
import { ArrowLeft } from "@element-plus/icons-vue"
import { findArticle } from "./mock"
import ArticleDetailCard from "./components/ArticleDetailCard.vue"
import ArticleComments from "./components/ArticleComments.vue"
import ArticleSidebar from "./components/ArticleSidebar.vue"

// 路由配置了 props: true，id 由路由参数传入；同一路由不同 id 各占一个标签页且缓存互不干扰
const props = defineProps<{
  id?: string
}>()

const router = useRouter()
const article = computed(() => findArticle(props.id))
const commentCount = ref(0)

function goBack() {
  router.push("/article/list")
}

/** 在 el-main 的滚动容器里定位正文锚点；不能用 #hash，会干扰 hash 路由 */
function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
}
</script>

<style scoped lang="scss">
.article-detail__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.article-detail__updated {
  font-size: 12px;
  color: var(--system-page-tip-color);
}

.article-detail__col {
  margin-bottom: 16px;
}
</style>
