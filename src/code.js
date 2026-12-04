// Usertick for Google Tag Manager: loads the site's Usertick file and, as the second action, sends a custom event that a
// survey's Custom event trigger listens for. Sandboxed JavaScript: only the APIs below, no regular expressions.
const injectScript = require('injectScript');
const encodeUriComponent = require('encodeUriComponent');
const copyFromWindow = require('copyFromWindow');
const callInWindow = require('callInWindow');
const createQueue = require('createQueue');
const makeTableMap = require('makeTableMap');

const url = 'https://cdn.usertick.com/s/' + encodeUriComponent(data.siteId.toLowerCase()) + '.js';

if (data.action === 'event') {
  const properties = data.eventProperties && data.eventProperties.length ? makeTableMap(data.eventProperties, 'name', 'value') : undefined;
  // With the widget, or the stub its site file sets first, on the page, Usertick.trigger takes the event. Before either
  // has run, the event waits on window._utCustomEventQueue, where the stub's own trigger puts it and the widget reads it
  // when it starts.
  if (copyFromWindow('Usertick._loaded') === true || copyFromWindow('Usertick._q')) {
    callInWindow('Usertick.trigger', data.eventName, properties);
  } else {
    createQueue('_utCustomEventQueue')([data.eventName, properties]);
  }
}

// Every action loads the site's file, once per page (the cache token), so an event tag works without a load tag.
injectScript(url, data.gtmOnSuccess, data.gtmOnFailure, 'usertick');
