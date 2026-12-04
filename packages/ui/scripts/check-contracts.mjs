#!/usr/bin/env node

import { runGate } from './lib/code-quality-gate.mjs'

process.exit(runGate('contracts'))
