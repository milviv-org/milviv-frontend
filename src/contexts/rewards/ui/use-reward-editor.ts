import { useDocumentVisibility } from '@vueuse/core'
import { ref, watch } from 'vue'

import { toast } from '@/shared/ui'
import { createEditor } from '@/shared/vue/editor'

import { emptyRewardDraft, rewardDraftOf } from '../domain/reward-draft'

/** Форма награды. Умеет пропасть сразу, без анимации, когда скрытые награды закрылись. */
export function useRewardEditor() {
  const editor = createEditor(emptyRewardDraft, rewardDraftOf)
  const visibility = useDocumentVisibility()
  const isInterrupted = ref(false)

  function interrupt() {
    editor.reset()
    isInterrupted.value = true
  }

  // Скрытые закрываются, когда вкладку свернули. Говорим об этом, когда пользователь вернулся.
  watch([isInterrupted, visibility], () => {
    if (!isInterrupted.value || visibility.value === 'hidden') return
    isInterrupted.value = false
    toast.show({
      kind: 'info',
      title: 'Скрытые награды закрыты',
      text: 'Изменения не сохранены.',
    })
  })

  return { ...editor, interrupt }
}
