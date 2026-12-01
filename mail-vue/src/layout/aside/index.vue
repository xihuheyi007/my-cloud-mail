<template>
  <el-scrollbar class="scroll">
    <div>
      <div class="title" :class="{ 'title-display': titleUsesDisplayFont }">
        <img class="logo" :src="logoUrl" alt="" />
        <div>{{settingStore.settings.title}}</div>
      </div>
      <button v-if="hasPerm('email:send')" class="compose-bar" type="button" @click="openCompose">
        <Icon icon="hugeicons:quill-write-01" width="22" height="22" />
        <span>{{ $t('compose') }}</span>
      </button>
      <el-menu :collapse="false" :default-active="activeMenu" :key="activeMenu" text-color="#fff" active-text-color="#fff"
               style="margin-top: 6px" @select="handleSelect">
        <el-menu-item index="email"
                      :class="route.meta.name === 'email' ? 'choose-item' : ''">
          <Icon icon="hugeicons:mailbox-01" width="20" height="20" />
          <span class="menu-name" style="margin-left: 16px">{{$t('inbox')}}</span>
        </el-menu-item>
        <el-menu-item index="send" v-if="hasPerm('email:send')"
                      :class="route.meta.name === 'send' ? 'choose-item' : ''">
          <Icon icon="cil:send" width="20" height="20" />
          <span class="menu-name" style="margin-left: 16px">{{$t('sent')}}</span>
        </el-menu-item>
        <el-menu-item index="draft" v-if="hasPerm('email:send')"
                      :class="route.meta.name === 'draft' ? 'choose-item' : ''">
          <Icon icon="ep:document" width="19" height="19" />
          <span class="menu-name" style="margin-left: 17px">{{$t('drafts')}}</span>
        </el-menu-item>
        <el-menu-item index="star"
                      :class="route.meta.name === 'star' ? 'choose-item' : ''">
          <Icon icon="solar:star-line-duotone" width="20" height="20" />
          <span class="menu-name" style="margin-left: 16px">{{$t('starred')}}</span>
        </el-menu-item>
        <el-menu-item index="setting"
                      :class="route.meta.name === 'setting' ? 'choose-item' : ''">
          <Icon icon="fluent:settings-48-regular" width="20" height="20" />
          <span class="menu-name" style="margin-left: 16px">{{$t('settings')}}</span>
        </el-menu-item>
        <template v-if="hasManagePerm">
          <div class="manage-title">
            <div>{{$t('manage')}}</div>
          </div>
          <el-menu-item index="analysis" v-if="hasPerm('analysis:query')"
                        :class="route.meta.name === 'analysis' ? 'choose-item' : ''">
            <Icon icon="fluent:data-pie-20-regular" width="24" height="24" />
            <span class="menu-name" style="margin-left: 13px">{{$t('analytics')}}</span>
          </el-menu-item>
          <el-menu-item index="user" v-if="hasPerm('user:query')"
                        :class="route.meta.name === 'user' ? 'choose-item' : ''">
            <Icon icon="si:user-alt-2-line" width="20" height="20" />
            <span class="menu-name" style="margin-left: 16px">{{$t('allUsers')}}</span>
          </el-menu-item>
          <el-menu-item index="all-email" v-if="hasPerm('all-email:query')"
                        :class="route.meta.name === 'all-email' ? 'choose-item' : ''">
            <Icon icon="fluent:mail-list-28-regular" width="22" height="22" />
            <span class="menu-name" style="margin-left: 15px">{{$t('allMail')}}</span>
          </el-menu-item>
          <el-menu-item index="role" v-if="hasPerm('role:query')"
                        :class="route.meta.name === 'role' ? 'choose-item' : ''">
            <Icon icon="fluent:lock-closed-16-regular" width="22" height="22" />
            <span class="menu-name" style="margin-left: 15px">{{$t('permissions')}}</span>
          </el-menu-item>
          <el-menu-item index="reg-key" v-if="hasPerm('reg-key:query')"
                        :class="route.meta.name === 'reg-key' ? 'choose-item' : ''">
            <Icon icon="fluent:fingerprint-20-filled" width="22" height="22" />
            <span class="menu-name" style="margin-left: 15px">{{$t('inviteCode')}}</span>
          </el-menu-item>
          <el-menu-item index="sys-setting" v-if="hasPerm('setting:query')"
                        :class="route.meta.name === 'sys-setting' ? 'choose-item' : ''">
            <Icon icon="eos-icons:system-ok-outlined" width="18" height="18" />
            <span class="menu-name" style="margin-left: 17px">{{$t('SystemSettings')}}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </div>
  </el-scrollbar>
