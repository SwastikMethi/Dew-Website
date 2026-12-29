'use strict'
;(() => {
  const form = document.querySelector('#feedback form')
  const button = form.querySelector('button[type=submit]')
  const status = form.querySelector('[role=status]')
  const message = form.elements.feedback
  const picker = form.querySelector('#feedback-log')
  const review = form.querySelector('#log-review')
  const preview = form.querySelector('#log-preview')
  const remove = form.querySelector('#remove-log')
  let attachment, reading = false, selection = 0
  function clearLog() {
    selection++
    attachment = undefined
    reading = false
    picker.value = preview.value = ''
    review.hidden = true
  }
  if (picker) {
    remove.onclick = () => { clearLog(); picker.focus() }
    picker.onchange = async () => {
      const current = ++selection
      const file = picker.files[0]
      attachment = undefined
      review.hidden = true
      preview.value = ''
      reading = true
      status.textContent = ''
      try {
        if (!file) return
        const {logLimit, validLog, maskLog} = await import('./feedback-log.mjs')
        if (file.size > logLimit) throw Error()
        const text = await file.text()
        if (!validLog(text, file.name)) throw Error()
        const masked = maskLog(text)
        if (!validLog(masked, file.name)) throw Error()
        if (selection !== current) return
        attachment = {name: 'dew'+file.name.match(/\.[^.]+$/)[0].toLowerCase(), text: masked}
        preview.value = masked
        review.hidden = false
      } catch {
        if (selection !== current) return
        clearLog()
        status.textContent = 'Choose a text log (.log, .txt, .json or .jsonl) up to 512 KiB.'
      } finally {
        if (current === selection) reading = false
      }
    }
  }
  button.disabled = false
  form.onsubmit = async event => {
    event.preventDefault()
    if (button.disabled || reading) return
    if (!message.value.trim()) {
      status.textContent = 'Write a message before sending.'
      message.focus()
      return
    }
    const body = JSON.stringify({...Object.fromEntries(new FormData(form)), log: attachment})
    if (picker) picker.disabled = remove.disabled = true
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
        if (picker) clearLog()
        status.textContent = 'Thank you! Your feedback was saved.'
      } else {
        status.textContent = 'Couldn’t save your feedback. Please try again.'
      }
    } catch {
      status.textContent = 'Couldn’t confirm delivery. Check your connection and try again.'
    } finally {
      for (const field of form.elements) if (field !== preview) field.readOnly = false
      if (picker) picker.disabled = remove.disabled = false
      button.disabled = false
      button.textContent = 'Send feedback'
      status.focus()
    }
  }
})()
