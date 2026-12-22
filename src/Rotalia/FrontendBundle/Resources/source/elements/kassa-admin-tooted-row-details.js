import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {RowDetailsBehavior} from './kassa-row-details-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';

Polymer({
    _template: html`
        <style>
            main {
                padding-left: 120px;
                font-size: 13px;
            }

            main div {
                display: flex;
                flex-flow: row nowrap;
            }

            main div span:first-child {
                flex: 0 0 7em;
            }

            main div span:last-child {
                flex: 0 0 2em;
                text-align: right;
            }
        </style>

        <main hidden$='[[isHidden]]'>
            <template is="dom-if" if="[[_isFinite(item.resourceType)]]">
                <div><span>Kogus kapis:</span><span>[[item.storageCount]]</span></div>
                <div><span>Kogus laos:</span><span>[[item.warehouseCount]]</span></div>
            </template>
        </main>
    `,
    is: "kassa-admin-tooted-row-details",
    properties: {
        name: {
            type: String,
            value: "kassa-admin-tooted"
        },
        item: {
            type: Object
        }
    },
    behaviors: [KassaBehavior, RowDetailsBehavior],
    _isFinite: function (resourceType) {
        return resourceType === 'LIMITED'
    }
})
