import SplitButton from '@aziontech/webkit/splitbutton';

export default {
  title: 'PrimeVue/SplitButton',
  component: SplitButton,
  tags: ['autodocs'],
  argTypes: {
    label: {
      control: 'text',
      description: 'Button label'
    },
    severity: {
      control: 'select',
      options: [undefined, 'secondary', 'success', 'info', 'warning', 'danger', 'contrast'],
      description: 'Severity type'
    }
  }
};

export const Basic = {
  args: {
    label: 'Save',
    model: [
      { label: 'Update', icon: 'pi pi-refresh' },
      { label: 'Delete', icon: 'pi pi-times' }
    ]
  }
};

export const Severities = {
  render: () => ({
    components: { SplitButton },
    data() {
      return {
        items: [
          { label: 'Update', icon: 'pi pi-refresh' },
          { label: 'Delete', icon: 'pi pi-times' }
        ]
      };
    },
    template: `
      <div class="flex flex-wrap gap-2">
        <SplitButton label="Primary" :model="items" />
        <SplitButton label="Secondary" :model="items" severity="secondary" />
        <SplitButton label="Success" :model="items" severity="success" />
        <SplitButton label="Info" :model="items" severity="info" />
      </div>
    `
  })
};

export const Outlined = {
  args: {
    label: 'Save',
    outlined: true,
    model: [
      { label: 'Save As', icon: 'pi pi-save' },
      { label: 'Export', icon: 'pi pi-download' }
    ]
  }
};

export const Sizes = {
  render: () => ({
    components: { SplitButton },
    data() {
      return {
        items: [
          { label: 'Update', icon: 'pi pi-refresh' },
          { label: 'Delete', icon: 'pi pi-times' }
        ]
      };
    },
    template: `
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center gap-2">
          <SplitButton label="Small" size="small" :model="items" />
          <SplitButton label="Small" size="small" icon="pi pi-plus" severity="secondary" :model="items" />
          <SplitButton label="Small" size="small" icon="pi pi-plus" severity="secondary" :model="items" disabled />
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <SplitButton label="Default" :model="items" />
          <SplitButton label="Default" icon="pi pi-plus" severity="secondary" :model="items" />
          <SplitButton label="Default" icon="pi pi-plus" severity="secondary" :model="items" disabled />
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <SplitButton label="Large" size="large" :model="items" />
          <SplitButton label="Large" size="large" icon="pi pi-plus" severity="secondary" :model="items" />
          <SplitButton label="Large" size="large" icon="pi pi-plus" severity="secondary" :model="items" disabled />
        </div>
      </div>
    `
  })
};
