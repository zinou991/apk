<template>
  <Modal :show="uiStore.showWalletModal" title="Add Wallet" @close="uiStore.closeWalletModal">
    <AddWalletForm />
  </Modal>
</template>

<script setup lang="ts">
import Modal from './Modal.vue'
import AddWalletForm from './AddWalletForm.vue'
import { useUIStore } from '@/stores/ui'
const uiStore = useUIStore()
</script>

<style scoped>
</style>
