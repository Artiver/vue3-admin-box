<template>
  <el-dialog
    v-model="visible"
    :title="mode === 'create' ? '新建文章' : '编辑文章'"
    width="min(520px, calc(100vw - 32px))"
    append-to-body
  >
    <el-form label-width="72px" @submit.prevent>
      <el-form-item label="标题">
        <el-input v-model="form.title" maxlength="60" show-word-limit placeholder="请输入文章标题" />
      </el-form-item>
      <el-form-item label="分类">
        <el-select v-model="form.category" style="width: 100%">
          <el-option v-for="item in articleCategories" :key="item.label" :label="item.label" :value="item.label" />
        </el-select>
      </el-form-item>
      <el-form-item label="作者">
        <el-input v-model="form.author" maxlength="20" placeholder="请输入作者" />
      </el-form-item>
      <el-form-item label="状态">
        <el-radio-group v-model="form.status">
          <el-radio-button v-for="option in statusOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="摘要">
        <el-input
          v-model="form.summary"
          type="textarea"
          :rows="3"
          maxlength="120"
          show-word-limit
          placeholder="一句话概括文章内容"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="submit">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { reactive, watch } from "vue"
import { ElMessage } from "element-plus"
import {
  articleCategories,
  articleStatusMeta,
  type Article,
  type ArticleDialogMode,
  type ArticleFormPayload,
  type ArticleStatus,
} from "../mock"

const visible = defineModel<boolean>({ default: false })

const props = defineProps<{
  mode: ArticleDialogMode
  /** 编辑时回填的文章，新建时为 null */
  article: Article | null
}>()

const emit = defineEmits<{
  submit: [payload: ArticleFormPayload]
}>()

const form = reactive<ArticleFormPayload>({
  title: "",
  summary: "",
  category: articleCategories[0]?.label ?? "",
  author: "",
  status: "draft",
})

/** 状态选项与列表页的标签文案共用同一份 meta */
const statusOptions = (Object.keys(articleStatusMeta) as ArticleStatus[]).map((value) => ({
  value,
  label: articleStatusMeta[value].label,
}))

/** 弹窗打开时按模式回填表单，避免上一次编辑的内容残留 */
function fillForm() {
  const article = props.article
  if (!article) {
    Object.assign(form, {
      title: "",
      summary: "",
      category: articleCategories[0]?.label ?? "",
      author: "我",
      status: "draft",
    })
    return
  }
  Object.assign(form, {
    title: article.title,
    summary: article.summary,
    category: article.category,
    author: article.author,
    status: article.status,
  })
}

watch(visible, (open) => {
  if (open) {
    fillForm()
  }
})

function submit() {
  const title = form.title.trim()
  if (!title) {
    ElMessage.warning("请先填写文章标题")
    return
  }

  emit("submit", {
    title,
    summary: form.summary.trim() || "这篇文章还没有摘要。",
    category: form.category,
    author: form.author.trim() || "匿名作者",
    status: form.status,
  })
}
</script>
