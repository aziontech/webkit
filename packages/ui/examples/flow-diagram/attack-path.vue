<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'internet', title: 'From the internet', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'aws', title: 'Amazon Web Services', icon: 'az-color az-amazon-web-services' }
  ]
  const nodes = [
    { id: 'users', title: 'Customers', type: 'user', group: 'internet' },
    { id: 'attackers', title: 'Attackers', type: 'attacker', group: 'internet' },
    { id: 'waf', title: 'WAF', icon: 'az az-waf', group: 'azion' },
    { id: 'functions', title: 'Functions', icon: 'az az-functions', group: 'azion' },
    {
      id: 'store',
      title: 'Store',
      icon: 'az-color az-amazon-eks',
      description: 'Amazon EKS',
      group: 'aws'
    },
    {
      id: 'test',
      title: 'Test server',
      type: 'server',
      icon: 'az-color az-amazon-ec2',
      description: 'Log4j flaw',
      status: 'Critical',
      severity: 'danger',
      group: 'aws'
    },
    {
      id: 'role',
      title: 'Admin role',
      type: 'identity',
      icon: 'az-color az-aws-iam',
      description: 'AWS IAM',
      group: 'aws'
    },
    {
      id: 'records',
      title: 'Customer records',
      icon: 'az-color az-amazon-rds',
      description: 'Amazon RDS',
      status: 'Sensitive data',
      severity: 'warning',
      group: 'aws'
    }
  ]
  const edges = [
    { from: 'users', to: 'waf' },
    { from: 'attackers', to: 'waf' },
    { from: 'waf', to: 'functions' },
    { from: 'functions', to: 'store' },
    { from: 'store', to: 'records' },
    { from: 'attackers', to: 'test', severity: 'danger', step: 1 },
    { from: 'test', to: 'role', severity: 'danger', step: 2 },
    { from: 'role', to: 'records', severity: 'danger', step: 3 }
  ]
  const path = ['attackers', 'test', 'role', 'records']
  const steps = [
    'An attacker reaches the test server, open to the internet, and uses its Log4j flaw to run commands.',
    'The server holds an admin role, which the attacker takes.',
    'The role can read the customer records.'
  ]
</script>

<template>
  <div class="flex flex-col gap-(--spacing-md)">
    <FlowDiagram
      movable
      show-controls
      :nodes="nodes"
      :groups="groups"
      :edges="edges"
      :highlighted-keys="path"
      aria-label="Attack path to the customer records"
    />
    <ol
      class="m-0 flex list-decimal flex-col gap-(--spacing-2xs) ps-(--spacing-2xl) text-body-sm text-(--text-muted)"
    >
      <li
        v-for="step in steps"
        :key="step"
      >
        {{ step }}
      </li>
    </ol>
  </div>
</template>