</template>

<script setup>
import router from "@/router/index.js";
import {computed} from "vue";
import { useRoute } from "vue-router";
import {Icon} from "@iconify/vue";
import {useSettingStore} from "@/store/setting.js";
import {useUiStore} from "@/store/ui.js";
import {hasPerm} from "@/perm/perm.js";

const settingStore = useSettingStore();
const uiStore = useUiStore();
const route = useRoute();
const logoUrl = `${import.meta.env.BASE_URL}mail.png`
const titleUsesDisplayFont = computed(() => !/\p{Script=Han}/u.test(settingStore.settings.title || ''))

function openCompose() {
  uiStore.writerRef.open()
}

const managePerms = ['all-email:query', 'user:query', 'role:query', 'setting:query', 'analysis:query', 'reg-key:query']
const hasManagePerm = computed(() => managePerms.some(key => hasPerm(key)))

const activeMenu = computed(() => route.meta.name || 'email')

function handleSelect(index) {
  if (route.meta.name === index) return
  router.push({name: index})
}

</script>

<style lang="scss" scoped>

@font-face {
  font-family: "BAHAMASB";
  src: url("/fonts/BAHAMASB.woff") format("woff");
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

.title {
  margin: 10px 6px;
  height: 45px;
  border-radius: 6px;
  display: flex;
  position: relative;
  font-size: 18px;
  font-weight: 600;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  color: #ffffff;
  transition: all 0.3s ease;
  max-width: 240px;
  padding: 0 10px;
  > div {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    max-width: calc(240px - 20px - 32px - 5px);
  }

  .logo {
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    object-fit: contain;
  }

  .user-right-icon {
    align-self: center;
    position: absolute;
    font-size: 12px;
    right: 8px;
    color: #ffffff;
  }

}

.title.title-display {
  font-family: "BAHAMASB", Inter, "Helvetica Neue", Helvetica, sans-serif;
  font-size: 22px;
  font-weight: normal;
}

.compose-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: calc(100% - 24px);
  height: 42px;
  margin-right: 12px;
  margin-left: 12px;
  margin-bottom: 15px;
  border: 0;
  border-radius: 8px;
  background: #1890ff;
  color: #ffffff;
  font-family: inherit;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;

  &:hover {
    background: #1064c0;
  }

  @media (max-width: 767px) {
    display: none;
  }
}

.manage-title {
  margin-top: 12px;
  padding-left: 20px;
  color: #fff;
}

.el-menu-item {
  margin: 3px 12px !important;
  border-radius: 6px;
  height: 36px;
  padding: 10px !important;
  display: flex;
  align-items: center;
  gap: 12px;
}

.el-menu-item :deep(.iconify) {
  width: 24px;
  display: flex;
  justify-content: center;
  flex-shrink: 0;
}

.choose-item {
  font-weight: 400;
  background: var(--aside-menu-active-background) !important;
  backdrop-filter: blur(4px);
}

@media (hover: hover) {
  .el-menu-item:hover {
    background: rgba(255, 255, 255, 0.08) !important;
  }
}

.menu-name {
  user-select: none;
}


:deep(.el-scrollbar__wrap--hidden-default ) {
  background: var(--aside-background) !important;
}

:deep(.el-menu-item) {
  background: var(--aside-background);
}

:deep(.el-menu) {
  background: var(--aside-background);
}

.el-menu {
  border-right: 0;
  width: 260px;
}

:deep(.el-divider__text) {
  background: var(--aside-backgound);
  color: #FFFFFF;
}

.scroll {

}
</style>
