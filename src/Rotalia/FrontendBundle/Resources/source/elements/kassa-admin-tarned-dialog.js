import '@polymer/polymer/polymer-legacy.js';
import {dom} from '@polymer/polymer/lib/legacy/polymer.dom.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import './kassa-ost-toode-valitud.js';

Polymer({
    _template: html`
        <style>
            [hidden] {
                display: none;
            }
        </style>

        <main hidden$="[[!opened]]">
            <slot></slot>
        </main>
    `,
    is: "kassa-admin-tarned-dialog",
    properties: {
        opened: {
            type: Boolean,
            value: false,
            notify: true
        }
    },
    behaviors: [KassaBehavior],
    listeners: {
        'tap': '_onDialogClick'
    },
    open: function () {
        this.set('opened', true);
    },
    close: function () {
        this.set('opened', false);
    },
    _onDialogClick: function(event) {
        // Search for the element with dialog-confirm or dialog-dismiss,
        // from the root target until this (excluded).
        const path = dom(event).path;
        let i = 0;
        const l = path.indexOf(this);
        for (; i < l; i++) {
            const target = path[i];
            if (target.hasAttribute && (target.hasAttribute('dialog-dismiss') || target.hasAttribute('dialog-confirm'))) {
                this.close();
                event.stopPropagation();
                break;
            }
        }
    }
})
