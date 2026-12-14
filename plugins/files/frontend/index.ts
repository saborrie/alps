import { html } from 'lit';
import { registry } from '../../../frontend/src/plugin-registry';

registry.registerSettingsTab({
    id: 'files',
    pluginId: 'files',
    labelKey: 'navigation.files',
    icon: 'folder',
    component: 'alps-files-settings',
    load: () => import('./files-settings'),
});

registry.registerRoute({
    path: '/files/*',
    component: 'files-page',
    pluginId: 'files',
    load: () => import('./files-page'),
});

registry.registerNavTab({
    id: 'files',
    pluginId: 'files',
    labelKey: 'navigation.files',
    icon: 'folder',
    order: 40
});

// "Attach from Files" in the composer's toolbar. The picker's module loads the
// first time a composer draws its toolbar; the element upgrades when it lands.
let attachLoaded: Promise<unknown> | null = null;
registry.registerHook('composer:toolbar', (payload: any) => {
    attachLoaded ??= import('./files-attach');
    return html`<files-attach-button .composer=${payload.composer}></files-attach-button>`;
}, 'files');
