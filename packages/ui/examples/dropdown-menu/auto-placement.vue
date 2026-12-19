<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import DropdownMenuRoot from '@aziontech/ui/dropdown-menu-root'
  import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'
</script>

<template>
  <div class="relative h-[28rem] w-full border border-dashed border-(--border-muted)">
    <p
      class="absolute inset-x-(--spacing-md) top-1/2 mx-auto max-w-md -translate-y-1/2 text-center text-body-sm text-(--text-muted)"
    >
      All four triggers use <code>side="auto"</code>.<br />
      Each panel resolves to the best-fitting corner based on its position in the viewport.
    </p>

    <div class="absolute top-(--spacing-md) start-(--spacing-md)">
      <DropdownMenuRoot side="auto">
        <DropdownMenuTrigger>
          <Button
            variant="outline"
            label="top-start trigger"
          />
        </DropdownMenuTrigger>
        <DropdownMenuGroup>
          <DropdownMenuItem
            value="a"
            label="Option A"
          />
          <DropdownMenuItem
            value="b"
            label="Option B"
          />
        </DropdownMenuGroup>
      </DropdownMenuRoot>
    </div>

    <div class="absolute top-(--spacing-md) end-(--spacing-md)">
      <DropdownMenuRoot side="auto">
        <DropdownMenuTrigger>
          <Button
            variant="outline"
            label="top-end trigger"
          />
        </DropdownMenuTrigger>
        <DropdownMenuGroup>
          <DropdownMenuItem
            value="a"
            label="Option A"
          />
          <DropdownMenuItem
            value="b"
            label="Option B"
          />
        </DropdownMenuGroup>
      </DropdownMenuRoot>
    </div>

    <div class="absolute bottom-(--spacing-md) start-(--spacing-md)">
      <DropdownMenuRoot side="auto">
        <DropdownMenuTrigger>
          <Button
            variant="outline"
            label="bottom-start trigger"
          />
        </DropdownMenuTrigger>
        <DropdownMenuGroup>
          <DropdownMenuItem
            value="a"
            label="Option A"
          />
          <DropdownMenuItem
            value="b"
            label="Option B"
          />
        </DropdownMenuGroup>
      </DropdownMenuRoot>
    </div>

    <div class="absolute bottom-(--spacing-md) end-(--spacing-md)">
      <DropdownMenuRoot side="auto">
        <DropdownMenuTrigger>
          <Button
            variant="outline"
            label="bottom-end trigger"
          />
        </DropdownMenuTrigger>
        <DropdownMenuGroup>
          <DropdownMenuItem
            value="a"
            label="Option A"
          />
          <DropdownMenuItem
            value="b"
            label="Option B"
          />
        </DropdownMenuGroup>
      </DropdownMenuRoot>
    </div>
  </div>
</template>
