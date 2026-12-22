import '@polymer/polymer/polymer-legacy.js';
import {IronSelectableBehavior} from '@polymer/iron-selector/iron-selectable.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/iron-pages/iron-pages.js';
import './kassa-loading-page.js';

// Lazily loaded modules (formerly <link rel="lazy-import">), by group.
const lazyGroups = {
    'login': () => import('./kassa-login.js'),
    'logout': () => import('./kassa-logout.js'),
    'ost': () => import('./kassa-ost.js'),
    'aruanne': () => import('./kassa-aruanne.js'),
    'ylevaade-ostud': () => import('./kassa-ylevaade-ostud.js'),
    'ylevaade-ylekanded': () => import('./kassa-ylevaade-ylekanded.js'),
    'admin-tooted': () => import('./kassa-admin-tooted.js'),
    'admin-tootegrupid': () => import('./kassa-admin-tootegrupid.js'),
    'admin-kassad': () => import('./kassa-admin-kassad.js'),
    'admin-ylekanded': () => import('./kassa-admin-ylekanded.js'),
    'admin-tasaarveldused': () => import('./kassa-admin-tasaarveldused.js'),
    'admin-ostud': () => import('./kassa-admin-ostud.js'),
    'admin-aruanded': () => import('./kassa-admin-aruanded.js'),
    'admin-tarned': () => import('./kassa-admin-tarned.js'),
    'admin-kasutajad': () => import('./kassa-admin-kasutajad.js'),
    'admin-majandusaruanne': () => import('./kassa-admin-majandusaruanne.js'),
    'super-admin-satted': () => import('./kassa-super-admin-satted.js'),
    'ostud-voog': () => import('./kassa-ostud-voog.js'),
};

Polymer({
    _template: html`
        <style>
            :host {
                height: 100%;
                width: 100%;
                display: block;
                padding: 1em;
                box-sizing: border-box;
            }

            ::slotted(:not(.kassa-shown)) {
                display: none !important;
            }

        </style>

        <slot></slot>
    `,
    is: "kassa-pages",

    properties: {
        shown: {
            type: String,
            value: 'loading',
            readOnly: true,
            observer: '_toggleShown'
        },
        selectedPage: {
            type: HTMLElement,
            readOnly: true
        },
        scrollTarget: {
            type: HTMLElement
        },
        activateEvent: {
            type: String,
            value: null
        }
    },
    behaviors: [KassaBehavior, IronSelectableBehavior],
    importLazyGroup: function (group) {
        const load = lazyGroups[group];
        return load ? load() : Promise.reject(new Error('No imports found in the specified group.'));
    },
    observers: [
        '_onSelectedChange(selected)'
    ],
    listeners: {
        'kassa-page-loading': '_onPageLoading',
        'kassa-page-ready': '_onPageReady'
    },
    _onSelectedChange: function (newPage) {
        this._setShown('loading');

        if (this.selectedPage) {
            this.selectedPage.sharedCleanUp();
        }

        this.importLazyGroup(newPage).then(function () {
            //Tells the new page to do its setup.
            this.selectedItem.sharedSetUp();
            this.selectedItem.setScrollTarget(this.scrollTarget);
        }.bind(this));
    },
    _onPageLoading: function () {
        this._setShown('loading');
    },
    _onPageReady: function (event) {
        if (this.selected === event.detail.page.getAttribute('data-page')) {
            this._setSelectedPage(event.detail.page);
            this._setShown(this.selected);
        }
    },
    _toggleShown: function (newShown) {
        if (this.items !== undefined) {
            for (let i = 0; i < this.items.length; i++) {
                this.toggleClass('kassa-shown', this.items[i].dataset.page === newShown, this.items[i]);
            }
        }
    }
})
