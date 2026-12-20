<template>
  <div class="app-container user-page">
    <div class="app-card user-page__card">
      <div class="user-page__profile">
        <el-avatar :size="72" :icon="User" class="user-page__avatar" />
        <div class="user-page__summary">
          <h2 class="user-page__name">
            {{ profile.nickname }}
            <span class="user-page__username">@{{ profile.username }}</span>
            <el-tag :type="statusMeta.type" size="small" effect="light">{{ statusMeta.label }}</el-tag>
          </h2>
          <p class="user-page__bio">{{ profile.bio }}</p>
          <div class="user-page__tags">
            <el-tag v-for="tag in profile.tags" :key="tag" size="small" type="info" effect="plain">{{ tag }}</el-tag>
          </div>
        </div>
      </div>

      <el-divider />

      <h3 class="user-page__title">基本资料</h3>
      <el-descriptions class="user-page__descriptions" :column="isNarrow ? 1 : 2" border>
        <el-descriptions-item label="账号">{{ profile.username }}</el-descriptions-item>
        <el-descriptions-item label="角色">{{ profile.role }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ profile.department }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ profile.email }}</el-descriptions-item>
        <el-descriptions-item label="手机">{{ profile.phone }}</el-descriptions-item>
        <el-descriptions-item label="所在地">{{ profile.location }}</el-descriptions-item>
        <el-descriptions-item label="加入时间">{{ profile.joinedAt }}</el-descriptions-item>
        <el-descriptions-item label="最近登录">{{ profile.lastLoginAt }}</el-descriptions-item>
      </el-descriptions>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { User } from "@element-plus/icons-vue"
import { useNarrowScreen } from "@/layout/useResponsive"
import { userProfile as profile } from "./mock"

const isNarrow = useNarrowScreen()

const STATUS_META = {
  active: { label: "正常", type: "success" },
  disabled: { label: "已停用", type: "danger" },
} as const

const statusMeta = computed(() => STATUS_META[profile.status])
</script>

<style scoped lang="scss">
.user-page__profile {
  display: flex;
  align-items: flex-start;
  gap: 18px;
}

.user-page__avatar {
  flex-shrink: 0;
  color: #fff;
  background: linear-gradient(135deg, #409eff, #1cc88a);
}

.user-page__summary {
  min-width: 0;
}

.user-page__name {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: var(--system-page-color);
}

.user-page__username {
  font-size: 13px;
  font-weight: 400;
  color: var(--system-page-tip-color);
}

.user-page__bio {
  margin: 8px 0 0;
  line-height: 1.6;
  color: var(--system-page-tip-color);
}

.user-page__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.user-page__title {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 600;
  color: var(--system-page-color);
}

@media screen and (max-width: 768px) {
  .user-page__profile {
    flex-direction: column;
  }
}
</style>
