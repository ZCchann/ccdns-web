<script setup>
import {RouterView, useRouter, useRoute} from 'vue-router'
import {computed, ref} from "vue";
import {onMounted} from 'vue'
import {getUsername} from "@/utils/auth.js";


const router = useRouter()
const route = useRoute()
const currentUser = ref('')

// 过滤出可显示在菜单里的路由(排除详情页、无 name 的路由)
const visibleRoutes = computed(() => {
  return router.options.routes.filter(r => {
    return !r.path.includes(':') && r.name
  })
})

// 按 meta.group 分组:有 group 的聚合成子菜单,没有的平铺
const menuStructure = computed(() => {
  const groups = {}
  const flat = []

  visibleRoutes.value.forEach(r => {
    const group = r.meta?.group
    if (group) {
      if (!groups[group]) {
        groups[group] = []
      }
      groups[group].push(r)
    } else {
      flat.push(r)
    }
  })

  return {groups, flat}
})

// 当前激活的菜单项
const activeMenu = computed(() => {
  if (route.meta?.parentRoute) {
    return `/${route.meta.parentRoute}`
  }
  return route.path
})


// 登出
function logout() {
  localStorage.removeItem('token')
  router.push('/login')
}

// 解析 token 获取用户名
onMounted(() => {
  currentUser.value = getUsername()
})

</script>

<template>
  <RouterView v-if="route.meta.layout === 'empty'" class="full-screen" />

  <div v-else  class="common-layout">
    <el-container>
      <el-header>
        <div class="header-container">
          <div class="title">DNS管理平台</div>
          <div class="user-area">
            <span class="username">{{ currentUser }}</span>
            <button class="logout-btn" @click="logout">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                <polyline points="16 17 21 12 16 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              退出登录
            </button>
          </div>
        </div>
      </el-header>

      <el-container>
        <el-aside width="200px" height="100%">
          <el-menu
              router
              :default-active="activeMenu"
              height="100%"
          >
            <!-- 没有分组的路由,照常平铺 -->
            <el-menu-item
                v-for="r in menuStructure.flat"
                :key="r.path"
                :index="r.path"
            >
              <span>{{ r.name }}</span>
            </el-menu-item>

            <!-- 有分组的路由,用 el-sub-menu 折叠 -->
            <el-sub-menu
                v-for="(routes, groupName) in menuStructure.groups"
                :key="groupName"
                :index="groupName"
            >
              <template #title>
                <span>{{ groupName }}</span>
              </template>
              <el-menu-item
                  v-for="r in routes"
                  :key="r.path"
                  :index="r.path"
              >
                <span>{{ r.name }}</span>
              </el-menu-item>
            </el-sub-menu>
          </el-menu>
        </el-aside>
        <el-main>
          <RouterView/>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<style>
/* 添加全局样式 */
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

#app {
  height: 100%;
  width: 100%;
}
.full-screen {
  height: 100%;
  width: 100%;
  display: block;
}
</style>

<style scoped>
.el-header {
  background-color: #409EFF;
  color: white;
  line-height: 60px;
  font-size: 20px;
  font-weight: bold;
  padding: 0 20px;
}

.el-aside {
  background-color: #fff;
  border-right: solid 1px #e6e6e6;
  height: 100%;
}

.el-main {
  padding: 20px;
  height: 100%;
  flex: 1;
  overflow: auto;
}

.el-menu {
  border-right: none;
  height: 100%;
}

.common-layout {
  height: 100%;
  width: 100%;
  position: fixed;
  top: 0;
  left: 0;
}

.el-container {
  height: 100%;
  width: 100%;
}

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
}

.title {
  font-size: 20px;
  font-weight: bold;
  color: white;
}

.icon {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: white;
}

.user-area {
  display: flex;
  align-items: center;
  gap: 16px;
}

.username {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: white;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}
.logout-btn:hover {
  background: rgba(255, 255, 255, 0.22);
}
.logout-btn svg {
  width: 15px;
  height: 15px;
}

</style>