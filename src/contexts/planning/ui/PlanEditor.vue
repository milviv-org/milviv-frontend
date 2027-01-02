<script setup lang="ts">
import { onScopeDispose } from 'vue'

import PlanForm from './form/PlanForm.vue'
import { usePlanning } from './planning-injection'

/** Место для формы плана. Каркас ставит его один раз, открывают форму через `editor`. */
const { editor } = usePlanning()
const { request, isOpen } = editor

onScopeDispose(() => editor.reset())
</script>

<template>
  <PlanForm
    v-if="request"
    :key="request.id"
    v-model:open="isOpen"
    :plan="request.item"
    :initial="request.draft"
  />
</template>
