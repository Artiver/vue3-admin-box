<template>
  <div class="container">
    <div class="box">
      <div class="login-content-left">
        <img :src="loginLeftPng" alt="loginImg" />
        <div class="login-content-left-mask">
          <div>{{ systemTitle }}</div>
          <div>{{ systemSubTitle }}</div>
        </div>
      </div>
      <div class="box-inner">
        <h1>{{ welcomeDescription }}</h1>
        <el-form ref="formRef" :model="form" :rules="rules" @submit.prevent="submit">
          <el-form-item prop="username">
            <el-input v-model="form.username" size="large" placeholder="用户名" maxlength="50">
              <template #prepend>
                <el-icon>
                  <User />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="form.password"
              size="large"
              :type="passwordType"
              placeholder="密码"
              name="password"
              maxlength="50"
              @keyup.enter="submit"
            >
              <template #prepend>
                <el-icon>
                  <Key />
                </el-icon>
              </template>
              <template #append>
                <el-icon @mousedown="showPassword" @mouseup="hidePassword">
                  <View />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="form.loading" style="width: 100%" @click="submit">登录</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, useTemplateRef } from "vue"
import { useRouter } from "vue-router"
import { ElMessage } from "element-plus"
import type { FormInstance, FormRules } from "element-plus"
import { Key, User, View } from "@element-plus/icons-vue"
import loginLeftPng from "@/assets/login/left.jpg"
import { systemSubTitle, systemTitle, welcomeDescription } from "@/config/index"
import { useUserStore } from "@/stores/user"

const router = useRouter()
const userStore = useUserStore()
const formRef = useTemplateRef<FormInstance>("formRef")

const form = reactive({
  username: "",
  password: "",
  loading: false,
})
const passwordType = ref<"password" | "text">("password")

const rules: FormRules<typeof form> = {
  username: [{ required: true, message: "请输入用户名", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
}

function showPassword() {
  passwordType.value = "text"
}

function hidePassword() {
  passwordType.value = "password"
}

async function submit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) {
    return
  }
  form.loading = true
  try {
    await userStore.logIn({ username: form.username, password: form.password })
    ElMessage.success("登录成功")
    await router.replace("/")
  } finally {
    form.loading = false
  }
}
</script>

<style scoped lang="scss">
.container {
  position: relative;
  // #app 已撑满视口；不要用 100vw / 100vh，它们会把滚动条的宽度也算进去
  width: 100%;
  min-height: 100%;
  background: #fff url("@/assets/login/bg.png") no-repeat center;
  overflow: hidden;
  background-size: cover;
  user-select: none;

  .box {
    width: 1160px;
    display: flex;
    position: absolute;
    left: 50%;
    top: 50%;
    background: white;
    border-radius: var(--app-radius-lg);
    transform: translate(-50%, -50%);
    height: 440px;
    overflow: hidden;
    box-shadow:
      0 18px 48px rgba(0, 0, 0, 0.16),
      0 2px 8px rgba(0, 0, 0, 0.06);

    .login-content-left {
      position: relative;

      img {
        height: 440px;
      }

      .login-content-left-mask {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        background-image: linear-gradient(rgba(0, 204, 222, 0.8), rgba(51, 132, 224, 0.8));
        text-align: center;
        color: #fff;
        font-size: 1.8rem;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        letter-spacing: 2px;

        div:nth-child(1) {
          font-size: 3.5rem;
          margin-bottom: 1em;
        }
      }
    }

    .box-inner {
      width: 500px;

      h1 {
        margin-top: 80px;
        text-align: center;
      }

      .el-form {
        width: 80%;
        margin: 50px auto 15px;
      }
    }
  }
}

@media screen and (max-width: 1260px) {
  .login-content-left {
    display: none;
  }

  .box {
    width: 500px;
  }
}

@media screen and (max-width: 750px) {
  // 铺满整个视口。选择器要写到与上面嵌套的 .container .box .box-inner 同级，才能覆盖 500px 的固定宽度
  .container .box,
  .container .box .box-inner {
    width: 100%;
    height: 100%;
    box-shadow: none;
    border-radius: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    h1 {
      margin-top: 0;
    }
  }

  .container .box {
    left: 0;
    top: 0;
    transform: none;
  }
}
</style>
