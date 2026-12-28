'use strict'
;(() => {
  const form = document.querySelector('#feedback form')
  const button = form.querySelector('button')
  const status = form.querySelector('[role=status]')
  const message = form.elements.feedback
  button.disabled = false
  form.onsubmit = async event => {
    event.preventDefault()
    if (button.disabled) return
    if (!message.value.trim()) {
      status.textContent = 'Write a message before sending.'
      message.focus()
      return
    }
    const body = JSON.stringify(Object.fromEntries(new FormData(form)))
    button.disabled = true
    button.textContent = 'Sending…'
    status.textContent = ''
    for (const field of form.elements) field.readOnly = true
    try {
      const response = await fetch('/feedback', {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body,
        signal: AbortSignal.timeout(15000), redirect: 'error'
      })
      if (response.status === 429) {
        status.textContent = 'Too many messages. Please try again in a minute.'
      } else if (response.status === 201) {
        form.reset()
        status.textContent = 'Thank you! Your feedback was saved.'
      } else {
        status.textContent = 'Couldn’t save your feedback. Please try again.'
      }
    } catch {
      status.textContent = 'Couldn’t confirm delivery. Check your connection and try again.'
    } finally {
      for (const field of form.elements) field.readOnly = false
      button.disabled = false
      button.textContent = 'Send feedback'
      status.focus()
    }
  }
})()
