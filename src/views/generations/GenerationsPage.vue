<template>
  <div class="page-container">
    <header class="d-flex justify-content-between align-items-center mb-4">
      <div><h1 class="h3 mb-1">Generations</h1><p class="text-secondary mb-0">Manage student intake batches.</p></div>
      <button v-if="auth.hasPermission('create-generations')" class="btn btn-primary" @click="openCreate">Add generation</button>
    </header>
    <div v-if="error" class="alert alert-danger">{{ error }}</div>
    <div v-if="loading" class="text-secondary py-4">Loading generations…</div>
    <div v-else class="card"><div class="table-responsive"><table class="table align-middle mb-0">
      <thead><tr><th>Generation</th><th>Year</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
      <tbody><tr v-for="item in generations" :key="item.id"><td>{{ item.name }}</td><td>{{ item.year }}</td><td><span class="badge" :class="item.is_current ? 'text-bg-success' : 'text-bg-secondary'">{{ item.is_current ? 'Current' : 'Archived' }}</span></td><td class="text-end"><button v-if="auth.hasPermission('update-generations')" class="btn btn-sm btn-outline-primary me-2" @click="openEdit(item)">Edit</button><button v-if="auth.hasPermission('delete-generations')" class="btn btn-sm btn-outline-danger" @click="remove(item)">Delete</button></td></tr><tr v-if="!generations.length"><td colspan="4" class="text-center text-secondary py-4">No generations yet.</td></tr></tbody>
    </table></div></div>
    <div v-if="editing" class="modal-backdrop-custom"><form class="modal-card-custom" @submit.prevent="save"><h2 class="h5">{{ editing.id ? 'Edit generation' : 'Add generation' }}</h2><label class="form-label mt-3">Year</label><input v-model.number="editing.year" class="form-control" type="number" min="1900" max="2200" required><div class="form-check mt-3"><input id="current" v-model="editing.is_current" class="form-check-input" type="checkbox"><label class="form-check-label" for="current">Current generation</label></div><div class="d-flex justify-content-end gap-2 mt-4"><button type="button" class="btn btn-outline-secondary" @click="editing = null">Cancel</button><button class="btn btn-primary" :disabled="saving">Save</button></div></form></div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { getGenerations, createGeneration, updateGeneration, deleteGeneration, type Generation } from '@/services/generationService'
const auth = useAuthStore()
const generations = ref<Generation[]>([])
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const editing = ref<{ id?: number; year: number; is_current: boolean } | null>(null)
async function load() { loading.value = true; error.value = ''; try { generations.value = (await getGenerations()).data } catch (e: any) { error.value = e.response?.data?.message || 'Could not load generations.' } finally { loading.value = false } }
function openCreate() { editing.value = { year: new Date().getFullYear(), is_current: false } }
function openEdit(item: Generation) { editing.value = { id: item.id, year: item.year, is_current: item.is_current } }
async function save() { if (!editing.value) return; saving.value = true; error.value = ''; try { const form = { year: editing.value.year, is_current: editing.value.is_current }; if (editing.value.id) await updateGeneration(editing.value.id, form); else await createGeneration(form); editing.value = null; await load() } catch (e: any) { error.value = e.response?.data?.message || 'Could not save generation.' } finally { saving.value = false } }
async function remove(item: Generation) { if (!window.confirm(`Delete ${item.name}?`)) return; error.value = ''; try { await deleteGeneration(item.id); await load() } catch (e: any) { error.value = e.response?.data?.message || 'Could not delete generation.' } }
onMounted(load)
</script>
<style scoped>
.modal-backdrop-custom{position:fixed;inset:0;background:#0f172a80;display:grid;place-items:center;z-index:2000;padding:1rem}.modal-card-custom{background:white;border-radius:14px;padding:1.5rem;width:min(100%,420px);box-shadow:0 20px 60px #0003}
</style>
