import { registry } from '../../../frontend/src/plugin-registry';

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
