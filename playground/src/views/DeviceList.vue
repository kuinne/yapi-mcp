<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { DeviceRecord, DeviceStatus } from '../api/device/types'
import { fetchDevicePaginationApi } from '../api/device'

const loading = ref(false)
const tableData = ref<DeviceRecord[]>([])
const total = ref(0)

const form = ref({
  name: '',
  type: '',
  status: undefined as DeviceStatus | undefined,
})
const page = ref(1)
const pageSize = ref(10)

const statusOptions = [
  { label: '全部', value: undefined },
  { label: '离线', value: 0 },
  { label: '在线', value: 1 },
  { label: '未绑定', value: 2 },
]

function statusLabel(s: DeviceStatus) {
  return statusOptions.find((o) => o.value === s)?.label ?? String(s)
}

async function loadList() {
  loading.value = true
  try {
    const res = await fetchDevicePaginationApi({
      page: page.value,
      size: pageSize.value,
      name: form.value.name || undefined,
      type: form.value.type || undefined,
      status: form.value.status,
    })
    tableData.value = res.records
    total.value = res.totalPage * res.size
  } catch (e) {
    ElMessage.error((e as Error).message || '加载设备列表失败')
  } finally {
    loading.value = false
  }
}

function onSearch() {
  page.value = 1
  loadList()
}

function onReset() {
  form.value = { name: '', type: '', status: undefined }
  page.value = 1
  loadList()
}

function onPageChange(p: number) {
  page.value = p
  loadList()
}

function onSizeChange(s: number) {
  pageSize.value = s
  page.value = 1
  loadList()
}

onMounted(() => loadList())
</script>

<template>
  <div class="page-device">
    <el-card class="search-card">
      <template #header>
        <span>搜索条件</span>
      </template>
      <el-form :model="form" inline>
        <el-form-item label="设备名称">
          <el-input v-model="form.name" placeholder="请输入" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="设备类型">
          <el-input v-model="form.type" placeholder="请输入" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" placeholder="全部" clearable style="width: 120px">
            <el-option
              v-for="opt in statusOptions.filter((o) => o.value !== undefined)"
              :key="String(opt.value)"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="onSearch">搜索</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <span>设备列表</span>
      </template>
      <el-table v-loading="loading" :data="tableData" stripe border style="width: 100%">
        <el-table-column prop="id" label="设备 ID" min-width="120" />
        <el-table-column prop="name" label="设备名称" min-width="120" />
        <el-table-column prop="type" label="设备类型" min-width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : row.status === 2 ? 'warning' : 'info'">
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @current-change="onPageChange"
          @size-change="onSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.page-device {
  padding: 16px;
}
.search-card {
  margin-bottom: 16px;
}
.pagination-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
