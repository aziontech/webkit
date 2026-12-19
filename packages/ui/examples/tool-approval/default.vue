<script setup>
  import KeyValueList from '@aziontech/ui/key-value-list'
  import ToolApproval from '@aziontech/ui/tool-approval'
  import { ref } from 'vue'

  const status = ref('pending')
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <ToolApproval
      title="Allow `azion deploy --env production`?"
      description="Deploys the current build of storefront to production. The previous version stays available for rollback."
      approve-label="Deploy"
      :status="status"
      @approve="status = 'approved'"
      @deny="status = 'denied'"
    >
      <div
        class="rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised) p-(--spacing-sm)"
      >
        <KeyValueList
          variant="split"
          aria-label="Command to run"
        >
          <KeyValueList.Item label="Command">
            <code class="text-body-code-sm [overflow-wrap:break-word] text-(--text-default)"
              >azion deploy <span class="whitespace-nowrap">--env production</span>{{ ' '
              }}<span class="whitespace-nowrap">--workload storefront</span></code
            >
          </KeyValueList.Item>
          <KeyValueList.Item label="Environment">production</KeyValueList.Item>
          <KeyValueList.Item label="Workload">storefront</KeyValueList.Item>
        </KeyValueList>
      </div>
    </ToolApproval>
  </div>
</template>
