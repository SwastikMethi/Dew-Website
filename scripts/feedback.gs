function doPost(event) {
  const properties = PropertiesService.getScriptProperties()
  const secret = properties.getProperty('ALERT_SECRET')
  const recipient = properties.getProperty('ALERT_TO')
  try {
    if (secret && recipient && JSON.parse(event.postData.contents).secret === secret) {
      MailApp.sendEmail(recipient, 'New Dew feedback', 'A message was saved. Review feedback in Cloudflare D1.')
      return ContentService.createTextOutput('sent')
    }
  } catch {
    // Keep request details and account errors out of the response.
  }
  return ContentService.createTextOutput('failed')
}
