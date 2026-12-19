'use strict'

import { exec } from 'child_process'

let begin = (outputFile) => exec(`arecord -q -f cd ${outputFile}`)

let end = (processName = 'arecord') => exec(`pkill ${processName}`)

export default { begin, end }
