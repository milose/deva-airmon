'use strict'

import os from 'os'
import sleep from 'sleep'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)

let prevValue = true
let push = null
let release = null

let momentary = (channel, onPush, onRelease) => {
  push = onPush
  release = onRelease

  let gpio

  // Check if raspberry
  if (os.arch() === 'arm') {
    gpio = require('rpi-gpio')

    gpio.on('change', debounce)

    // Setup listener
    gpio.setup(channel, gpio.DIR_IN, gpio.EDGE_BOTH)
  }
}

let debounce = (channel, value) => {
  if (!value && prevValue) {
    push()
  }

  if (value) {
    release()
  }

  prevValue = value

  sleep.usleep(99000)
}

export default { momentary }
