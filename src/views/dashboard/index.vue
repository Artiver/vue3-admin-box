<template>
  <div class="app-container dashboard">
    <DashboardHero class="dashboard__hero" />

    <StatCards class="dashboard__row" />

    <el-row :gutter="16" class="dashboard__row">
      <el-col :xs="24" :lg="16" class="dashboard__col">
        <RequestTrend />
      </el-col>
      <el-col :xs="24" :lg="8" class="dashboard__col">
        <ResourceUsage />
      </el-col>
    </el-row>

    <el-row :gutter="16" class="dashboard__row">
      <el-col :xs="24" :lg="16" class="dashboard__col">
        <DeploymentTable />
      </el-col>
      <el-col :xs="24" :lg="8" class="dashboard__col">
        <TechStack />
      </el-col>
    </el-row>

    <el-row :gutter="16" class="dashboard__row dashboard__row--last">
      <el-col :xs="24" :lg="12" class="dashboard__col">
        <ServiceHealth />
      </el-col>
      <el-col :xs="24" :lg="12" class="dashboard__col">
        <ActivityTimeline />
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import DashboardHero from "./components/DashboardHero.vue"
import StatCards from "./components/StatCards.vue"
import RequestTrend from "./components/RequestTrend.vue"
import ResourceUsage from "./components/ResourceUsage.vue"
import DeploymentTable from "./components/DeploymentTable.vue"
import TechStack from "./components/TechStack.vue"
import ServiceHealth from "./components/ServiceHealth.vue"
import ActivityTimeline from "./components/ActivityTimeline.vue"
</script>

<style scoped lang="scss">
// 页面只负责布局：区块间的纵向间距
.dashboard__hero {
  margin-bottom: 16px;
}

.dashboard__row {
  margin-bottom: 16px;

  &--last {
    margin-bottom: 0;
  }
}

// 窄屏下 el-col 会换行，需要给每张卡片补上纵向间距
@media screen and (max-width: 1199px) {
  .dashboard__row {
    margin-bottom: 0;
  }

  .dashboard__col {
    margin-bottom: 16px;
  }
}
</style>
