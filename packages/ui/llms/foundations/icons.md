# Icons

> Every icon class of `@aziontech/icons`, grouped as Azion (products, product features, platform, solutions, services), Interface (arrows, actions, status, files, media, communication, commerce, people, devices, data, l…

yout, objects, git) and External (frameworks, AI models, developer tools, languages, online services). A monochrome icon is `az az-<name>`, coloured by the text colour; a colour logo is `az-color az-<name>`. Pick an icon by what it stands for: a product icon names only that product. Import `@aziontech/icons` once at the app entry (the font); the colour logos come with the Azion UI stylesheet, compiled only for the classes written whole in your sources. An `icon` prop takes the class string.

774 names. These are the only values the components accept. An unknown class renders nothing. The MCP tool `list_assets({ kind: "icons" })` returns the same list (with a `query` to filter), and `catalog.json#assets.icons` points at it as data.

Used by: [Alert](../components/alert.md), [ArtifactPreview](../components/artifact-preview.md), [Avatar](../components/avatar.md), [Button](../components/button.md), [Combobox](../components/combobox.md), [CopyButton](../components/copy-button.md), [DocCard](../components/doc-card.md), [DocItem](../components/doc-item.md), [DocPrompt](../components/doc-prompt.md), [EmptyState](../components/empty-state.md), [FeatureItem](../components/feature-item.md), [FileDropzone](../components/file-dropzone.md), [HighlightButton](../components/highlight-button.md), [IconButton](../components/icon-button.md), [Link](../components/link.md), [ListState](../components/list-state.md), [SettingsGroup](../components/settings-group.md), [SplitButton](../components/split-button.md), [Tag](../components/tag.md).

## Usage

```vue
<script setup>
  import '@aziontech/icons'
  import Button from '@aziontech/ui/button'
</script>

<template>
  <i class="az az-firewall" aria-hidden="true"></i>
  <i class="az az-trash" aria-hidden="true"></i>
  <i class="az-color az-react" aria-hidden="true"></i>
  <Button icon="az az-plus">Create</Button>
</template>
```

## Names

One page per group:

- [Azion](icons/azion.md): Products, Product features, Platform, Solutions, Services
- [Interface](icons/interface.md): Arrows, Actions, Status, Files, Media, Communication, Commerce, People, Devices, Data, Layout, Objects, Git
- [External](icons/external.md): Frameworks, Languages, AI models, AI tools, Developer tools, Databases, Content management, Observability and data, Identity and sign-in, Security services, Online services, Clouds and runtimes
