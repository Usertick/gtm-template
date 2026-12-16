# Usertick for Google Tag Manager

The Community Template Gallery tag template for [Usertick](https://usertick.com), the survey and feedback platform.

- **Load Usertick** loads your site's Usertick file (`https://cdn.usertick.com/s/<site ID>.js`), so your website surveys
  show on the pages the tag fires on. Fire it on All Pages.
- **Send a custom event** sends an event, with optional properties, that opens a survey whose trigger is Custom event with
  the same name, such as `purchase_completed` after a checkout. It loads Usertick too, so it works without the other tag.

Find the site ID in Usertick under Settings, Sites, Install code: the part of the install code between `/s/` and `.js`.
Usertick's documentation: https://docs.usertick.com/installation/google-tag-manager

## Develop

`template.tpl` is built from `src/` (the parameters, the sandboxed code, its Tag Manager tests and the thumbnail):

```sh
npm test         # the code with Tag Manager's APIs mocked, and template.tpl against src/ and its permissions
npm run build    # writes template.tpl after a change in src/
```

`template.tpl` carries the same cases as Tag Manager tests, run under Tests in the template editor after importing it.

## License

Apache License 2.0, as the Community Template Gallery requires.
