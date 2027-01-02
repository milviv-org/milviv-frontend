<script setup lang="ts">
import { ref } from 'vue'
import IconFolder from '~icons/lucide/folder-kanban'
import IconFolderPlus from '~icons/lucide/folder-plus'

import { AppButton, AppEmptyState, AppPagedList, AppSection } from '@/shared/ui'

import CardGrid from '../CardGrid.vue'
import CardGridSkeleton from '../CardGridSkeleton.vue'
import ProjectCard from '../projects/ProjectCard.vue'
import { useProjectList } from '../projects/use-project-list'
import { useWork } from '../work-injection'

const { goalId } = defineProps<{ goalId: string }>()

const { editors } = useWork()
/** Не в адресе: там страница списка задач. */
const page = ref(1)
const { data, error, isLoading, reload } = useProjectList(() => ({
  filter: { status: null, goalId },
  page: page.value,
}))
</script>

<template>
  <AppSection title="Проекты цели">
    <template #action>
      <AppButton @click="editors.projects.create({ goalId })">
        <IconFolderPlus />Добавить проект
      </AppButton>
    </template>
    <AppPagedList v-model:page="page" :data :error :loading="isLoading" @retry="reload">
      <template #default="{ items }">
        <CardGrid label="Проекты цели" :columns="3">
          <ProjectCard
            v-for="{ project, progress } in items"
            :key="project.id"
            :project
            :progress
            :goal="null"
          />
        </CardGrid>
      </template>
      <template #skeleton><CardGridSkeleton label="Загрузка проектов" :columns="3" /></template>
      <template #empty>
        <AppEmptyState
          title="В цели пока нет проектов"
          text="Проект — крупный шаг к цели: например, «Грамматика» или «Разговорная практика»."
        >
          <template #icon><IconFolder /></template>
        </AppEmptyState>
      </template>
    </AppPagedList>
  </AppSection>
</template>
