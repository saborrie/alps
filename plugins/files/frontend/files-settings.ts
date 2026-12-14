import { customElement } from 'lit/decorators.js';
import { DavConnectionSettings } from '../../../frontend/src/components/dav-connection-settings';

/** Settings > Files: the WebDAV folder and login, as Calendar's and Contacts' connections. */
@customElement('alps-files-settings')
export class FilesSettings extends DavConnectionSettings {
  protected service = 'files' as const;
}
