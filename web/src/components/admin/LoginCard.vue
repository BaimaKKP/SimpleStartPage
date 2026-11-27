<script setup>
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../../api/index.js'

const emit = defineEmits(['success'])

const formRef = ref()
const form = reactive({ username: '', password: '' })
const submitting = ref(false)

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function submit() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch {
    return
  }

  submitting.value = true
  try {
    await api.login(form.username.trim(), form.password)
    ElMessage.success('登录成功')
    emit('success')
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <el-card shadow="never" class="login-card">
      <div class="login-logo">
        <el-icon :size="30"><Monitor /></el-icon>
      </div>
      <h1 class="login-title">管理后台</h1>
      <p class="login-subtitle">登录后管理站点内容与主题</p>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="login-form"
        @submit.prevent="submit"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="form.username"
            size="large"
            placeholder="请输入管理员用户名"
            autocomplete="username"
            clearable
          />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            size="large"
            placeholder="请输入密码"
            autocomplete="current-password"
            show-password
            @keyup.enter="submit"
          />
        </el-form-item>
        <el-button
          type="primary"
          size="large"
          :loading="submitting"
          class="login-submit"
          @click="submit"
        >
          登录
        </el-button>
      </el-form>

      <p class="login-foot">仅限管理员访问</p>
    </el-card>
  </div>
</template>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
  background:
    radial-gradient(900px 520px at 12% 12%, rgba(79, 124, 255, 0.16), transparent 60%),
    radial-gradient(760px 460px at 88% 0%, rgba(155, 107, 255, 0.14), transparent 62%),
    #f4f7fc;
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 10px;
  border: 1px solid #e8ecf4;
  border-radius: 20px;
  box-shadow: 0 24px 60px -32px rgba(30, 52, 110, 0.35);
}

.login-card :deep(.el-card__body) {
  padding: 32px 30px 24px;
}

.login-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 58px;
  height: 58px;
  margin-bottom: 20px;
  border-radius: 16px;
  background: linear-gradient(135deg, #5b8cff 0%, #9b6bff 100%);
  color: #fff;
  box-shadow: 0 14px 28px -14px rgba(79, 124, 255, 0.7);
}

.login-title {
  color: #172033;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.login-subtitle {
  margin-top: 6px;
  color: #8b95a7;
  font-size: 13px;
}

.login-form {
  margin-top: 26px;
}

.login-form :deep(.el-form-item__label) {
  color: #4a5568;
  font-weight: 500;
}

.login-submit {
  width: 100%;
  margin-top: 6px;
}

.login-foot {
  margin-top: 22px;
  color: #a3abba;
  font-size: 12px;
  text-align: center;
}
</style>
