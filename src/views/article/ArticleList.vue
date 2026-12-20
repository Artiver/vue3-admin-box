<template>
  <div class="app-container article-list">
    <div class="app-card article-list__panel">
      <ArticleFilterBar
        v-model:keyword="keyword"
        v-model:category="category"
        :total="tableData.length"
        :filtered="filteredData.length"
        @reset="resetFilters"
        @create="openCreate"
      />

      <ArticleTable :rows="pagedData" @view="handleView" @edit="openEdit" @delete="handleDelete" />

      <div class="article-list__footer">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[5, 10, 20]"
          :total="filteredData.length"
          layout="total, sizes, prev, pager, next"
          background
          @size-change="handleSizeChange"
        />
      </div>
    </div>

    <ArticleEditDialog v-model="dialogVisible" :mode="dialogMode" :article="editingArticle" @submit="saveArticle" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { useRouter } from "vue-router"
import { ElMessage, ElMessageBox } from "element-plus"
import { articles, type Article, type ArticleDialogMode, type ArticleFormPayload } from "./mock"
import ArticleFilterBar from "./components/ArticleFilterBar.vue"
import ArticleTable from "./components/ArticleTable.vue"
import ArticleEditDialog from "./components/ArticleEditDialog.vue"

const router = useRouter()

// mock 阶段直接改本地副本；接入接口后把这里换成请求返回的数据
const tableData = ref<Article[]>(articles.map((article) => ({ ...article })))
const keyword = ref("")
const category = ref("")
const page = ref(1)
const pageSize = ref(5)

const dialogVisible = ref(false)
const dialogMode = ref<ArticleDialogMode>("create")
const editingArticle = ref<Article | null>(null)

const filteredData = computed(() => {
  const text = keyword.value.trim().toLowerCase()
  return tableData.value.filter((row) => {
    const matchCategory = !category.value || row.category === category.value
    const matchKeyword =
      !text ||
      row.title.toLowerCase().includes(text) ||
      row.author.toLowerCase().includes(text) ||
      row.tags.some((tag) => tag.toLowerCase().includes(text))
    return matchCategory && matchKeyword
  })
})

const pagedData = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredData.value.slice(start, start + pageSize.value)
})

// 筛选条件变化后回到第一页，避免停留在已经被筛掉的页码上
watch([keyword, category], () => {
  page.value = 1
})

function formatDate(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(
    date.getMinutes(),
  )}`
}

function handleView(id: number) {
  router.push(`/article/detail/${id}`)
}

function openCreate() {
  dialogMode.value = "create"
  editingArticle.value = null
  dialogVisible.value = true
}

function openEdit(id: number) {
  const row = tableData.value.find((item) => item.id === id)
  if (!row) {
    return
  }
  dialogMode.value = "edit"
  editingArticle.value = row
  dialogVisible.value = true
}

function saveArticle(payload: ArticleFormPayload) {
  const updatedAt = formatDate()

  if (dialogMode.value === "create") {
    const id = Math.max(0, ...tableData.value.map((row) => row.id)) + 1
    tableData.value.unshift({
      id,
      ...payload,
      authorRole: "作者",
      views: 0,
      likes: 0,
      publishedAt: updatedAt,
      updatedAt,
      tags: [],
      sections: [],
    })
    page.value = 1
    ElMessage.success(`《${payload.title}》已创建`)
  } else {
    const target = tableData.value.find((row) => row.id === editingArticle.value?.id)
    if (!target) {
      return
    }
    Object.assign(target, payload, { updatedAt })
    ElMessage.success(`《${payload.title}》已更新`)
  }

  dialogVisible.value = false
}

async function handleDelete(id: number) {
  const row = tableData.value.find((item) => item.id === id)
  if (!row) {
    return
  }
  try {
    await ElMessageBox.confirm(`确定删除《${row.title}》吗？删除后不可恢复。`, "删除确认", {
      type: "warning",
      confirmButtonText: "删除",
      cancelButtonText: "取消",
      confirmButtonClass: "el-button--danger",
    })
    tableData.value = tableData.value.filter((item) => item.id !== id)
    // 删掉当前页最后一条时，页码可能越界，收敛到最后一页
    const maxPage = Math.max(1, Math.ceil(filteredData.value.length / pageSize.value))
    if (page.value > maxPage) {
      page.value = maxPage
    }
    ElMessage.success(`《${row.title}》已删除`)
  } catch {
    // 用户取消删除，无需提示
  }
}

function handleSizeChange() {
  page.value = 1
}

function resetFilters() {
  keyword.value = ""
  category.value = ""
  page.value = 1
}
</script>

<style scoped lang="scss">
.article-list__panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.article-list__footer {
  display: flex;
  justify-content: flex-end;
  overflow-x: auto;
}

@media screen and (max-width: 768px) {
  .article-list__footer {
    justify-content: flex-start;
  }
}
</style>
