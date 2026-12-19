'use strict'

import fs from 'fs'
import path from 'path'
import pug from 'pug'

export default (convertedFile) => {
  let emailVars = {
    app_name: process.env.APP_NAME,
    app_uri: process.env.APP_URI,

    msg_greeting: 'Hello',
    msg_regards: 'Regards',
    msg_text: process.env.APP_NAME + ' recorded this airing.',

    // act_uri: 'http://deva.co/act',
    // act_text: 'Play File',
  }

  let form = new FormData()
  form.append(
    'from',
    `${process.env.MAIL_FROM_NAME} <${process.env.MAIL_FROM_EMAIL}>`,
  )
  form.append('to', process.env.MAIL_TO)
  form.append('subject', process.env.MAIL_SUBJECT)
  form.append('html', pug.renderFile('views/email.pug', emailVars))

  if (convertedFile) {
    form.append(
      'attachment',
      new Blob([fs.readFileSync(convertedFile)]),
      path.basename(convertedFile),
    )
  }

  let host = process.env.MAILGUN_HOST || 'api.mailgun.net'
  let auth = Buffer.from('api:' + process.env.MAILGUN_KEY).toString('base64')

  fetch(`https://${host}/v3/${process.env.MAILGUN_DOMAIN}/messages`, {
    method: 'POST',
    headers: { Authorization: 'Basic ' + auth },
    body: form,
  })
    .then(async (response) => {
      let body = await response.text()

      if (!response.ok) {
        throw new Error(`Mailgun ${response.status}: ${body}`)
      }

      if (process.env.LOG_VERBOSE) {
        console.log('Notification sent.', body)
      }
    })
    .catch((error) => console.error(error))
}
